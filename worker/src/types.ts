export type FormatKind = 'video' | 'audio' | 'convert';
export type TargetExt = 'mp4' | 'mkv' | 'webm' | 'mp3' | 'wav' | 'm4a' | 'flac' | 'gif' | 'opus' | 'ogg';

export interface VideoOption {
  id: string;
  kind: 'video';
  label: string;
  height: number;
  width: number | null;
  fps: number | null;
  ext: string;
  vcodec: string;
  acodec: string | null;
  hasAudio: boolean;
  sizeBytes: number | null;
  sizeIsEstimate: boolean;
  tbr: number | null;
}

export interface AudioOption {
  id: string;
  kind: 'audio';
  label: string;
  ext: string;
  acodec: string;
  abr: number | null;
  sizeBytes: number | null;
  sizeIsEstimate: boolean;
}

export interface ConvertOption {
  id: string;
  kind: 'convert';
  label: string;
  group: 'audio' | 'video' | 'animation';
  ext: TargetExt;
  note: string;
  sizeBytes: number | null;
  sizeIsEstimate: boolean;
}

export interface PolicyInfo {
  requiresAttestation: true;
  attestationVersion: string;
  attestationText: string;
  officialUrl: string;
  officialEmbedUrl: string | null;
  notices: string[];
}

export interface AnalysisDTO {
  analysisId: string;
  sourceUrl: string;
  platform: { id: string; label: string };
  title: string;
  uploader: string | null;
  durationSec: number | null;
  thumbnailUrl: string | null;
  viewCount: number | null;
  uploadDate: string | null;
  isLive: boolean;
  isPlaylist: boolean;
  description: string | null;
  downloadable: boolean;
  blockedReason: string | null;
  policy: PolicyInfo;
  video: VideoOption[];
  audio: AudioOption[];
  conversions: ConvertOption[];
  limits: { maxFilesizeMb: number; maxDurationSec: number };
  expiresAt: string;
}

export interface ServerOption {
  id: string;
  kind: FormatKind;
  label: string;
  selector: string;
  mergeFormat: 'mp4' | 'mkv' | 'webm' | null;
  targetExt: TargetExt;
  convert: boolean;
  estimatedSize: number | null;
  filenameTag: string;
}

export interface ServerAnalysis {
  id: string;
  url: string;
  /** Resolved direct media URL when a fallback resolver supplied one (e.g. Instagram via ScrapeCreators). */
  downloadUrl?: string;
  platformId: string;
  title: string;
  uploader: string | null;
  durationSec: number | null;
  createdAt: number;
  expiresAt: number;
  options: Map<string, ServerOption>;
}

export type JobStatus = 'queued' | 'running' | 'converting' | 'completed' | 'failed' | 'canceled' | 'expired';

export interface JobProgress {
  percent: number;
  downloadedBytes: number | null;
  totalBytes: number | null;
  speedBps: number | null;
  etaSec: number | null;
  ffmpegPercent: number | null;
}

export interface JobDTO {
  id: string;
  status: JobStatus;
  stage: 'queued' | 'downloading' | 'converting' | 'finalizing' | 'done' | 'error';
  createdAt: string;
  updatedAt: string;
  title: string;
  platform: string;
  kind: FormatKind;
  label: string;
  ext: string;
  progress: JobProgress;
  queuePosition: number | null;
  result: {
    filename: string;
    ext: string;
    sizeBytes: number;
    durationSec: number | null;
    expiresAt: string;
    downloadUrl: string;
  } | null;
  error: { code: string; message: string; hint?: string } | null;
}
