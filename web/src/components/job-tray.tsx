"use client";

import { AlertTriangle, CheckCircle2, Download, Loader2 } from "lucide-react";
import type { Job } from "@/lib/types";
import { formatBytes } from "@/lib/format";

interface Props {
  jobs: Job[];
  activeJobId: string | null;
  onOpen: (job: Job) => void;
}

function statusLabel(job: Job): string {
  switch (job.status) {
    case "queued":
      return "Queued";
    case "running":
      return `${Math.round(job.progress.percent)}% · downloading`;
    case "converting":
      return `${Math.round(job.progress.ffmpegPercent ?? 0)}% · converting`;
    case "completed":
      return job.result ? formatBytes(job.result.sizeBytes) : "Ready";
    case "canceled":
      return "Canceled";
    case "expired":
      return "Expired";
    default:
      return job.error?.code ?? "Failed";
  }
}

export function JobTray({ jobs, activeJobId, onOpen }: Props) {
  if (jobs.length === 0) return null;
  return (
    <section className="mx-auto w-full max-w-6xl px-5 pb-4 sm:px-8" aria-label="Recent jobs">
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <h2 className="text-[0.95rem] font-semibold tracking-[-0.01em]">Recent jobs</h2>
        <p className="text-[0.74rem] text-faint">Kept in this browser only</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {jobs.map((job) => {
          const active = job.id === activeJobId;
          const running = job.status === "queued" || job.status === "running" || job.status === "converting";
          return (
            <div
              key={job.id}
              className={`flex items-center gap-3 rounded-2xl border bg-card px-3.5 py-3 backdrop-blur transition ${
                active ? "border-accent/60" : "border-line hover:border-line-strong"
              }`}
            >
              <span
                className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl border ${
                  job.status === "completed"
                    ? "border-teal/40 bg-teal/10 text-teal"
                    : job.status === "failed" || job.status === "canceled" || job.status === "expired"
                      ? "border-danger/30 bg-danger/10 text-danger"
                      : "border-accent/40 bg-accent/10 text-accent"
                }`}
              >
                {job.status === "completed" ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : job.status === "failed" || job.status === "canceled" || job.status === "expired" ? (
                  <AlertTriangle className="h-4 w-4" />
                ) : (
                  <Loader2 className="h-4 w-4 spin" />
                )}
              </span>

              <button type="button" onClick={() => onOpen(job)} className="focus-ring min-w-0 flex-1 rounded-lg text-left">
                <span className="block truncate text-[0.84rem] font-semibold">{job.title}</span>
                <span className="mt-0.5 flex items-center gap-1.5 text-[0.74rem] text-muted">
                  <span>{job.label}</span>
                  <span className="text-faint">·</span>
                  <span className="tabular truncate">{statusLabel(job)}</span>
                </span>
                {running ? (
                  <span className="mt-2 block h-1 w-full overflow-hidden rounded-full" style={{ background: "var(--track)" }}>
                    <span
                      className="block h-full rounded-full transition-[width] duration-700"
                      style={{
                        width: `${Math.max(job.status === "converting" ? (job.progress.ffmpegPercent ?? 0) : job.progress.percent, 3)}%`,
                        background: "linear-gradient(90deg, var(--accent), var(--accent-2))",
                      }}
                    />
                  </span>
                ) : null}
              </button>

              {job.status === "completed" && job.result ? (
                <a
                  href={job.result.downloadUrl}
                  download={job.result.filename}
                  rel="noopener"
                  aria-label={`Save ${job.result.filename}`}
                  className="focus-ring grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line text-muted transition hover:border-accent/50 hover:text-accent"
                >
                  <Download className="h-3.5 w-3.5" />
                </a>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
