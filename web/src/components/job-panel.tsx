"use client";

import { AlertTriangle, ArrowLeft, CheckCircle2, Download, FileDown, Gauge, Loader2, RotateCcw, Trash2, X, Zap } from "lucide-react";
import type { Job } from "@/lib/types";
import { countdown, formatBytes, formatDuration, formatEta, formatSpeed } from "@/lib/format";

interface Props {
  job: Job;
  now: number;
  onCancel: (job: Job) => void;
  onReset: () => void;
  onDismiss: (job: Job) => void;
}

function stageText(job: Job): string {
  switch (job.status) {
    case "queued":
      return job.queuePosition ? `Queued · position ${job.queuePosition}` : "Queued for a worker";
    case "running":
      return job.kind === "audio" ? "Fetching the audio stream" : "Fetching the media stream";
    case "converting":
      return "Converting with FFmpeg";
    case "completed":
      return "Ready to save";
    case "canceled":
      return "Canceled";
    case "expired":
      return "File expired";
    default:
      return "Stopped with an error";
  }
}

export function JobPanel({ job, now, onCancel, onReset, onDismiss }: Props) {
  const active = job.status === "queued" || job.status === "running" || job.status === "converting";
  const isConvert = job.kind === "convert";
  const stagePercent =
    job.status === "converting" ? Math.max(0, Math.min(100, job.progress.ffmpegPercent ?? 0)) : Math.max(0, Math.min(100, job.progress.percent ?? 0));

  const steps = [isConvert ? "Fetch" : "Fetch", ...(isConvert ? ["Convert"] : []), "Ready"];
  const activeStep = job.status === "completed" ? steps.length - 1 : job.status === "converting" ? 1 : 0;

  return (
    <section className="glass pop-in flex flex-col rounded-[1.6rem] p-5 sm:p-6" aria-live="polite" aria-label="Job progress">
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl border ${
              job.status === "completed"
                ? "border-teal/40 bg-teal/10 text-teal"
                : job.status === "failed" || job.status === "canceled" || job.status === "expired"
                  ? "border-danger/30 bg-danger/10 text-danger"
                  : "border-accent/40 bg-accent/10 text-accent"
            }`}
          >
            {job.status === "completed" ? (
              <CheckCircle2 className="h-5 w-5" />
            ) : job.status === "failed" || job.status === "canceled" || job.status === "expired" ? (
              <AlertTriangle className="h-5 w-5" />
            ) : (
              <Loader2 className="h-5 w-5 spin" />
            )}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[0.95rem] font-semibold tracking-[-0.01em]">{job.title}</p>
            <p className="mt-0.5 flex items-center gap-2 text-[0.8rem] text-muted">
              <span className="font-medium text-ink/80">{job.label}</span>
              <span className="text-faint">·</span>
              <span>{stageText(job)}</span>
            </p>
          </div>
        </div>
        {active ? (
          <button type="button" onClick={() => onCancel(job)} className="btn-ghost focus-ring shrink-0 px-2.5 py-1.5 text-[0.76rem]" aria-label="Cancel job">
            <X className="h-3.5 w-3.5" />
            Cancel
          </button>
        ) : null}
      </div>

      {active ? (
        <>
          <div className="mt-6 flex items-end justify-between gap-4">
            <div className="flex items-baseline gap-1">
              <span className="tabular text-[3.2rem] font-semibold leading-none tracking-[-0.04em] sm:text-[3.6rem]">
                {Math.round(stagePercent)}
              </span>
              <span className="text-xl font-medium text-muted">%</span>
            </div>
            <div className="text-right">
              <p className="text-[0.72rem] uppercase tracking-[0.16em] text-faint">
                {job.status === "converting" ? "FFmpeg" : job.status === "queued" ? "Waiting" : "Transfer"}
              </p>
              <p className="tabular mt-1 text-[0.86rem] font-medium">
                {job.status === "converting"
                  ? "Re-encoding the file"
                  : job.status === "queued"
                    ? "Starting shortly"
                    : `${formatBytes(job.progress.downloadedBytes)} of ${formatBytes(job.progress.totalBytes)}`}
              </p>
            </div>
          </div>

          <div
            className="relative mt-4 h-2.5 w-full overflow-hidden rounded-full"
            style={{ background: "var(--track)" }}
            role="progressbar"
            aria-valuenow={Math.round(stagePercent)}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="relative h-full overflow-hidden rounded-full transition-[width] duration-700 ease-out"
              style={{ width: `${Math.max(stagePercent, job.status === "queued" ? 3 : 0)}%`, background: "linear-gradient(90deg, var(--accent), var(--accent-2))" }}
            >
              <span className="shimmer absolute inset-0 block" />
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2.5">
            {[
              { icon: <FileDown className="h-3.5 w-3.5" />, label: "Received", value: job.progress.downloadedBytes ? formatBytes(job.progress.downloadedBytes) : "—" },
              { icon: <Gauge className="h-3.5 w-3.5" />, label: "Speed", value: job.status === "converting" ? "FFmpeg" : formatSpeed(job.progress.speedBps) },
              { icon: <Zap className="h-3.5 w-3.5" />, label: "ETA", value: job.status === "converting" ? "—" : formatEta(job.progress.etaSec) },
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl border border-line bg-surface/40 px-3 py-2.5">
                <p className="flex items-center gap-1.5 text-[0.68rem] uppercase tracking-[0.12em] text-faint">
                  {stat.icon}
                  {stat.label}
                </p>
                <p className="tabular mt-1 truncate text-[0.86rem] font-semibold">{stat.value}</p>
              </div>
            ))}
          </div>

          <ol className="mt-5 flex items-center gap-2 text-[0.74rem]">
            {steps.map((step, index) => (
              <li key={step} className="flex flex-1 items-center gap-2 last:flex-none">
                <span className={`inline-flex items-center gap-1.5 font-medium ${index <= activeStep ? "text-ink" : "text-faint"}`}>
                  <span
                    className={`grid h-5 w-5 place-items-center rounded-full border font-mono text-[0.62rem] ${
                      index < activeStep
                        ? "border-teal bg-teal text-white"
                        : index === activeStep
                          ? "border-accent text-accent"
                          : "border-line text-faint"
                    }`}
                  >
                    {index < activeStep ? "✓" : index + 1}
                  </span>
                  {step}
                </span>
                {index < steps.length - 1 ? <span className={`h-px flex-1 ${index < activeStep ? "bg-teal/50" : "bg-line"}`} /> : null}
              </li>
            ))}
          </ol>

          <p className="mt-5 text-[0.76rem] leading-relaxed text-faint">
            Keep this tab open or come back later — the job continues on the worker. Unclaimed files are deleted automatically after the retention window.
          </p>
        </>
      ) : null}

      {job.status === "completed" && job.result ? (
        <>
          <div className="mt-6 rounded-2xl border border-line bg-surface/45 p-4">
            <p className="text-[0.7rem] uppercase tracking-[0.16em] text-faint">Your file</p>
            <p className="mt-1.5 break-all text-[0.98rem] font-semibold leading-snug">{job.result.filename}</p>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.8rem] text-muted">
              <span className="tabular font-medium text-ink/80">{formatBytes(job.result.sizeBytes)}</span>
              {job.result.durationSec ? (
                <>
                  <span className="text-faint">·</span>
                  <span className="tabular">{formatDuration(job.result.durationSec)}</span>
                </>
              ) : null}
              <span className="text-faint">·</span>
              <span className="tabular" suppressHydrationWarning>
                Link valid for {countdown(job.result.expiresAt, now)}
              </span>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <a href={job.result.downloadUrl} download={job.result.filename} rel="noopener" className="btn-primary focus-ring flex-1 py-3.5 text-[0.92rem]">
              <Download className="h-4 w-4" />
              Save file
            </a>
            <button type="button" onClick={onReset} className="btn-ghost focus-ring px-4 py-3.5">
              <RotateCcw className="h-4 w-4" />
              Another format
            </button>
            <button
              type="button"
              onClick={() => onCancel(job)}
              className="btn-ghost focus-ring px-4 py-3.5 text-danger hover:border-danger/40"
              aria-label="Delete file now"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </button>
          </div>
          <p className="mt-3 text-[0.76rem] text-faint">
            If the download didn’t start automatically, press <span className="font-medium text-muted">Save file</span>.
          </p>
        </>
      ) : null}

      {(job.status === "failed" || job.status === "canceled" || job.status === "expired") && job.error ? (
        <>
          <div className="mt-6 rounded-2xl border border-danger/25 bg-danger/[0.06] p-4">
            <p className="text-[0.95rem] font-semibold leading-snug">{job.error.message}</p>
            {job.error.hint ? <p className="mt-1.5 text-[0.82rem] leading-relaxed text-muted">{job.error.hint}</p> : null}
            <p className="mt-3 inline-flex rounded-md border border-line px-1.5 py-0.5 font-mono text-[0.64rem] uppercase tracking-wider text-faint">
              {job.error.code}
            </p>
          </div>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <button type="button" onClick={onReset} className="btn-ghost focus-ring flex-1 py-3.5">
              <ArrowLeft className="h-4 w-4" />
              Back to formats
            </button>
            <button type="button" onClick={() => onDismiss(job)} className="btn-ghost focus-ring flex-1 py-3.5">
              <Trash2 className="h-4 w-4" />
              Remove from list
            </button>
          </div>
        </>
      ) : null}
    </section>
  );
}
