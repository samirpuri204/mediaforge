"use client";

import { useState } from "react";
import { ExternalLink, Music2, Play, ShieldCheck, Eye, CalendarDays } from "lucide-react";
import type { Analysis } from "@/lib/types";
import { formatDate, formatDuration, formatViews, initials, platformMeta } from "@/lib/format";

export function MediaCard({ analysis }: { analysis: Analysis }) {
  const meta = platformMeta(analysis.platform.id);
  const [embed, setEmbed] = useState(false);
  const [thumbFailed, setThumbFailed] = useState(false);
  const canEmbed = Boolean(analysis.policy.officialEmbedUrl);

  return (
    <article className="glass pop-in overflow-hidden rounded-[1.6rem]">
      <div className="group relative aspect-video w-full overflow-hidden bg-[color-mix(in_srgb,var(--ink)_8%,var(--bg))]">
        {embed && analysis.policy.officialEmbedUrl ? (
          <iframe
            src={analysis.policy.officialEmbedUrl}
            title={`Official player — ${analysis.title}`}
            className="absolute inset-0 h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : analysis.thumbnailUrl && !thumbFailed ? (
          // Remote thumbnails vary by platform; a plain img keeps us independent of Next image domains.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={analysis.thumbnailUrl}
            alt=""
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => setThumbFailed(true)}
            className="absolute inset-0 h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.035]"
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_30%_20%,color-mix(in_srgb,var(--accent)_28%,transparent),transparent_60%)]">
            {analysis.platform.id === "soundcloud" || analysis.video.length === 0 ? (
              <Music2 className="h-12 w-12 text-accent/70" />
            ) : (
              <Play className="h-12 w-12 text-accent/70" />
            )}
          </div>
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />

        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-[0.7rem] font-semibold text-white backdrop-blur-md">
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: meta.color }} />
          {meta.label}
        </span>

        <a
          href={analysis.policy.officialUrl}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="focus-ring absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1.5 text-[0.7rem] font-semibold text-white backdrop-blur-md transition hover:bg-black/75"
        >
          Original
          <ExternalLink className="h-3 w-3" />
        </a>

        {analysis.durationSec ? (
          <span className="tabular absolute bottom-3 right-3 rounded-md bg-black/70 px-2 py-0.5 font-mono text-[0.72rem] font-medium text-white">
            {formatDuration(analysis.durationSec)}
          </span>
        ) : null}

        {!embed && canEmbed ? (
          <button
            type="button"
            onClick={() => setEmbed(true)}
            className="focus-ring absolute inset-0 grid place-items-center"
            aria-label="Play preview in the official player"
          >
            <span className="grid h-14 w-14 place-items-center rounded-full bg-white/90 text-black shadow-2xl backdrop-blur transition duration-300 group-hover:scale-110">
              <Play className="ml-0.5 h-6 w-6" fill="currentColor" />
            </span>
          </button>
        ) : null}
      </div>

      <div className="space-y-4 p-5 sm:p-6">
        <div>
          <h2 className="text-balance text-[1.06rem] font-semibold leading-snug tracking-[-0.01em] sm:text-[1.15rem]">{analysis.title}</h2>
          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-2 text-[0.82rem] text-muted">
            <span className="inline-flex items-center gap-2">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-[linear-gradient(135deg,var(--accent),var(--accent-2))] text-[0.6rem] font-bold text-[#1b0c05]">
                {initials(analysis.uploader)}
              </span>
              <span className="font-medium text-ink/85">{analysis.uploader ?? "Unknown creator"}</span>
            </span>
            {analysis.viewCount ? (
              <span className="inline-flex items-center gap-1.5">
                <Eye className="h-3.5 w-3.5" />
                {formatViews(analysis.viewCount)}
              </span>
            ) : null}
            {analysis.uploadDate ? (
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5" />
                {formatDate(analysis.uploadDate)}
              </span>
            ) : null}
          </div>
        </div>

        {analysis.description ? (
          <p className="line-clamp-2 text-[0.86rem] leading-relaxed text-muted">{analysis.description}</p>
        ) : null}

        <details className="group/rights rounded-2xl border border-line bg-surface/40 px-4 py-3">
          <summary className="flex items-center justify-between gap-3 text-[0.8rem] font-medium text-muted transition hover:text-ink">
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-teal" />
              Rights &amp; responsible use
            </span>
            <span className="text-faint transition group-open/rights:rotate-45">+</span>
          </summary>
          <ul className="mt-3 space-y-2 text-[0.78rem] leading-relaxed text-muted">
            {analysis.policy.notices.map((notice) => (
              <li key={notice} className="flex gap-2">
                <span className="mt-[0.42rem] h-1 w-1 shrink-0 rounded-full bg-accent" />
                {notice}
              </li>
            ))}
          </ul>
        </details>
      </div>
    </article>
  );
}
