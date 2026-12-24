export interface VideoOption {
  id: string;
  kind: "video";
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
  kind: "audio";
  label: string;
  ext: string;
  acodec: string;
  abr: number | null;
  sizeBytes: number | null;
  sizeIsEstimate: boolean;
}

export interface ConvertOption {
  id: string;
  kind: "convert";
  label: string;
  group: "audio" | "video" | "animation";
  ext: string;
  note: string;
  sizeBytes: number | null;
  sizeIsEstimate: boolean;
}

export type FormatOption = VideoOption | AudioOption | ConvertOption;

export interface Analysis {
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
  policy: {
    requiresAttestation: boolean;
    attestationVersion: string;
    attestationText: string;
    officialUrl: string;
    officialEmbedUrl: string | null;
    notices: string[];
  };
  video: VideoOption[];
  audio: AudioOption[];
  conversions: ConvertOption[];
  limits: { maxFilesizeMb: number; maxDurationSec: number };
  expiresAt: string;
}

export type JobStatus = "queued" | "running" | "converting" | "completed" | "failed" | "canceled" | "expired";

export interface Job {
  id: string;
  status: JobStatus;
  stage: "queued" | "downloading" | "converting" | "finalizing" | "done" | "error";
  createdAt: string;
  updatedAt: string;
  title: string;
  platform: string;
  kind: "video" | "audio" | "convert";
  label: string;
  ext: string;
  progress: {
    percent: number;
    downloadedBytes: number | null;
    totalBytes: number | null;
    speedBps: number | null;
    etaSec: number | null;
    ffmpegPercent: number | null;
  };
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

export interface ApiErrorShape {
  error: { code: string; message: string; hint?: string };
}
