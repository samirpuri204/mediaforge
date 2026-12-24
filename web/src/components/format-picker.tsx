"use client";

import { ArrowRight, Check, Clock3, FileAudio, FileVideo, Loader2, Music2, Repeat2, ShieldAlert, Sparkles } from "lucide-react";
import type { Analysis, AudioOption, ConvertOption, FormatOption, VideoOption } from "@/lib/types";
import { formatBytes, formatDuration } from "@/lib/format";

export type TabKey = "video" | "audio" | "convert";

interface Props {
  analysis: Analysis;
  tab: TabKey;
  onTab: (tab: TabKey) => void;
  optionId: string | null;
  onOption: (id: string) => void;
  attested: boolean;
  onAttested: (value: boolean) => void;
  onStart: () => void;
  starting: boolean;
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-md border border-line px-1.5 py-0.5 font-mono text-[0.64rem] uppercase tracking-wide text-muted">
      {children}
    </span>
  );
}

function OptionRow({
  selected,
  onSelect,
  icon,
  title,
  subtitle,
  chips,
  size,
  estimated,
  overLimit = false,
}: {
  selected: boolean;
  onSelect: () => void;
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  chips: string[];
  size: string;
  estimated: boolean;
  overLimit?: boolean;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      disabled={overLimit}
      onClick={onSelect}
      className={`focus-ring group flex w-full items-center gap-3 rounded-2xl border px-3.5 py-3 text-left transition duration-200 ${
        overLimit
          ? "cursor-not-allowed border-line bg-surface/20 opacity-55"
          : selected
            ? "border-accent/70 bg-accent/[0.07] shadow-[0_10px_30px_-16px_color-mix(in_srgb,var(--accent)_70%,transparent)]"
            : "border-line bg-surface/35 hover:border-line-strong hover:bg-surface/70"
      }`}
    >
      <span
        className={`grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full border transition ${
          selected ? "border-accent bg-accent text-[#1b0c05]" : "border-line-strong text-transparent"
        }`}
      >
        <Check className="h-3 w-3" strokeWidth={3} />
      </span>

      <span
        className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl border transition ${
          selected ? "border-accent/40 bg-accent/10 text-accent" : "border-line bg-surface text-muted group-hover:text-ink"
        }`}
      >
        {icon}
      </span>

      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-1.5">
          <span className="text-[0.9rem] font-semibold tracking-[-0.01em]">{title}</span>
          {chips.map((c) => (
            <Chip key={c}>{c}</Chip>
          ))}
        </span>
        {subtitle ? <span className="mt-0.5 block truncate text-[0.74rem] text-muted">{subtitle}</span> : null}
      </span>

      <span className="shrink-0 text-right">
        <span className="tabular block text-[0.82rem] font-semibold">{size}</span>
        {overLimit ? (
          <span className="block text-[0.62rem] uppercase tracking-[0.1em] text-danger">over limit</span>
        ) : estimated && size !== "—" ? (
          <span className="block text-[0.62rem] uppercase tracking-[0.12em] text-faint">est.</span>
        ) : null}
      </span>
    </button>
  );
}

function videoRow(v: VideoOption, selected: boolean, onSelect: () => void, overLimit: boolean) {
  const chips = [v.ext, v.vcodec, v.acodec].filter(Boolean) as string[];
  if (v.fps && v.fps >= 50) chips.push(`${v.fps}fps`);
  const subtitle = v.height > 0 ? `${v.width ? `${v.width}×${v.height} · ` : ""}${v.hasAudio ? "video + audio" : "video only"}` : "Original file quality";
  return (
    <OptionRow
      key={v.id}
      selected={selected}
      onSelect={onSelect}
      icon={<FileVideo className="h-4 w-4" />}
      title={v.label}
      subtitle={subtitle}
      chips={chips}
      size={formatBytes(v.sizeBytes)}
      estimated={v.sizeIsEstimate}
      overLimit={overLimit}
    />
  );
}

function audioRow(a: AudioOption, selected: boolean, onSelect: () => void, overLimit: boolean) {
  const chips = [a.acodec].filter(Boolean) as string[];
  if (a.abr) chips.push(`${a.abr} kbps`);
  return (
    <OptionRow
      key={a.id}
      selected={selected}
      onSelect={onSelect}
      icon={<Music2 className="h-4 w-4" />}
      title={`${a.ext.toUpperCase()} audio`}
      subtitle="Audio stream, original quality"
      chips={chips}
      size={formatBytes(a.sizeBytes)}
      estimated={a.sizeIsEstimate}
      overLimit={overLimit}
    />
  );
}

function convertRow(c: ConvertOption, selected: boolean, onSelect: () => void, overLimit: boolean) {
  const Icon = c.group === "audio" ? FileAudio : c.group === "animation" ? Sparkles : FileVideo;
  return (
    <OptionRow
      key={c.id}
      selected={selected}
      onSelect={onSelect}
      icon={<Icon className="h-4 w-4" />}
      title={c.label}
      subtitle={c.note}
      chips={[c.ext]}
      size={formatBytes(c.sizeBytes)}
      estimated={c.sizeIsEstimate}
      overLimit={overLimit}
    />
  );
}

function ctaLabel(option: FormatOption | null): string {
  if (!option) return "Choose a format";
  if (option.kind === "video") return `Download ${option.label} · ${option.ext.toUpperCase()}`;
  if (option.kind === "audio") return `Download ${option.ext.toUpperCase()} audio`;
  return `Convert to ${option.ext.toUpperCase()}`;
}

export function FormatPicker({ analysis, tab, onTab, optionId, onOption, attested, onAttested, onStart, starting }: Props) {
  const tabs: Array<{ key: TabKey; label: string; count: number; icon: React.ReactNode }> = [
    { key: "video", label: "Video", count: analysis.video.length, icon: <FileVideo className="h-3.5 w-3.5" /> },
    { key: "audio", label: "Audio", count: analysis.audio.length, icon: <Music2 className="h-3.5 w-3.5" /> },
    { key: "convert", label: "Convert", count: analysis.conversions.length, icon: <Repeat2 className="h-3.5 w-3.5" /> },
  ];

  const allOptions: FormatOption[] = [...analysis.video, ...analysis.audio, ...analysis.conversions];
  const selected = allOptions.find((o) => o.id === optionId) ?? null;
  const maxBytes = analysis.limits.maxFilesizeMb * 1024 * 1024;
  const overLimit = (sizeBytes: number | null) => sizeBytes !== null && sizeBytes > maxBytes;

  const list =
    tab === "video" ? analysis.video : tab === "audio" ? analysis.audio : analysis.conversions;

  return (
    <section className="glass pop-in flex flex-col rounded-[1.6rem] p-5 sm:p-6" aria-label="Format selection">
      {!analysis.downloadable ? (
        <div className="flex flex-1 flex-col items-start gap-3 rounded-2xl border border-line bg-surface/40 p-6">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[color-mix(in_srgb,var(--accent-2)_18%,transparent)] text-accent-2">
            <ShieldAlert className="h-5 w-5" />
          </span>
          <h3 className="text-lg font-semibold tracking-[-0.01em]">
            {analysis.blockedReason === "LIVE_UNSUPPORTED" ? "Live streams aren’t supported" : "This media is outside the limits"}
          </h3>
          <p className="max-w-md text-[0.88rem] leading-relaxed text-muted">
            {analysis.blockedReason === "LIVE_UNSUPPORTED"
              ? "MediaForge processes finished uploads and recordings. Live broadcasts and upcoming premieres can’t be captured — watch them on the official player instead."
              : `Jobs are capped at ${formatBytes(analysis.limits.maxFilesizeMb * 1024 * 1024, 0)} and ${formatDuration(analysis.limits.maxDurationSec)} per file so the shared workers stay fast for everyone.`}
          </p>
          <a href={analysis.policy.officialUrl} target="_blank" rel="noopener noreferrer nofollow" className="btn-ghost focus-ring mt-1">
            Open on {analysis.platform.label}
          </a>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-[1.05rem] font-semibold tracking-[-0.01em]">Choose a format</h3>
              <p className="mt-0.5 text-[0.8rem] text-muted">Sizes are read from the platform or estimated from bitrate.</p>
            </div>
            <div role="tablist" aria-label="Format categories" className="no-scrollbar flex shrink-0 overflow-x-auto rounded-2xl border border-line bg-surface/40 p-1">
              {tabs.map((t) => {
                const active = tab === t.key;
                const disabled = t.count === 0;
                return (
                  <button
                    key={t.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    disabled={disabled}
                    onClick={() => onTab(t.key)}
                    className={`focus-ring inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-[0.8rem] font-semibold transition ${
                      active ? "bg-ink text-bg shadow-sm" : disabled ? "cursor-not-allowed text-faint opacity-50" : "text-muted hover:text-ink"
                    }`}
                  >
                    {t.icon}
                    {t.label}
                    <span className={`font-mono text-[0.68rem] ${active ? "text-bg/70" : "text-faint"}`}>{t.count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div role="radiogroup" aria-label={`${tab} formats`} className="thin-scroll scroll-fade mt-4 max-h-[21.5rem] space-y-2 overflow-y-auto pr-1">
            {tab === "video" && analysis.video.map((v) => videoRow(v, v.id === optionId, () => onOption(v.id), overLimit(v.sizeBytes)))}
            {tab === "audio" && analysis.audio.map((a) => audioRow(a, a.id === optionId, () => onOption(a.id), overLimit(a.sizeBytes)))}
            {tab === "convert" && analysis.conversions.map((c) => convertRow(c, c.id === optionId, () => onOption(c.id), overLimit(c.sizeBytes)))}
            {list.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-line px-4 py-8 text-center text-[0.85rem] text-muted">
                {tab === "audio"
                  ? "This source has no separate audio streams. Use the Convert tab to extract audio as MP3 or WAV."
                  : "No formats in this category."}
              </p>
            ) : null}
          </div>

          <div className="mt-5 border-t border-line pt-4">
            <button
              type="button"
              role="checkbox"
              aria-checked={attested}
              onClick={() => onAttested(!attested)}
              className={`focus-ring flex w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition ${
                attested ? "border-teal/50 bg-teal/[0.06]" : "border-line bg-surface/35 hover:border-line-strong"
              }`}
            >
              <span
                className={`mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-md border transition ${
                  attested ? "border-teal bg-teal text-white" : "border-line-strong text-transparent"
                }`}
              >
                <Check className="h-3 w-3" strokeWidth={3} />
              </span>
              <span className="text-[0.8rem] leading-relaxed text-muted">
                <span className="font-medium text-ink">I’m authorised to download this. </span>
                {analysis.policy.attestationText}
              </span>
            </button>

            <button
              type="button"
              onClick={onStart}
              disabled={!attested || !selected || starting || overLimit(selected.sizeBytes)}
              className="btn-primary focus-ring mt-3 w-full py-3.5 text-[0.92rem]"
            >
              {starting ? (
                <>
                  <Loader2 className="h-4 w-4 spin" /> Starting job…
                </>
              ) : (
                <>
                  {ctaLabel(selected)}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            {selected && overLimit(selected.sizeBytes) ? (
              <p className="mt-2.5 text-[0.78rem] font-medium text-danger">
                That option is larger than the {analysis.limits.maxFilesizeMb} MB per-file limit. Pick a smaller format.
              </p>
            ) : null}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[0.72rem] text-faint">
              <span className="inline-flex items-center gap-1.5">
                <Clock3 className="h-3.5 w-3.5" />
                Files are deleted automatically after processing
              </span>
              <span className="tabular">
                Max {formatBytes(analysis.limits.maxFilesizeMb * 1024 * 1024, 0)} · {formatDuration(analysis.limits.maxDurationSec)}
              </span>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
