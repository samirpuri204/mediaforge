import crypto from 'node:crypto';
import fsp from 'node:fs/promises';
import { config, maxFilesizeBytes } from './config.js';
import { AppError } from './errors.js';
import { resolveInstagramPost } from './instagramFallback.js';
import { ATTESTATION_TEXT, ATTESTATION_VERSION, GENERAL_NOTICES, YOUTUBE_NOTICE } from './policy.js';
import { runProcess } from './process.js';
import type { Platform } from './platforms.js';
import type {
  AnalysisDTO,
  AudioOption,
  ConvertOption,
  ServerAnalysis,
  ServerOption,
  VideoOption,
} from './types.js';

/** Flags applied to every yt-dlp invocation. User input is only ever appended as the final URL argument. */
export const YTDLP_BASE_ARGS = [
  '--ignore-config',
  '--no-plugin-dirs',
  '--no-warnings',
  '--no-playlist',
  '--no-cache-dir',
  '--socket-timeout',
  '15',
  '--retries',
  '2',
  '--extractor-retries',
  '1',
];

export function toolEnv(cwd: string): NodeJS.ProcessEnv {
  return {
    PATH: process.env.PATH ?? '/usr/local/bin:/usr/bin:/bin',
    HOME: cwd,
    TMPDIR: cwd,
    LANG: 'C.UTF-8',
    LC_ALL: 'C.UTF-8',
    PYTHONIOENCODING: 'utf-8',
    PYTHONDONTWRITEBYTECODE: '1',
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type RawFormat = Record<string, any>;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type RawInfo = Record<string, any>;

export function mapYtDlpError(stderr: string): AppError {
  const text = (stderr || '').toLowerCase();
  const has = (...needles: string[]) => needles.some((n) => text.includes(n));

  if (has('drm')) {
    return new AppError('DRM_PROTECTED', 422, 'This media is DRM-protected. MediaForge does not remove or bypass DRM.');
  }
  if (has('rate-limit reached', 'rate limit reached', 'please wait a few minutes before you try again', 'too many requests')) {
    return new AppError(
      'RATE_LIMITED_UPSTREAM',
      429,
      'The platform is temporarily rate-limiting this server.',
      'Instagram and Facebook throttle logged-out traffic after a burst of requests. Wait a few minutes, then try the link again.',
    );
  }
  if (
    has(
      'requested content is not available',
      'restricted to logged-in users',
      'you must log in',
      'login is required',
      'only available to registered users',
      'checkpoint required',
      'checkpoint_required',
      'empty media response',
    )
  ) {
    return new AppError(
      'LOGIN_REQUIRED',
      422,
      'This post needs a signed-in session, so it cannot be fetched anonymously.',
      'MediaForge never uses accounts or cookies. Public posts work without one — private, age-gated and follower-only posts are refused.',
    );
  }
  if (has('sign in to confirm', 'not a bot', 'confirm you’re not a bot', 'confirm you\'re not a bot')) {
    return new AppError(
      'BOT_CHECK',
      422,
      'The platform asked this server to verify the request, so it was refused.',
      'Try again later or use a different link. MediaForge never uses cookies or signed-in sessions to get around this check.',
    );
  }
  if (has('members-only', 'join this channel', 'membership')) {
    return new AppError('MEMBERS_ONLY', 422, 'This media is limited to channel members or subscribers.');
  }
  if (has('confirm your age', 'age-restricted', 'age restricted', 'inappropriate for some users')) {
    return new AppError('AGE_RESTRICTED', 422, 'This media is age-restricted and cannot be fetched without signing in.');
  }
  if (has('private video', 'this video is private', 'is private')) {
    return new AppError('PRIVATE_MEDIA', 422, 'This media is private, so it cannot be processed.');
  }
  if (has('login required', 'sign in', 'cookies', 'authentication')) {
    return new AppError('LOGIN_REQUIRED', 422, 'This media requires a signed-in session. MediaForge does not use accounts or cookies.');
  }
  if (has('not available in your country', 'geo-restricted', 'geo restricted', 'blocked it in your country')) {
    return new AppError('GEO_BLOCKED', 422, 'This media is not available from this server’s region.');
  }
  if (has('live event will begin', 'premieres in', 'is live', 'live stream') && has('live')) {
    return new AppError('LIVE_UNSUPPORTED', 422, 'Live streams and upcoming premieres cannot be processed.');
  }
  if (has('unsupported url')) {
    return new AppError('UNSUPPORTED_URL', 422, 'That link is not a media page this engine can read.');
  }
  if (has('file is larger than max-filesize', 'larger than max-filesize')) {
    return new AppError('FILE_TOO_LARGE', 413, `That file is larger than the ${config.maxFilesizeMb} MB limit.`);
  }
  if (has('http error 429', 'too many requests')) {
    return new AppError('RATE_LIMITED_UPSTREAM', 429, 'The platform is temporarily rate-limiting requests. Try again shortly.');
  }
  if (has('http error 403', 'forbidden')) {
    return new AppError('ACCESS_DENIED', 422, 'The platform refused access to this media (HTTP 403).');
  }
  if (has('no video formats found', 'requested format is not available', 'no formats found')) {
    return new AppError('NO_FORMATS', 422, 'No downloadable formats were found for this link.');
  }
  if (has('video unavailable', 'this video is not available', 'has been removed', 'does not exist', '404', 'not found')) {
    return new AppError('UNAVAILABLE', 422, 'This media is unavailable — it may have been removed or the link may be wrong.');
  }
  return new AppError('EXTRACTOR_FAILED', 422, 'The platform did not return usable media information for this link.');
}

export async function extractInfo(url: string, timeoutMs: number): Promise<RawInfo> {
  const result = await runProcess(config.ytdlpPath, [...YTDLP_BASE_ARGS, '-J', '--skip-download', url], {
    cwd: config.tmpRoot,
    env: toolEnv(config.tmpRoot),
    timeoutMs,
    maxCaptureBytes: 24 * 1024 * 1024,
  });
  if (result.timedOut) {
    throw new AppError('TIMEOUT', 504, 'The platform took too long to answer. Try again in a moment.');
  }
  if (result.aborted) {
    throw new AppError('CANCELED', 499, 'The request was cancelled.');
  }
  if (result.code !== 0) {
    throw mapYtDlpError(result.stderr || result.stdout);
  }
  try {
    return JSON.parse(result.stdout) as RawInfo;
  } catch {
    throw new AppError('LOOKUP_FAILED', 502, 'The media information could not be read.');
  }
}

/**
 * yt-dlp is the primary extractor everywhere. For Instagram, if anonymous
 * extraction is throttled and a ScrapeCreators key is configured, retry once
 * through that free-tier API and map its answer into yt-dlp's shape.
 */
export async function extractInfoWithFallback(url: string, platform: Platform, timeoutMs: number): Promise<RawInfo> {
  try {
    return await extractInfo(url, timeoutMs);
  } catch (err) {
    if (platform.id !== 'instagram' || !config.scrapeCreatorsApiKey) throw err;
    const fallback = await resolveInstagramPost(url, Math.min(15_000, timeoutMs));
    if (!fallback) throw err;
    return fallback;
  }
}

function codecName(codec: string | null | undefined): string {
  if (!codec || codec === 'none') return '';
  const c = codec.toLowerCase();
  if (c.startsWith('avc') || c.startsWith('h264')) return 'H.264';
  if (c.startsWith('vp9') || c.startsWith('vp09')) return 'VP9';
  if (c.startsWith('vp8') || c.startsWith('vp08')) return 'VP8';
  if (c.startsWith('av01') || c.startsWith('av1')) return 'AV1';
  if (c.startsWith('hev') || c.startsWith('hvc')) return 'HEVC';
  if (c.startsWith('mp4a') || c.startsWith('aac')) return 'AAC';
  if (c.startsWith('opus')) return 'Opus';
  if (c.startsWith('vorbis')) return 'Vorbis';
  if (c.startsWith('mp3')) return 'MP3';
  if (c.startsWith('flac')) return 'FLAC';
  if (c.startsWith('pcm')) return 'PCM';
  return codec.split('.')[0].toUpperCase();
}

function formatSize(f: RawFormat, durationSec: number | null): { bytes: number | null; estimate: boolean } {
  if (typeof f.filesize === 'number' && f.filesize > 0) return { bytes: Math.round(f.filesize), estimate: false };
  if (typeof f.filesize_approx === 'number' && f.filesize_approx > 0) {
    return { bytes: Math.round(f.filesize_approx), estimate: true };
  }
  if (typeof f.tbr === 'number' && f.tbr > 0 && durationSec) {
    return { bytes: Math.round((f.tbr * 1000 * durationSec) / 8), estimate: true };
  }
  return { bytes: null, estimate: true };
}

function qualityScore(f: RawFormat): number {
  const tbr = typeof f.tbr === 'number' ? f.tbr : 0;
  const fps = typeof f.fps === 'number' ? f.fps : 0;
  const size = typeof f.filesize === 'number' ? f.filesize : (typeof f.filesize_approx === 'number' ? f.filesize_approx : 0);
  return tbr * 1000 + fps * 10 + size / 1e6;
}

function isAudio(f: RawFormat): boolean {
  return typeof f.acodec === 'string' && f.acodec !== 'none' && (!f.vcodec || f.vcodec === 'none');
}

function isVideo(f: RawFormat): boolean {
  const vcodecOk = typeof f.vcodec === 'string' && f.vcodec !== 'none';
  const hasHeight = typeof f.height === 'number' && f.height > 0;
  const looksLikeVideo = hasHeight || VIDEO_EXTS.has(String(f.ext ?? '').toLowerCase());
  return vcodecOk && looksLikeVideo;
}

function hasAudioStream(f: RawFormat): boolean {
  return typeof f.acodec === 'string' && f.acodec !== 'none';
}

function mergeFormatFor(vcodec: string, acodec: string | null): 'mp4' | 'mkv' | 'webm' {
  const a = (acodec ?? '').toLowerCase();
  const v = vcodec.toLowerCase();
  const aIsMp4 = a.startsWith('mp4a') || a.startsWith('aac');
  const aIsWebm = a.startsWith('opus') || a.startsWith('vorbis');
  if ((v.startsWith('avc') || v.startsWith('h264')) && aIsMp4) return 'mp4';
  if ((v.startsWith('vp9') || v.startsWith('vp09') || v.startsWith('vp8') || v.startsWith('av01')) && aIsWebm) return 'webm';
  return 'mkv';
}

const AUDIO_BITRATES_KBPS = [320, 192, 128];
const VIDEO_TARGETS = [
  { height: 1080, kbps: 4500 },
  { height: 720, kbps: 2500 },
  { height: 480, kbps: 1200 },
];

function estimateAudioSize(durationSec: number | null, kbps: number): number | null {
  if (!durationSec) return null;
  return Math.round((kbps * 1000 * durationSec) / 8);
}

function sanitizeShort(text: string, max = 200): string {
  return text.replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
}

const VIDEO_EXTS = new Set(['mp4', 'webm', 'mkv', 'mov', 'm4v', 'avi', '3gp', 'ts']);

/**
 * Instagram and Facebook expose segmented streams without a duration in their
 * metadata. Probe the best stream once with ffprobe so duration (and therefore
 * size estimates) is real rather than unknown.
 */
async function probeStreamMeta(info: RawInfo, formats: RawFormat[], timeoutMs: number): Promise<void> {
  const hasDuration = typeof info.duration === 'number' && info.duration > 0;
  const candidates = formats.filter((f) => typeof f?.url === 'string' && /^https?:\/\//i.test(f.url));
  if (candidates.length === 0) return;
  const best = [...candidates].sort((a, b) => (Number(b.height) || 0) - (Number(a.height) || 0))[0];
  const bestHasHeight = typeof best.height === 'number' && best.height > 0;
  if (hasDuration && bestHasHeight) return;

  let dir = config.tmpRoot;
  try {
    await fsp.mkdir(dir, { recursive: true });
  } catch {
    /* ignore */
  }
  const result = await runProcess(
    config.ffprobePath,
    ['-v', 'error', '-print_format', 'json', '-show_format', '-show_streams', '-rw_timeout', '8000000', '-i', String(best.url)],
    { cwd: dir, env: toolEnv(dir), timeoutMs: Math.min(8_000, timeoutMs), maxCaptureBytes: 1024 * 1024 },
  );
  if (result.code !== 0 || !result.stdout) return;
  let probed: RawInfo;
  try {
    probed = JSON.parse(result.stdout) as RawInfo;
  } catch {
    return;
  }
  const streams: RawInfo[] = Array.isArray(probed.streams) ? probed.streams : [];
  const v = streams.find((s) => s.codec_type === 'video');
  const fmt = (probed.format ?? {}) as RawInfo;
  const duration = Number.parseFloat(String(fmt.duration ?? ''));
  const size = Number.parseFloat(String(fmt.size ?? ''));

  if (!hasDuration && Number.isFinite(duration) && duration > 0) info.duration = duration;
  if (v) {
    if (!bestHasHeight && typeof v.height === 'number' && v.height > 0) best.height = v.height;
    if (!bestHasHeight && typeof v.width === 'number' && v.width > 0) best.width = v.width;
    if (typeof best.vcodec !== 'string' || best.vcodec === 'unknown') {
      if (v.codec_name && v.codec_name !== 'none') best.vcodec = String(v.codec_name);
    }
    if (typeof best.acodec !== 'string' || best.acodec === 'unknown') {
      const a = streams.find((s) => s.codec_type === 'audio');
      if (a?.codec_name && a.codec_name !== 'none') best.acodec = String(a.codec_name);
    }
  }
  if (!best.filesize && Number.isFinite(size) && size > 0) best.filesize = Math.round(size);
  if (!info.width && typeof best.width === 'number') info.width = best.width;
  if (!info.height && typeof best.height === 'number') info.height = best.height;
}

/**
 * Direct media links (single-file URLs) give yt-dlp no container metadata.
 * Probe them with ffprobe so duration, dimensions, codecs and size are accurate.
 */
export async function enrichWithFfprobe(info: RawInfo, url: string, timeoutMs: number): Promise<void> {
  const formats: RawFormat[] = Array.isArray(info.formats) ? info.formats : [];
  if (formats.length > 0) await probeStreamMeta(info, formats, timeoutMs);
  if (formats.length > 1) return;
  const first = formats[0];
  const knownVideo = first && typeof first.height === 'number' && first.height > 0;
  if (knownVideo && info.duration) return;

  let dir = config.tmpRoot;
  try {
    await fsp.mkdir(dir, { recursive: true });
  } catch {
    /* ignore */
  }
  const result = await runProcess(
    config.ffprobePath,
    ['-v', 'error', '-print_format', 'json', '-show_format', '-show_streams', '-rw_timeout', '15000000', '-i', url],
    { cwd: dir, env: toolEnv(dir), timeoutMs, maxCaptureBytes: 1024 * 1024 },
  );
  if (result.code !== 0 || !result.stdout) return;
  let probed: RawInfo;
  try {
    probed = JSON.parse(result.stdout) as RawInfo;
  } catch {
    return;
  }
  const streams: RawInfo[] = Array.isArray(probed.streams) ? probed.streams : [];
  const v = streams.find((s) => s.codec_type === 'video');
  const a = streams.find((s) => s.codec_type === 'audio');
  const fmt = (probed.format ?? {}) as RawInfo;

  const duration = Number.parseFloat(String(fmt.duration ?? ''));
  const size = Number.parseFloat(String(fmt.size ?? ''));

  if (!info.duration && Number.isFinite(duration) && duration > 0) info.duration = duration;

  const patched: RawFormat = first ? { ...first } : { format_id: info.format_id ?? 'source', ext: String(info.ext ?? 'mp4') };
  if (v) {
    if (typeof v.width === 'number' && v.width > 0) patched.width = v.width;
    if (typeof v.height === 'number' && v.height > 0) patched.height = v.height;
    if (typeof v.avg_frame_rate === 'string' && v.avg_frame_rate.includes('/')) {
      const [num, den] = v.avg_frame_rate.split('/').map(Number);
      if (num > 0 && den > 0) patched.fps = num / den;
    }
    if (v.codec_name && v.codec_name !== 'none') patched.vcodec = String(v.codec_name);
  }
  if (a) {
    if (a.codec_name && a.codec_name !== 'none') patched.acodec = String(a.codec_name);
    const abr = Number.parseFloat(String(a.bit_rate ?? ''));
    if (Number.isFinite(abr) && abr > 0) patched.abr = abr / 1000;
  }
  if (!patched.vcodec) patched.vcodec = v ? 'unknown' : 'none';
  if (!patched.acodec) patched.acodec = a ? 'unknown' : 'none';
  if (!patched.filesize && Number.isFinite(size) && size > 0) patched.filesize = Math.round(size);
  if (!info.width && typeof patched.width === 'number') info.width = patched.width;
  if (!info.height && typeof patched.height === 'number') info.height = patched.height;

  info.formats = [patched];
}

export interface BuiltAnalysis {
  dto: AnalysisDTO;
  record: ServerAnalysis;
}

export function buildAnalysis(info: RawInfo, url: string, platform: Platform): BuiltAnalysis {
  if (info._type === 'playlist' || (Array.isArray(info.entries) && info.entries.length > 0 && !info.formats)) {
    throw new AppError('PLAYLIST_UNSUPPORTED', 422, 'Playlists are not supported. Paste the link to a single video or track.');
  }
  if (info.has_drm === true) {
    throw new AppError('DRM_PROTECTED', 422, 'This media is DRM-protected. MediaForge does not remove or bypass DRM.');
  }

  const analysisId = crypto.randomUUID();
  const now = Date.now();
  const expiresAt = now + config.analysisTtlMs;

  const title = sanitizeShort(typeof info.title === 'string' && info.title.trim() ? info.title : 'Untitled media', 180);
  const uploader =
    typeof info.uploader === 'string' && info.uploader.trim()
      ? sanitizeShort(info.uploader, 120)
      : typeof info.channel === 'string'
        ? sanitizeShort(info.channel, 120)
        : null;
  const durationSec = typeof info.duration === 'number' && info.duration > 0 ? Math.round(info.duration) : null;
  const isLive = info.is_live === true || info.live_status === 'is_live' || info.live_status === 'is_upcoming';

  const thumbnailRaw =
    (typeof info.thumbnail === 'string' && info.thumbnail) ||
    (Array.isArray(info.thumbnails)
      ? [...info.thumbnails].reverse().find((t) => typeof t?.url === 'string')?.url
      : null);
  let thumbnailUrl: string | null = null;
  if (typeof thumbnailRaw === 'string' && /^https?:\/\//i.test(thumbnailRaw)) thumbnailUrl = thumbnailRaw;

  const viewCount = typeof info.view_count === 'number' ? info.view_count : null;
  const uploadDate = typeof info.upload_date === 'string' && /^\d{8}$/.test(info.upload_date)
    ? `${info.upload_date.slice(0, 4)}-${info.upload_date.slice(4, 6)}-${info.upload_date.slice(6, 8)}`
    : null;
  const description = typeof info.description === 'string' && info.description.trim()
    ? sanitizeShort(info.description, 320)
    : null;

  const notices = [...GENERAL_NOTICES];
  if (platform.id === 'youtube') notices.push(YOUTUBE_NOTICE);

  let blockedReason: string | null = null;
  if (isLive) blockedReason = 'LIVE_UNSUPPORTED';
  else if (durationSec && durationSec > config.maxDurationSec) blockedReason = 'DURATION_LIMIT';

  const formats: RawFormat[] = Array.isArray(info.formats) ? [...info.formats] : [];
  // Some extractors return a single-format object without a formats array.
  if (formats.length === 0 && typeof info.ext === 'string') {
    const ext = info.ext.toLowerCase();
    const isVid = VIDEO_EXTS.has(ext);
    formats.push({
      format_id: info.format_id ?? 'source',
      ext,
      vcodec: info.vcodec ?? (isVid ? 'unknown' : 'none'),
      acodec: info.acodec ?? (isVid ? 'unknown' : 'none'),
      width: info.width ?? null,
      height: info.height ?? null,
      fps: info.fps ?? null,
      filesize: info.filesize ?? null,
      filesize_approx: info.filesize_approx ?? null,
      tbr: info.tbr ?? null,
    });
  }
  const usable = formats.filter(
    (f) => f && f.has_drm !== true && !(f.vcodec === 'none' && f.acodec === 'none'),
  );

  const video: VideoOption[] = [];
  const audio: AudioOption[] = [];
  const conversions: ConvertOption[] = [];
  const options = new Map<string, ServerOption>();

  const audioOnly = usable.filter(isAudio).sort((a, b) => qualityScore(b) - qualityScore(a));
  const bestAudio = audioOnly.find((f) => String(f.acodec).startsWith('mp4a')) ?? audioOnly[0] ?? null;

  const videoCandidates = usable.filter(isVideo);
  const hasVideoStream = videoCandidates.length > 0;

  if (!blockedReason && hasVideoStream) {
    const byHeight = new Map<number, RawFormat[]>();
    for (const f of videoCandidates) {
      // 0 = unknown dimensions (direct file we could not probe) -> "Original"
      const h = typeof f.height === 'number' && f.height > 0 ? Math.round(Number(f.height) / 2) * 2 : 0;
      const bucket = byHeight.get(h) ?? [];
      bucket.push(f);
      byHeight.set(h, bucket);
    }
    const heights = [...byHeight.keys()].filter((h) => h <= 2160).sort((a, b) => b - a).slice(0, 8);

    for (const height of heights) {
      const bucket = byHeight.get(height) ?? [];
      const videoOnly = bucket.filter((f) => !hasAudioStream(f)).sort((a, b) => qualityScore(b) - qualityScore(a));
      const progressive = bucket.filter(hasAudioStream).sort((a, b) => qualityScore(b) - qualityScore(a));
      const id = height > 0 ? `v${height}` : 'v-original';
      const label = height > 0 ? `${height}p` : 'Original';
      const tag = height > 0 ? `${height}p` : 'original';

      if (videoOnly.length > 0 && bestAudio) {
        const v = videoOnly[0];
        const vSize = formatSize(v, durationSec);
        const aSize = formatSize(bestAudio, durationSec);
        const vcodec = codecName(v.vcodec);
        const acodec = codecName(bestAudio.acodec);
        const ext = mergeFormatFor(String(v.vcodec), String(bestAudio.acodec));
        const sizeBytes = vSize.bytes !== null && aSize.bytes !== null ? vSize.bytes + aSize.bytes : null;
        video.push({
          id,
          kind: 'video',
          label,
          height,
          width: typeof v.width === 'number' ? v.width : null,
          fps: typeof v.fps === 'number' ? Math.round(v.fps) : null,
          ext,
          vcodec,
          acodec,
          hasAudio: true,
          sizeBytes,
          sizeIsEstimate: true,
          tbr: typeof v.tbr === 'number' ? Math.round(v.tbr) : null,
        });
        options.set(id, {
          id,
          kind: 'video',
          label,
          selector: `${v.format_id}+${bestAudio.format_id}`,
          mergeFormat: ext,
          targetExt: ext,
          convert: false,
          estimatedSize: sizeBytes,
          filenameTag: tag,
        });
      } else if (progressive.length > 0) {
        const p = progressive[0];
        const pSize = formatSize(p, durationSec);
        video.push({
          id,
          kind: 'video',
          label,
          height,
          width: typeof p.width === 'number' ? p.width : null,
          fps: typeof p.fps === 'number' ? Math.round(p.fps) : null,
          ext: String(p.ext ?? 'mp4'),
          vcodec: codecName(p.vcodec),
          acodec: codecName(p.acodec),
          hasAudio: true,
          sizeBytes: pSize.bytes,
          sizeIsEstimate: pSize.estimate,
          tbr: typeof p.tbr === 'number' ? Math.round(p.tbr) : null,
        });
        options.set(id, {
          id,
          kind: 'video',
          label,
          selector: typeof info.__directVideoUrl === 'string' ? 'best' : String(p.format_id),
          mergeFormat: null,
          targetExt: (String(p.ext ?? 'mp4') as ServerOption['targetExt']),
          convert: false,
          estimatedSize: pSize.bytes,
          filenameTag: tag,
        });
      }
    }
  }

  if (!blockedReason) {
    const bestByExt = new Map<string, RawFormat>();
    for (const f of audioOnly) {
      const ext = String(f.ext ?? 'audio');
      if (!bestByExt.has(ext)) bestByExt.set(ext, f);
    }
    const audioList = [...bestByExt.entries()]
      .map(([ext, f]) => ({ ext, f, score: typeof f.abr === 'number' ? f.abr : qualityScore(f) / 1000 }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);

    for (const { ext, f } of audioList) {
      const id = `a-${ext}`;
      const size = formatSize(f, durationSec);
      const abr = typeof f.abr === 'number' ? Math.round(f.abr) : null;
      audio.push({
        id,
        kind: 'audio',
        label: `${ext.toUpperCase()} audio`,
        ext,
        acodec: codecName(f.acodec),
        abr,
        sizeBytes: size.bytes,
        sizeIsEstimate: size.estimate,
      });
      options.set(id, {
        id,
        kind: 'audio',
        label: `${ext.toUpperCase()} audio`,
        selector: String(f.format_id),
        mergeFormat: null,
        targetExt: (ext as ServerOption['targetExt']),
        convert: false,
        estimatedSize: size.bytes,
        filenameTag: 'audio',
      });
    }

    // Conversion presets: always audio targets, plus video targets when the source has video.
    for (const kbps of AUDIO_BITRATES_KBPS) {
      const id = `mp3-${kbps}`;
      conversions.push({
        id,
        kind: 'convert',
        label: `MP3 · ${kbps} kbps`,
        group: 'audio',
        ext: 'mp3',
        note: 'Universal compatibility',
        sizeBytes: estimateAudioSize(durationSec, kbps),
        sizeIsEstimate: true,
      });
      options.set(id, {
        id,
        kind: 'convert',
        label: `MP3 ${kbps}kbps`,
        selector: 'bestaudio[ext=m4a]/bestaudio/best',
        mergeFormat: null,
        targetExt: 'mp3',
        convert: true,
        estimatedSize: estimateAudioSize(durationSec, kbps),
        filenameTag: `MP3 ${kbps}kbps`,
      });
    }

    const losslessOrContainer: Array<{ id: string; label: string; ext: 'wav' | 'm4a' | 'flac'; args: string[]; kbps: number; note: string }> = [
      { id: 'm4a', label: 'M4A · AAC 192 kbps', ext: 'm4a', args: ['-vn', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart'], kbps: 192, note: 'Small file, Apple friendly' },
      { id: 'wav', label: 'WAV · PCM 16-bit', ext: 'wav', args: ['-vn', '-c:a', 'pcm_s16le'], kbps: 1411, note: 'Uncompressed for editing' },
      { id: 'flac', label: 'FLAC · lossless', ext: 'flac', args: ['-vn', '-c:a', 'flac', '-compression_level', '5'], kbps: 900, note: 'Lossless compression' },
    ];
    for (const item of losslessOrContainer) {
      conversions.push({
        id: item.id,
        kind: 'convert',
        label: item.label,
        group: 'audio',
        ext: item.ext,
        note: item.note,
        sizeBytes: estimateAudioSize(durationSec, item.kbps),
        sizeIsEstimate: true,
      });
      options.set(item.id, {
        id: item.id,
        kind: 'convert',
        label: item.label,
        selector: 'bestaudio[ext=m4a]/bestaudio/best',
        mergeFormat: null,
        targetExt: item.ext,
        convert: true,
        estimatedSize: estimateAudioSize(durationSec, item.kbps),
        filenameTag: item.label.split(' · ')[0],
      });
    }

    if (hasVideoStream) {
      for (const target of VIDEO_TARGETS) {
        const id = `mp4-${target.height}`;
        const size = estimateAudioSize(durationSec, target.kbps + 160);
        conversions.push({
          id,
          kind: 'convert',
          label: `MP4 · ${target.height}p H.264`,
          group: 'video',
          ext: 'mp4',
          note: 'Plays everywhere, re-encoded',
          sizeBytes: size,
          sizeIsEstimate: true,
        });
        options.set(id, {
          id,
          kind: 'convert',
          label: `MP4 ${target.height}p`,
          selector: `bv*[height<=${target.height}]+ba/b[height<=${target.height}]/b`,
          mergeFormat: null,
          targetExt: 'mp4',
          convert: true,
          estimatedSize: size,
          filenameTag: `MP4 ${target.height}p`,
        });
      }

      const webmId = 'webm-1080';
      conversions.push({
        id: webmId,
        kind: 'convert',
        label: 'WebM · 1080p VP9',
        group: 'video',
        ext: 'webm',
        note: 'Open codec, smaller than MP4',
        sizeBytes: estimateAudioSize(durationSec, 2200 + 128),
        sizeIsEstimate: true,
      });
      options.set(webmId, {
        id: webmId,
        kind: 'convert',
        label: 'WebM 1080p',
        selector: 'bv*[height<=1080]+ba/b[height<=1080]/b',
        mergeFormat: null,
        targetExt: 'webm',
        convert: true,
        estimatedSize: estimateAudioSize(durationSec, 2200 + 128),
        filenameTag: 'WebM 1080p',
      });

      const gifId = 'gif-480';
      conversions.push({
        id: gifId,
        kind: 'convert',
        label: 'GIF · 480px animation',
        group: 'animation',
        ext: 'gif',
        note: 'Silent loop, short clips only',
        sizeBytes: null,
        sizeIsEstimate: true,
      });
      options.set(gifId, {
        id: gifId,
        kind: 'convert',
        label: 'GIF 480px',
        selector: 'bv*[height<=480]+ba/b[height<=480]/b',
        mergeFormat: null,
        targetExt: 'gif',
        convert: true,
        estimatedSize: null,
        filenameTag: 'GIF',
      });
    }
  }

  const downloadable = !blockedReason && options.size > 0;

  const dto: AnalysisDTO = {
    analysisId,
    sourceUrl: url,
    platform: { id: platform.id, label: platform.label },
    title,
    uploader,
    durationSec,
    thumbnailUrl,
    viewCount,
    uploadDate,
    isLive,
    isPlaylist: false,
    description,
    downloadable,
    blockedReason,
    policy: {
      requiresAttestation: true,
      attestationVersion: ATTESTATION_VERSION,
      attestationText: ATTESTATION_TEXT,
      officialUrl: url,
      officialEmbedUrl: platform.embed ? platform.embed(new URL(url)) : null,
      notices,
    },
    video,
    audio,
    conversions,
    limits: { maxFilesizeMb: config.maxFilesizeMb, maxDurationSec: config.maxDurationSec },
    expiresAt: new Date(expiresAt).toISOString(),
  };

  const record: ServerAnalysis = {
    id: analysisId,
    url,
    ...(typeof info.__directVideoUrl === 'string' ? { downloadUrl: info.__directVideoUrl } : {}),
    platformId: platform.id,
    title,
    uploader,
    durationSec,
    createdAt: now,
    expiresAt,
    options,
  };

  return { dto, record };
}

/** Progress template: one line per update, pipe separated, easy to parse without a TTY. */
export const PROGRESS_TEMPLATE =
  'download:%(progress._percent_str)s|%(progress.downloaded_bytes)s|%(progress.total_bytes)s|%(progress.total_bytes_estimate)s|%(progress.speed)s|%(progress.eta)s';

export function parseProgressLine(line: string): {
  percent: number | null;
  downloadedBytes: number | null;
  totalBytes: number | null;
  speedBps: number | null;
  etaSec: number | null;
} | null {
  // yt-dlp strips the "download:" type prefix from emitted lines, so accept both shapes.
  const idx = line.indexOf('download:');
  const payload = (idx >= 0 ? line.slice(idx + 'download:'.length) : line).trim();
  if (!/^(?:\d+(?:\.\d+)?%|NA)\|/.test(payload)) return null;
  const parts = payload.split('|');
  if (parts.length < 6) return null;
  const num = (v: string): number | null => {
    const n = Number.parseFloat(v.replace('%', '').trim());
    return Number.isFinite(n) ? n : null;
  };
  const percent = num(parts[0]);
  const downloaded = num(parts[1]);
  const total = num(parts[2]) ?? num(parts[3]);
  const speed = num(parts[4]);
  const eta = num(parts[5]);
  return {
    percent: percent !== null ? Math.max(0, Math.min(100, percent)) : null,
    downloadedBytes: downloaded,
    totalBytes: total,
    speedBps: speed,
    etaSec: eta,
  };
}

export { maxFilesizeBytes };
export const MAX_FILESIZE_BYTES = maxFilesizeBytes;
