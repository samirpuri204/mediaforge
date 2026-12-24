import os from 'node:os';
import path from 'node:path';

function envInt(name: string, fallback: number): number {
  const raw = process.env[name];
  if (raw === undefined || raw === '') return fallback;
  const n = Number.parseInt(raw, 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

function envBool(name: string, fallback: boolean): boolean {
  const raw = process.env[name];
  if (raw === undefined || raw === '') return fallback;
  return ['1', 'true', 'yes', 'on'].includes(raw.toLowerCase());
}

function envList(name: string): string[] {
  return (process.env[name] ?? '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

export const config = {
  version: '1.0.0',
  env: process.env.NODE_ENV ?? 'development',
  port: envInt('PORT', 8787),
  host: process.env.HOST ?? '0.0.0.0',

  /** Shared secret used by the Vercel control plane. Empty = auth disabled (local dev only). */
  apiKey: process.env.WORKER_API_KEY ?? '',
  /** HMAC secret for signed download links. Falls back to the API key. */
  signingSecret: process.env.DOWNLOAD_SIGNING_SECRET || process.env.WORKER_API_KEY || 'mediaforge-dev-secret',

  tmpRoot: process.env.TMP_ROOT || path.join(os.tmpdir(), 'mediaforge'),
  ytdlpPath: process.env.YTDLP_PATH || 'yt-dlp',
  ffmpegPath: process.env.FFMPEG_PATH || 'ffmpeg',
  ffprobePath: process.env.FFPROBE_PATH || 'ffprobe',

  /** How long a finished/failed job and its files are kept before deletion. */
  jobTtlMs: envInt('JOB_TTL_MS', 15 * 60 * 1000),
  /** Lifetime of a signed download URL. */
  downloadTtlMs: envInt('DOWNLOAD_URL_TTL_MS', 10 * 60 * 1000),
  /** Analysis results are reusable for this long. */
  analysisTtlMs: envInt('ANALYSIS_TTL_MS', 20 * 60 * 1000),
  maxAnalyses: envInt('MAX_CACHED_ANALYSES', 300),

  maxConcurrentJobs: envInt('MAX_CONCURRENT_JOBS', 2),
  maxQueuedJobs: envInt('MAX_QUEUED_JOBS', 20),
  maxActivePerIp: envInt('MAX_ACTIVE_JOBS_PER_IP', 2),

  maxFilesizeMb: envInt('MAX_FILESIZE_MB', 500),
  maxDurationSec: envInt('MAX_MEDIA_DURATION_SEC', 3600),
  jobTimeoutMs: envInt('JOB_TIMEOUT_MS', 10 * 60 * 1000),
  analyzeTimeoutMs: envInt('ANALYZE_TIMEOUT_MS', 35_000),
  ffmpegTimeoutMs: envInt('FFMPEG_TIMEOUT_MS', 10 * 60 * 1000),

  /**
   * Optional free-tier Instagram fallback (ScrapeCreators). Empty = disabled;
   * yt-dlp's own Instagram extractor remains the primary route either way.
   */
  scrapeCreatorsApiKey: process.env.SCRAPECREATORS_API_KEY ?? '',

  /** Local testing only. Never enable in production. */
  allowPrivateHosts: envBool('ALLOW_PRIVATE_HOSTS', false),
  extraHosts: envList('ALLOWED_EXTRA_HOSTS'),
  trustProxy: envBool('TRUST_PROXY', true),

  rateLimit: {
    windowMs: envInt('RATE_LIMIT_WINDOW_MS', 60_000),
    analyzePerIp: envInt('RATE_LIMIT_ANALYZE_PER_MIN', 20),
    jobsPerIp: envInt('RATE_LIMIT_JOBS_PER_MIN', 8),
    downloadsPerIp: envInt('RATE_LIMIT_DOWNLOADS_PER_MIN', 40),
  },

  logLevel: (process.env.LOG_LEVEL ?? 'info').toLowerCase(),
} as const;

export const maxFilesizeBytes = config.maxFilesizeMb * 1024 * 1024;
