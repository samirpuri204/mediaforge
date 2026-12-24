import crypto from 'node:crypto';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { config, maxFilesizeBytes } from './config.js';
import { AppError } from './errors.js';
import { logger, sanitizeMessage } from './logger.js';
import { runProcess, type ProcessResult } from './process.js';
import type { JobDTO, JobProgress, JobStatus, ServerAnalysis, ServerOption } from './types.js';
import { YTDLP_BASE_ARGS, PROGRESS_TEMPLATE, mapYtDlpError, parseProgressLine, toolEnv } from './ytdlp.js';

const MIME_BY_EXT: Record<string, string> = {
  mp4: 'video/mp4',
  webm: 'video/webm',
  mkv: 'video/x-matroska',
  mov: 'video/quicktime',
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  m4a: 'audio/mp4',
  flac: 'audio/flac',
  opus: 'audio/ogg',
  ogg: 'audio/ogg',
  gif: 'image/gif',
  jpg: 'image/jpeg',
  png: 'image/png',
};

const FFMPEG_ARGS: Record<string, string[]> = {
  mp3: ['-vn', '-c:a', 'libmp3lame', '-id3v2_version', '3'],
  m4a: ['-vn', '-c:a', 'aac', '-movflags', '+faststart'],
  wav: ['-vn', '-c:a', 'pcm_s16le'],
  flac: ['-vn', '-c:a', 'flac', '-compression_level', '5'],
  mp4: ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart'],
  webm: ['-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '34', '-deadline', 'realtime', '-cpu-used', '4', '-row-mt', '1', '-c:a', 'libopus', '-b:a', '128k'],
  gif: ['-an', '-vf', "fps=12,scale='min(480,iw)':-2:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer", '-loop', '0'],
};

export function sanitizeFilename(input: string, maxLength = 110): string {
  let name = (input || '')
    .normalize('NFKC')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/[\\/:*?"<>|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (name.length > maxLength) name = name.slice(0, maxLength).trim();
  name = name.replace(/^\.+/, '').replace(/[. ]+$/, '');
  return name || 'media';
}

interface Job {
  id: string;
  createdAt: number;
  updatedAt: number;
  completedAt: number | null;
  status: JobStatus;
  stage: JobDTO['stage'];
  clientIp: string;
  platformId: string;
  title: string;
  uploader: string | null;
  durationSec: number | null;
  kind: ServerOption['kind'];
  label: string;
  ext: string;
  option: ServerOption;
  url: string;
  attestedAt: number;
  progress: JobProgress;
  dir: string;
  filePath: string | null;
  filename: string | null;
  sizeBytes: number | null;
  error: { code: string; message: string; hint?: string } | null;
  abort: AbortController | null;
  deadline: NodeJS.Timeout | null;
}

function emptyProgress(): JobProgress {
  return { percent: 0, downloadedBytes: null, totalBytes: null, speedBps: null, etaSec: null, ffmpegPercent: null };
}

class JobManager {
  private readonly jobs = new Map<string, Job>();
  private readonly queue: string[] = [];
  private active = 0;
  private sweeper: NodeJS.Timeout | null = null;

  async init(): Promise<void> {
    await fsp.mkdir(path.join(config.tmpRoot, 'jobs'), { recursive: true });
    // A fresh process owns no previous jobs: wipe leftovers from earlier runs.
    const entries = await fsp.readdir(path.join(config.tmpRoot, 'jobs')).catch(() => [] as string[]);
    for (const entry of entries) {
      await fsp.rm(path.join(config.tmpRoot, 'jobs', entry), { recursive: true, force: true }).catch(() => undefined);
    }
  }

  startSweeper(): void {
    if (this.sweeper) return;
    this.sweeper = setInterval(() => {
      void this.sweep();
    }, 15_000);
    this.sweeper.unref?.();
  }

  stats(): { active: number; queued: number; total: number } {
    return { active: this.active, queued: this.queue.length, total: this.jobs.size };
  }

  create(input: {
    analysis: ServerAnalysis;
    optionId: string;
    clientIp: string;
    attestedAt: number;
  }): Job {
    const { analysis, optionId, clientIp, attestedAt } = input;
    const option = analysis.options.get(optionId);
    if (!option) {
      throw new AppError('OPTION_NOT_FOUND', 400, 'That format is not available for this media. Analyze the link again.');
    }
    if (this.queue.length >= config.maxQueuedJobs) {
      throw new AppError('QUEUE_FULL', 429, 'The processing queue is full right now. Try again in a few minutes.');
    }
    const mine = [...this.jobs.values()].filter(
      (j) => j.clientIp === clientIp && (j.status === 'queued' || j.status === 'running' || j.status === 'converting'),
    );
    if (mine.length >= config.maxActivePerIp) {
      throw new AppError('TOO_MANY_ACTIVE_JOBS', 429, `You already have ${config.maxActivePerIp} jobs in progress. Wait for one to finish.`);
    }

    const id = crypto.randomUUID();
    const now = Date.now();
    const job: Job = {
      id,
      createdAt: now,
      updatedAt: now,
      completedAt: null,
      status: 'queued',
      stage: 'queued',
      clientIp,
      platformId: analysis.platformId,
      title: analysis.title,
      uploader: analysis.uploader,
      durationSec: analysis.durationSec,
      kind: option.kind,
      label: option.label,
      ext: option.targetExt,
      option,
      url: analysis.downloadUrl ?? analysis.url,
      attestedAt,
      progress: emptyProgress(),
      dir: path.join(config.tmpRoot, 'jobs', id),
      filePath: null,
      filename: null,
      sizeBytes: null,
      error: null,
      abort: null,
      deadline: null,
    };
    this.jobs.set(id, job);
    this.queue.push(id);
    logger.info('job queued', { jobId: id, kind: job.kind, option: option.id, platform: job.platformId });
    this.pump();
    return job;
  }

  get(id: string): Job {
    const job = this.jobs.get(id);
    if (!job) throw new AppError('JOB_NOT_FOUND', 404, 'That job was not found. It may have expired or been removed.');
    return job;
  }

  listForIp(clientIp: string): Job[] {
    return [...this.jobs.values()].filter((j) => j.clientIp === clientIp).sort((a, b) => b.createdAt - a.createdAt);
  }

  private pump(): void {
    while (this.active < config.maxConcurrentJobs && this.queue.length > 0) {
      const id = this.queue.shift()!;
      const job = this.jobs.get(id);
      if (!job || job.status !== 'queued') continue;
      this.active += 1;
      void this.run(job).finally(() => {
        this.active -= 1;
        this.pump();
      });
    }
  }

  cancel(id: string): Job {
    const job = this.get(id);
    if (job.status === 'failed' || job.status === 'canceled' || job.status === 'expired') return job;
    if (job.status === 'completed') {
      // Finished jobs can be deleted early; the files are removed immediately.
      job.status = 'canceled';
      job.stage = 'error';
      job.error = { code: 'DELETED', message: 'This file was deleted at your request.' };
      job.completedAt = Date.now();
      job.updatedAt = Date.now();
      void this.removeDir(job);
      logger.info('job deleted by user', { jobId: job.id });
      return job;
    }

    const idx = this.queue.indexOf(id);
    if (idx >= 0) this.queue.splice(idx, 1);

    job.status = 'canceled';
    job.stage = 'error';
    job.error = { code: 'CANCELED', message: 'The job was canceled.' };
    job.completedAt = Date.now();
    job.updatedAt = Date.now();
    job.abort?.abort();
    if (job.deadline) clearTimeout(job.deadline);
    void this.removeDir(job);
    logger.info('job canceled', { jobId: job.id });
    return job;
  }

  private async removeDir(job: Job): Promise<void> {
    job.filePath = null;
    await fsp.rm(job.dir, { recursive: true, force: true }).catch(() => undefined);
  }

  private touch(job: Job, patch: Partial<Job>): void {
    Object.assign(job, patch);
    job.updatedAt = Date.now();
  }

  private async run(job: Job): Promise<void> {
    job.abort = new AbortController();
    job.deadline = setTimeout(() => {
      job.error = { code: 'TIMEOUT', message: 'Processing took longer than the allowed time limit and was stopped.' };
      job.abort?.abort();
    }, config.jobTimeoutMs);
    job.deadline.unref?.();

    const workDir = path.join(job.dir, 'work');
    try {
      await fsp.mkdir(workDir, { recursive: true });
      this.touch(job, { status: 'running', stage: 'downloading' });
      logger.info('job started', { jobId: job.id });

      const downloadArgs = [
        ...YTDLP_BASE_ARGS,
        '-f',
        job.option.selector,
        '--newline',
        '--progress',
        '--progress-template',
        PROGRESS_TEMPLATE,
        '--max-filesize',
        String(maxFilesizeBytes),
        '-o',
        path.join(workDir, 'source.%(ext)s'),
        ...(job.option.mergeFormat ? ['--merge-output-format', job.option.mergeFormat] : []),
        '--',
        job.url,
      ];

      const dl = await runProcess(config.ytdlpPath, downloadArgs, {
        cwd: workDir,
        env: toolEnv(workDir),
        timeoutMs: config.jobTimeoutMs,
        signal: job.abort.signal,
        onStdoutLine: (line) => {
          const p = parseProgressLine(line);
          if (p) {
            job.progress.percent = p.percent ?? job.progress.percent;
            job.progress.downloadedBytes = p.downloadedBytes ?? job.progress.downloadedBytes;
            job.progress.totalBytes = p.totalBytes ?? job.progress.totalBytes;
            job.progress.speedBps = p.speedBps;
            job.progress.etaSec = p.etaSec;
            job.updatedAt = Date.now();
          }
        },
      });

      this.assertProcessOk(job, dl, 'download');

      const files = await fsp.readdir(workDir);
      const sourceName = files
        .filter((f) => f.startsWith('source.') && !f.endsWith('.part') && !f.endsWith('.ytdl'))
        .sort((a, b) => {
          const sa = fs.statSync(path.join(workDir, a)).size;
          const sb = fs.statSync(path.join(workDir, b)).size;
          return sb - sa;
        })[0];
      if (!sourceName) {
        throw new AppError('PROCESSING_FAILED', 500, 'The download finished but no media file was produced.');
      }
      const sourcePath = path.join(workDir, sourceName);
      const sourceExt = path.extname(sourceName).slice(1).toLowerCase() || job.ext;

      let finalPath = sourcePath;
      let finalExt = sourceExt;

      if (job.option.convert) {
        this.touch(job, { status: 'converting', stage: 'converting' });
        const targetExt = job.option.targetExt;
        const args = FFMPEG_ARGS[targetExt];
        if (!args) throw new AppError('PROCESSING_FAILED', 500, 'That conversion target is not supported.');

        const extra: string[] = [];
        if (job.kind === 'convert' && FINAL_AUDIO_TARGETS.has(targetExt)) {
          const kbps = job.option.label.match(/(\d{3})\s*kbps/i)?.[1];
          if (kbps) extra.push('-b:a', `${kbps}k`);
          extra.push('-metadata', `title=${job.title.slice(0, 180)}`);
          if (job.uploader) extra.push('-metadata', `artist=${job.uploader.slice(0, 120)}`);
        }

        const outPath = path.join(workDir, `output.${targetExt}`);
        const totalSec = job.durationSec ?? null;
        const conv = await runProcess(
          config.ffmpegPath,
          ['-hide_banner', '-nostdin', '-y', '-i', sourcePath, '-progress', 'pipe:1', '-nostats', ...args, ...extra, outPath],
          {
            cwd: workDir,
            env: toolEnv(workDir),
            timeoutMs: config.ffmpegTimeoutMs,
            signal: job.abort.signal,
            onStdoutLine: (line) => {
              const m = line.match(/^out_time_us=(\d+)/) ?? line.match(/^out_time_ms=(\d+)/);
              if (m && totalSec) {
                const seconds = Number(m[1]) / 1_000_000;
                const pct = Math.max(0, Math.min(99.5, (seconds / totalSec) * 100));
                job.progress.ffmpegPercent = Number(pct.toFixed(1));
                job.updatedAt = Date.now();
              }
            },
          },
        );
        this.assertProcessOk(job, conv, 'conversion');

        const stat = await fsp.stat(outPath).catch(() => null);
        if (!stat || stat.size === 0) {
          throw new AppError('PROCESSING_FAILED', 500, 'The conversion finished but produced no file.');
        }
        finalPath = outPath;
        finalExt = targetExt;
        await fsp.rm(sourcePath, { force: true }).catch(() => undefined);
      }

      const finalStat = await fsp.stat(finalPath);
      if (finalStat.size > maxFilesizeBytes) {
        throw new AppError('FILE_TOO_LARGE', 413, `The finished file exceeds the ${config.maxFilesizeMb} MB limit and was discarded.`);
      }

      const base = sanitizeFilename(job.title);
      job.filename = `${base} (${sanitizeFilename(job.option.filenameTag, 40)}).${finalExt}`;
      job.filePath = finalPath;
      job.ext = finalExt;
      job.sizeBytes = finalStat.size;
      job.completedAt = Date.now();
      job.progress.percent = 100;
      job.progress.ffmpegPercent = job.option.convert ? 100 : null;
      job.progress.speedBps = null;
      job.progress.etaSec = null;
      job.progress.downloadedBytes = finalStat.size;
      job.progress.totalBytes = finalStat.size;
      this.touch(job, { status: 'completed', stage: 'done' });
      logger.info('job completed', { jobId: job.id, sizeBytes: finalStat.size, ext: finalExt });
    } catch (err) {
      const appErr = err instanceof AppError ? err : null;
      const code = job.error?.code ?? appErr?.code ?? 'PROCESSING_FAILED';
      const message = job.error?.message ?? appErr?.message ?? 'The media could not be processed.';
      job.status = code === 'CANCELED' ? 'canceled' : 'failed';
      job.stage = 'error';
      job.error = { code, message: sanitizeMessage(message), ...(appErr?.hint ? { hint: sanitizeMessage(appErr.hint) } : {}) };
      job.completedAt = Date.now();
      job.updatedAt = Date.now();
      await this.removeDir(job);
      logger.warn('job failed', { jobId: job.id, code, detail: sanitizeMessage(code === 'CANCELED' ? 'canceled' : message) });
    } finally {
      if (job.deadline) clearTimeout(job.deadline);
      job.deadline = null;
      job.abort = null;
    }
  }

  private assertProcessOk(job: Job, result: ProcessResult, phase: 'download' | 'conversion'): void {
    if (job.abort?.signal.aborted) {
      if (job.error?.code === 'TIMEOUT') return; // deliberate timeout already recorded
      throw new AppError('CANCELED', 499, 'The job was canceled.');
    }
    if (result.timedOut) {
      throw new AppError('TIMEOUT', 504, 'Processing took longer than the allowed time limit and was stopped.');
    }
    if (result.code !== 0) {
      if (phase === 'download') throw mapYtDlpError(result.stderr || result.stdout);
      const tail = sanitizeMessage((result.stderr || '').split('\n').filter(Boolean).slice(-2).join(' '), 160);
      throw new AppError('PROCESSING_FAILED', 500, `FFmpeg could not finish the conversion${tail ? `: ${tail}` : '.'}`);
    }
  }

  async sweep(): Promise<void> {
    const now = Date.now();
    for (const [id, job] of this.jobs) {
      const terminal = ['completed', 'failed', 'canceled', 'expired'].includes(job.status);
      if (terminal && job.completedAt && now - job.completedAt > config.jobTtlMs) {
        await this.removeDir(job);
        if (job.status !== 'expired') {
          job.status = 'expired';
          job.stage = 'error';
          job.filename = null;
          job.sizeBytes = null;
          job.error = { code: 'JOB_EXPIRED', message: 'This file was removed after the retention period. Run the job again to get a new copy.' };
          job.updatedAt = now;
          logger.info('job expired', { jobId: id });
        } else if (now - job.updatedAt > 120_000) {
          this.jobs.delete(id);
        }
      }
    }
    // Orphan directories (crashed runs, manual tampering) older than a minute.
    const root = path.join(config.tmpRoot, 'jobs');
    const entries = await fsp.readdir(root).catch(() => [] as string[]);
    for (const entry of entries) {
      if (this.jobs.has(entry)) continue;
      const p = path.join(root, entry);
      const stat = await fsp.stat(p).catch(() => null);
      if (stat && now - stat.mtimeMs > 60_000) {
        await fsp.rm(p, { recursive: true, force: true }).catch(() => undefined);
      }
    }
  }

  toDTO(job: Job): JobDTO {
    let downloadUrl = '';
    let expiresAt = '';
    if (job.status === 'completed' && job.filePath) {
      const exp = Math.min(Date.now() + config.downloadTtlMs, (job.completedAt ?? Date.now()) + config.jobTtlMs);
      const sig = this.sign(job.id, exp);
      downloadUrl = `/download/${job.id}?exp=${exp}&sig=${sig}`;
      expiresAt = new Date(exp).toISOString();
    }
    const queuePosition = job.status === 'queued' ? this.queue.indexOf(job.id) + 1 : null;
    return {
      id: job.id,
      status: job.status,
      stage: job.stage,
      createdAt: new Date(job.createdAt).toISOString(),
      updatedAt: new Date(job.updatedAt).toISOString(),
      title: job.title,
      platform: job.platformId,
      kind: job.kind,
      label: job.label,
      ext: job.ext,
      progress: job.progress,
      queuePosition: queuePosition && queuePosition > 0 ? queuePosition : null,
      result:
        job.status === 'completed' && job.filename && job.sizeBytes !== null
          ? {
              filename: job.filename,
              ext: job.ext,
              sizeBytes: job.sizeBytes,
              durationSec: job.durationSec,
              expiresAt,
              downloadUrl,
            }
          : null,
      error: job.error,
    };
  }

  sign(jobId: string, exp: number): string {
    return crypto.createHmac('sha256', config.signingSecret).update(`${jobId}.${exp}`).digest('hex');
  }

  verifyDownload(jobId: string, exp: number, sig: string): void {
    if (!Number.isFinite(exp) || exp < Date.now()) {
      throw new AppError('JOB_EXPIRED', 410, 'That download link has expired. Run the job again to get a new copy.');
    }
    const expected = this.sign(jobId, exp);
    const a = Buffer.from(sig, 'utf8');
    const b = Buffer.from(expected, 'utf8');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      throw new AppError('FORBIDDEN', 403, 'That download link is not valid.');
    }
  }

  resolveFile(jobId: string): { job: Job; filePath: string; filename: string; mime: string } {
    const job = this.get(jobId);
    if (job.status !== 'completed' || !job.filePath || !job.filename) {
      if (job.status === 'expired') throw new AppError('JOB_EXPIRED', 410, 'This file was removed after the retention period.');
      throw new AppError('JOB_NOT_READY', 409, 'That file is not ready yet.');
    }
    return { job, filePath: job.filePath, filename: job.filename, mime: MIME_BY_EXT[job.ext] ?? 'application/octet-stream' };
  }
}

const FINAL_AUDIO_TARGETS = new Set(['mp3', 'm4a', 'opus']);

export const jobManager = new JobManager();
