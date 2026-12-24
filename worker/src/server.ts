import crypto from 'node:crypto';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import express, { type NextFunction, type Request, type Response } from 'express';
import helmet from 'helmet';
import { config } from './config.js';
import { AppError, toAppError } from './errors.js';
import { logger } from './logger.js';
import { assertSafeUrl, normalizeUrl } from './urlGuard.js';
import { ATTESTATION_VERSION } from './policy.js';
import { analysisStore } from './analysisStore.js';
import { jobManager } from './jobs.js';
import { buildAnalysis, enrichWithFfprobe, extractInfoWithFallback } from './ytdlp.js';
import type { AnalysisDTO } from './types.js';
import { runProcess } from './process.js';
import { toolEnv } from './ytdlp.js';

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', config.trustProxy ? 1 : false);

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(express.json({ limit: '32kb', strict: true }));

// ---------------------------------------------------------------------------
// Rate limiting (per client IP, fixed window). The control plane adds its own
// edge limits; this protects the worker when it is reachable directly.
// ---------------------------------------------------------------------------
interface Bucket {
  count: number;
  resetAt: number;
}
const buckets = new Map<string, Bucket>();

function rateLimit(name: string, limit: number) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const key = `${name}:${clientIp(req)}`;
    const now = Date.now();
    let bucket = buckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      bucket = { count: 0, resetAt: now + config.rateLimit.windowMs };
      buckets.set(key, bucket);
    }
    bucket.count += 1;
    if (bucket.count > limit) {
      next(new AppError('RATE_LIMITED', 429, 'Too many requests. Please slow down and try again in a minute.'));
      return;
    }
    next();
  };
}

setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of buckets) if (bucket.resetAt <= now) buckets.delete(key);
}, 60_000).unref?.();

function clientIp(req: Request): string {
  const forwarded = req.header('x-client-ip');
  if (forwarded && /^[0-9a-fA-F:.]{3,45}$/.test(forwarded)) return forwarded;
  return req.ip ?? req.socket.remoteAddress ?? 'unknown';
}

// ---------------------------------------------------------------------------
// Auth: shared secret between the Vercel control plane and this worker.
// ---------------------------------------------------------------------------
function requireApiKey(req: Request, _res: Response, next: NextFunction) {
  if (!config.apiKey) {
    if (config.env === 'production') {
      next(new AppError('UNAUTHORIZED', 401, 'Worker is not configured with an API key.'));
      return;
    }
    next();
    return;
  }
  const provided = req.header('x-worker-key') ?? '';
  const a = Buffer.from(provided);
  const b = Buffer.from(config.apiKey);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    next(new AppError('UNAUTHORIZED', 401, 'Missing or invalid worker credentials.'));
    return;
  }
  next();
}

function asyncRoute(handler: (req: Request, res: Response) => Promise<void>) {
  return (req: Request, res: Response, next: NextFunction) => {
    handler(req, res).catch(next);
  };
}

const toolVersions: Record<string, string> = {};

async function detectTools(): Promise<void> {
  const check = async (name: string, bin: string, args: string[]) => {
    try {
      const r = await runProcess(bin, args, { cwd: config.tmpRoot, env: toolEnv(config.tmpRoot), timeoutMs: 8000, maxCaptureBytes: 4096 });
      const line = (r.stdout || r.stderr).split('\n')[0]?.trim() ?? '';
      toolVersions[name] = r.code === 0 ? line.slice(0, 80) : 'unavailable';
    } catch {
      toolVersions[name] = 'unavailable';
    }
  };
  await check('ytdlp', config.ytdlpPath, ['--version']);
  await check('ffmpeg', config.ffmpegPath, ['-version']);
}

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------
app.get('/health', (_req, res) => {
  res.json({
    ok: true,
    version: config.version,
    uptimeSec: Math.round(process.uptime()),
    tools: toolVersions,
    jobs: jobManager.stats(),
    limits: { maxConcurrent: config.maxConcurrentJobs, maxFilesizeMb: config.maxFilesizeMb, jobTtlSec: Math.round(config.jobTtlMs / 1000) },
  });
});

app.post(
  '/v1/analyze',
  requireApiKey,
  rateLimit('analyze', config.rateLimit.analyzePerIp),
  asyncRoute(async (req, res) => {
    const body = req.body as { url?: unknown } | undefined;
    if (!body || typeof body.url !== 'string') throw new AppError('BAD_REQUEST', 400, 'A "url" string is required.');
    const { url, platform } = await assertSafeUrl(body.url);
    const normalized = normalizeUrl(url);

    const cachedId = analysisByUrl.get(normalized);
    if (cachedId) {
      try {
        const cached = analysisStore.get(cachedId);
        const dto = analysisDtoCache.get(cachedId);
        if (dto) {
          res.json({ ...dto, analysisId: cached.id, expiresAt: new Date(cached.expiresAt).toISOString() });
          return;
        }
      } catch {
        /* expired — fall through to a fresh extraction */
      }
      analysisByUrl.delete(normalized);
    }

    const info = await extractInfoWithFallback(normalized, platform, config.analyzeTimeoutMs);
    await enrichWithFfprobe(info, normalized, Math.min(15_000, config.analyzeTimeoutMs));
    const built = buildAnalysis(info, normalized, platform);
    analysisStore.put(built.record);
    analysisByUrl.set(normalized, built.record.id);
    analysisDtoCache.set(built.record.id, built.dto);
    logger.info('analysis complete', { platform: platform.id, optionCount: built.record.options.size });
    res.json(built.dto);
  }),
);

app.post(
  '/v1/jobs',
  requireApiKey,
  rateLimit('jobs', config.rateLimit.jobsPerIp),
  asyncRoute(async (req, res) => {
    const body = req.body as { analysisId?: unknown; optionId?: unknown; attestation?: unknown } | undefined;
    if (!body || typeof body.analysisId !== 'string' || typeof body.optionId !== 'string') {
      throw new AppError('BAD_REQUEST', 400, '"analysisId" and "optionId" are required.');
    }
    const attestation = body.attestation as { accepted?: unknown; version?: unknown } | undefined;
    if (!attestation || attestation.accepted !== true || attestation.version !== ATTESTATION_VERSION) {
      throw new AppError(
        'ATTESTATION_REQUIRED',
        403,
        'Confirm that you own this media or have permission to download it before starting a job.',
      );
    }
    const analysis = analysisStore.get(body.analysisId);
    // The URL is always re-checked even though it came from our own store.
    await assertSafeUrl(analysis.url);
    const job = jobManager.create({ analysis, optionId: body.optionId, clientIp: clientIp(req), attestedAt: Date.now() });
    res.status(202).json(jobManager.toDTO(job));
  }),
);

app.get(
  '/v1/jobs',
  requireApiKey,
  rateLimit('jobs-read', 120),
  asyncRoute(async (req, res) => {
    const jobs = jobManager.listForIp(clientIp(req)).slice(0, 20).map((j) => jobManager.toDTO(j));
    res.json({ jobs });
  }),
);

app.get(
  '/v1/jobs/:id',
  requireApiKey,
  rateLimit('jobs-read', 240),
  asyncRoute(async (req, res) => {
    const job = jobManager.get(String(req.params.id));
    res.json(jobManager.toDTO(job));
  }),
);

app.delete(
  '/v1/jobs/:id',
  requireApiKey,
  rateLimit('jobs-write', 60),
  asyncRoute(async (req, res) => {
    const job = jobManager.cancel(String(req.params.id));
    res.json(jobManager.toDTO(job));
  }),
);

app.get(
  '/download/:id',
  rateLimit('downloads', config.rateLimit.downloadsPerIp),
  asyncRoute(async (req, res) => {
    const id = String(req.params.id);
    const exp = Number.parseInt(String(req.query.exp ?? ''), 10);
    const sig = String(req.query.sig ?? '');
    jobManager.verifyDownload(id, exp, sig);
    const { filePath, filename, mime } = jobManager.resolveFile(id);

    const stat = await fsp.stat(filePath).catch(() => null);
    if (!stat) throw new AppError('JOB_EXPIRED', 410, 'That file is no longer available. Run the job again.');

    res.setHeader('Content-Type', mime);
    res.setHeader('Content-Disposition', `attachment; filename="${asciiFallback(filename)}"; filename*=UTF-8''${encodeURIComponent(filename)}`);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('Accept-Ranges', 'bytes');

    const rangeHeader = req.header('range');
    if (rangeHeader) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());
      if (match) {
        let start = match[1] ? Number.parseInt(match[1], 10) : 0;
        let end = match[2] ? Number.parseInt(match[2], 10) : stat.size - 1;
        if (!match[1] && match[2]) {
          start = Math.max(0, stat.size - Number.parseInt(match[2], 10));
          end = stat.size - 1;
        }
        if (start > end || end >= stat.size) {
          res.status(416).setHeader('Content-Range', `bytes */${stat.size}`).end();
          return;
        }
        end = Math.min(end, stat.size - 1);
        res.status(206);
        res.setHeader('Content-Range', `bytes ${start}-${end}/${stat.size}`);
        res.setHeader('Content-Length', String(end - start + 1));
        fs.createReadStream(filePath, { start, end }).pipe(res);
        return;
      }
    }

    res.setHeader('Content-Length', String(stat.size));
    fs.createReadStream(filePath).pipe(res);
  }),
);

app.use((_req, _res, next) => next(new AppError('BAD_REQUEST', 404, 'Endpoint not found.')));

app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
  const raw = err as { type?: string; status?: number } | null;
  if (raw && raw.type === 'entity.parse.failed') {
    res.status(400).json({ error: { code: 'BAD_REQUEST', message: 'The request body must be valid JSON.' } });
    return;
  }
  if (raw && raw.type === 'entity.too.large') {
    res.status(413).json({ error: { code: 'BAD_REQUEST', message: 'The request body is too large.' } });
    return;
  }
  const appErr = toAppError(err);
  if (appErr.status >= 500) logger.error('request failed', { path: req.path, code: appErr.code });
  else logger.warn('request rejected', { path: req.path, code: appErr.code, status: appErr.status });
  res.status(appErr.status).json({ error: { code: appErr.code, message: appErr.message, ...(appErr.hint ? { hint: appErr.hint } : {}) } });
});

function asciiFallback(name: string): string {
  return name.replace(/[^\x20-\x7e]/g, '_').replace(/["\\]/g, '_').slice(0, 120) || 'download';
}

// Small caches kept beside the analysis store.
const analysisByUrl = new Map<string, string>();
const analysisDtoCache = new Map<string, AnalysisDTO>();

setInterval(() => {
  analysisStore.sweep();
  for (const [url, id] of analysisByUrl) {
    if (!analysisDtoCache.has(id)) analysisByUrl.delete(url);
  }
  for (const id of analysisDtoCache.keys()) {
    try {
      analysisStore.get(id);
    } catch {
      analysisDtoCache.delete(id);
    }
  }
}, 60_000).unref?.();

async function main(): Promise<void> {
  await fsp.mkdir(config.tmpRoot, { recursive: true });
  await jobManager.init();
  jobManager.startSweeper();
  await detectTools();
  if (!config.apiKey) logger.warn('WORKER_API_KEY is not set — API authentication is disabled (development only)');
  if (config.allowPrivateHosts) logger.warn('ALLOW_PRIVATE_HOSTS is enabled — never use this in production');

  const server = app.listen(config.port, config.host, () => {
    logger.info('worker listening', { port: config.port, version: config.version, tools: toolVersions });
  });

  const shutdown = () => {
    logger.info('worker shutting down');
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 5000).unref();
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
  process.on('unhandledRejection', (reason) => logger.error('unhandled rejection', { detail: String(reason) }));
}

void main();
