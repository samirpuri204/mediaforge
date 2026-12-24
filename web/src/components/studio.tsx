"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { AlertOctagon, RotateCcw } from "lucide-react";
import type { Analysis, ApiErrorShape, Job } from "@/lib/types";
import { validateMediaUrl } from "@/lib/validate";
import { formatBytes } from "@/lib/format";
import { UrlBar, type SampleLink } from "./url-bar";
import { MediaCard } from "./media-card";
import { FormatPicker, type TabKey } from "./format-picker";
import { JobPanel } from "./job-panel";
import { JobTray } from "./job-tray";
import { Toaster, type Toast, type ToastKind } from "./toaster";
import { PLATFORM_CATALOG } from "@/lib/platforms";

const STORAGE_KEY = "mediaforge.jobs.v1";

const SAMPLES: SampleLink[] = [
  {
    label: "Big Buck Bunny (CC-BY, Blender)",
    url: "https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4",
    color: "#8A8F98",
  },
  {
    label: "Big Buck Bunny 4K (CC-BY, YouTube)",
    url: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
    color: "#FF3B30",
  },
  {
    label: "Instagram Reel (1920p)",
    url: "https://www.instagram.com/reel/De6vqoioym6/",
    color: "#E1306C",
  },
];

export interface HeroCopy {
  badge: string;
  title: ReactNode;
  subtitle: string;
}

const DEFAULT_HERO: HeroCopy = {
  badge: "A self-serve media studio running on yt-dlp and FFmpeg",
  title: <>Every link, refined into the file you need.</>,
  subtitle:
    "Paste a link from a supported platform. MediaForge reads every available format, converts with FFmpeg and hands you a clean download — no accounts, no pop-ups, no drama.",
};

interface StudioProps {
  hero?: HeroCopy;
  samples?: SampleLink[];
}

function firstOptionId(analysis: Analysis, tab: TabKey): string | null {
  const list = tab === "video" ? analysis.video : tab === "audio" ? analysis.audio : analysis.conversions;
  const maxBytes = analysis.limits.maxFilesizeMb * 1024 * 1024;
  const withinLimit = list.find((option) => option.sizeBytes === null || option.sizeBytes <= maxBytes);
  return (withinLimit ?? list[0])?.id ?? null;
}

function initialTab(analysis: Analysis): TabKey {
  if (analysis.video.length) return "video";
  if (analysis.audio.length) return "audio";
  return "convert";
}

function loadStoredIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string").slice(0, 8) : [];
  } catch {
    return [];
  }
}

function persistJobs(jobs: Job[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(jobs.slice(0, 8).map((j) => j.id)));
  } catch {
    /* storage unavailable — the session still works */
  }
}

function triggerBrowserDownload(job: Job) {
  if (!job.result) return;
  const link = document.createElement("a");
  link.href = job.result.downloadUrl;
  link.download = job.result.filename;
  link.rel = "noopener";
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  window.setTimeout(() => link.remove(), 1500);
}

export function Studio({ hero = DEFAULT_HERO, samples = SAMPLES }: StudioProps) {
  const [url, setUrl] = useState("");
  const [inputError, setInputError] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [analyzeError, setAnalyzeError] = useState<{ code: string; message: string; hint?: string } | null>(null);
  const [tab, setTab] = useState<TabKey>("video");
  const [optionId, setOptionId] = useState<string | null>(null);
  const [attested, setAttested] = useState(false);
  const [starting, setStarting] = useState(false);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [now, setNow] = useState(() => Date.now());

  const jobsRef = useRef<Job[]>([]);
  const handledRef = useRef<Set<string>>(new Set());
  const studioRef = useRef<HTMLElement>(null);
  const toastTimers = useRef<Map<string, number>>(new Map());

  useEffect(() => {
    jobsRef.current = jobs;
  }, [jobs]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    const timer = toastTimers.current.get(id);
    if (timer) {
      window.clearTimeout(timer);
      toastTimers.current.delete(id);
    }
  }, []);

  const pushToast = useCallback(
    (kind: ToastKind, title: string, message?: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, kind, title, message }]);
      const timer = window.setTimeout(() => dismissToast(id), 6500);
      toastTimers.current.set(id, timer);
    },
    [dismissToast],
  );

  useEffect(() => {
    const timers = toastTimers.current;
    return () => {
      for (const timer of timers.values()) window.clearTimeout(timer);
    };
  }, []);

  // Restore recent jobs from this browser so a refresh never loses a running download.
  useEffect(() => {
    const ids = loadStoredIds();
    if (ids.length === 0) return;
    let cancelled = false;
    void (async () => {
      const restored: Job[] = [];
      for (const id of ids) {
        try {
          const res = await fetch(`/api/jobs/${id}`, { cache: "no-store" });
          if (res.ok) {
            const job = (await res.json()) as Job;
            restored.push(job);
            handledRef.current.add(job.id);
          }
        } catch {
          /* offline — try again on next visit */
        }
      }
      if (cancelled || restored.length === 0) return;
      setJobs((prev) => {
        const map = new Map<string, Job>();
        for (const job of restored) map.set(job.id, job);
        for (const job of prev) map.set(job.id, job);
        return [...map.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      });
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Poll every unfinished job once per second.
  useEffect(() => {
    const tick = async () => {
      const pending = jobsRef.current.filter((j) => j.status === "queued" || j.status === "running" || j.status === "converting");
      if (pending.length === 0) return;

      const results = await Promise.all(
        pending.map(async (job) => {
          try {
            const res = await fetch(`/api/jobs/${job.id}`, { cache: "no-store" });
            if (!res.ok) return null;
            return (await res.json()) as Job;
          } catch {
            return null;
          }
        }),
      );
      const fresh = results.filter((j): j is Job => j !== null);
      if (fresh.length === 0) return;

      setJobs((prev) => prev.map((job) => fresh.find((f) => f.id === job.id) ?? job));

      for (const job of fresh) {
        if (handledRef.current.has(job.id)) continue;
        if (job.status === "completed") {
          handledRef.current.add(job.id);
          pushToast("success", "Your file is ready", job.result ? `${formatBytes(job.result.sizeBytes)} ${job.result.ext.toUpperCase()} · saved automatically` : undefined);
          triggerBrowserDownload(job);
        } else if (job.status === "failed") {
          handledRef.current.add(job.id);
          pushToast("error", "That job couldn’t finish", job.error?.message);
        } else if (job.status === "canceled") {
          handledRef.current.add(job.id);
        }
      }
    };

    const interval = window.setInterval(() => void tick(), 1000);
    return () => window.clearInterval(interval);
  }, [pushToast]);

  // Keep the "link valid for…" countdown fresh.
  useEffect(() => {
    if (jobs.length === 0) return;
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, [jobs.length]);

  const runAnalysis = useCallback(
    async (rawUrl: string) => {
      const validation = validateMediaUrl(rawUrl);
      if (!validation.ok) {
        setInputError(validation.message);
        setAnalyzeError(null);
        return;
      }
      setInputError(null);
      setAnalyzeError(null);
      setAnalyzing(true);
      try {
        const res = await fetch("/api/analyze", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ url: validation.url }),
        });
        const payload = (await res.json()) as unknown;
        if (!res.ok) {
          const err = (payload as ApiErrorShape).error ?? { code: "ENGINE_ERROR", message: "The link could not be read." };
          setAnalyzeError(err);
          pushToast("error", "Couldn’t read that link", err.message);
          return;
        }
        const data = payload as Analysis;
        setAnalysis(data);
        setAttested(false);
        setActiveJobId(null);
        const nextTab = initialTab(data);
        setTab(nextTab);
        setOptionId(firstOptionId(data, nextTab));
        window.setTimeout(() => studioRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
      } catch {
        setAnalyzeError({ code: "NETWORK", message: "We couldn’t reach the server. Check your connection and try again." });
        pushToast("error", "Network problem", "The analysis request didn’t reach the server.");
      } finally {
        setAnalyzing(false);
      }
    },
    [pushToast],
  );

  const handleSubmit = useCallback(() => {
    void runAnalysis(url);
  }, [runAnalysis, url]);

  const handleSample = useCallback(
    (sampleUrl: string) => {
      setUrl(sampleUrl);
      void runAnalysis(sampleUrl);
    },
    [runAnalysis],
  );

  const handleTab = useCallback(
    (next: TabKey) => {
      if (!analysis) return;
      setTab(next);
      setOptionId(firstOptionId(analysis, next));
    },
    [analysis],
  );

  const startJob = useCallback(async () => {
    if (!analysis || !optionId || !attested || starting) return;
    setStarting(true);
    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          analysisId: analysis.analysisId,
          optionId,
          attestation: { accepted: true, version: analysis.policy.attestationVersion },
        }),
      });
      const payload = (await res.json()) as unknown;
      if (!res.ok) {
        const err = (payload as ApiErrorShape).error ?? { message: "The job could not be created." };
        pushToast("error", "Couldn’t start the job", err.message);
        return;
      }
      const data = payload as Job;
      handledRef.current.delete(data.id);
      const next = [data, ...jobsRef.current.filter((j) => j.id !== data.id)].slice(0, 8);
      setJobs(next);
      persistJobs(next);
      setActiveJobId(data.id);
      pushToast("info", "Job started", `${data.label} · ${data.ext.toUpperCase()}`);
    } catch {
      pushToast("error", "Network problem", "The job request didn’t reach the server.");
    } finally {
      setStarting(false);
    }
  }, [analysis, attested, optionId, pushToast, starting]);

  const cancelJob = useCallback(
    async (job: Job) => {
      try {
        const res = await fetch(`/api/jobs/${job.id}`, { method: "DELETE" });
        const payload = (await res.json()) as unknown;
        if (!res.ok) {
          const err = (payload as ApiErrorShape).error ?? { message: "The job could not be updated." };
          pushToast("error", "Couldn’t update the job", err.message);
          return;
        }
        const data = payload as Job;
        handledRef.current.add(job.id);
        setJobs((prev) => prev.map((j) => (j.id === data.id ? data : j)));
        if (job.status === "completed") {
          pushToast("info", "File deleted", "The temporary file was removed from the worker.");
        } else {
          pushToast("info", "Job canceled", job.title);
        }
      } catch {
        pushToast("error", "Network problem", "The cancel request didn’t reach the server.");
      }
    },
    [pushToast],
  );

  const dismissJob = useCallback((job: Job) => {
    setJobs((prev) => {
      const next = prev.filter((j) => j.id !== job.id);
      persistJobs(next);
      return next;
    });
    setActiveJobId((current) => (current === job.id ? null : current));
  }, []);

  const resetToFormats = useCallback(() => setActiveJobId(null), []);

  const startOver = useCallback(() => {
    setAnalysis(null);
    setActiveJobId(null);
    setAnalyzeError(null);
    setAttested(false);
    setOptionId(null);
    setUrl("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const activeJob = useMemo(() => jobs.find((j) => j.id === activeJobId) ?? null, [jobs, activeJobId]);

  return (
    <div id="top">
      {/* Hero */}
      <section className="relative px-5 pb-12 pt-14 sm:px-8 sm:pt-20">
        <div className="mx-auto max-w-4xl text-center">
          <span className="reveal inline-flex items-center gap-2 rounded-full border border-line bg-surface/55 px-3.5 py-1.5 text-[0.74rem] font-medium text-muted backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            {hero.badge}
          </span>

          <h1
            className="reveal mx-auto mt-6 max-w-4xl text-balance font-serif text-[3rem] font-normal leading-[0.98] tracking-[-0.02em] sm:text-[4.9rem]"
            style={{ animationDelay: "70ms" }}
          >
            {hero.title}
          </h1>

          <p
            className="reveal mx-auto mt-6 max-w-xl text-pretty text-[1rem] leading-relaxed text-muted sm:text-[1.08rem]"
            style={{ animationDelay: "140ms" }}
          >
            {hero.subtitle}
          </p>

          <div className="reveal mx-auto mt-9 max-w-2xl" style={{ animationDelay: "200ms" }}>
            <UrlBar
              url={url}
              onUrlChange={(value) => {
                setUrl(value);
                if (inputError) setInputError(null);
              }}
              onSubmit={handleSubmit}
              analyzing={analyzing}
              error={inputError}
              samples={samples}
              onSample={handleSample}
            />
          </div>

          <div className="reveal mx-auto mt-9 flex max-w-3xl flex-wrap items-center justify-center gap-x-4 gap-y-2" style={{ animationDelay: "260ms" }}>
            <span className="text-[0.8rem] font-medium text-faint">Works with</span>
            {PLATFORM_CATALOG.map((platform) =>
              platform.href ? (
                <Link
                  key={platform.id}
                  href={platform.href}
                  className="focus-ring inline-flex items-center gap-1.5 rounded-full px-1.5 py-0.5 text-[0.78rem] font-medium text-ink transition hover:text-accent"
                >
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: platform.color }} aria-hidden="true" />
                  {platform.name}
                </Link>
              ) : (
                <span key={platform.id} className="inline-flex items-center gap-1.5 text-[0.78rem] font-medium text-muted/80">
                  <span className="h-1.5 w-1.5 rounded-full opacity-70" style={{ background: platform.color }} aria-hidden="true" />
                  {platform.name}
                </span>
              ),
            )}
          </div>
        </div>
      </section>

      {/* Workspace */}
      <section id="studio" ref={studioRef} className={`relative mx-auto w-full max-w-6xl scroll-mt-24 px-5 sm:px-8 ${analysis || analyzeError ? "pb-6" : "pb-0"}`}>
        {analyzeError ? (
          <div className="glass pop-in mx-auto mb-5 flex max-w-2xl flex-col items-center gap-3 rounded-[1.6rem] p-6 text-center">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-danger/10 text-danger">
              <AlertOctagon className="h-5 w-5" />
            </span>
            <p className="text-[1rem] font-semibold">{analyzeError.message}</p>
            {analyzeError.hint ? <p className="max-w-md text-[0.85rem] leading-relaxed text-muted">{analyzeError.hint}</p> : null}
            <div className="mt-1 flex items-center gap-3">
              <span className="rounded-md border border-line px-1.5 py-0.5 font-mono text-[0.64rem] uppercase tracking-wider text-faint">{analyzeError.code}</span>
              <button
                type="button"
                onClick={() => void runAnalysis(url)}
                disabled={analyzing}
                className="btn-ghost focus-ring"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Try again
              </button>
            </div>
          </div>
        ) : null}

        {analysis ? (
          <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <MediaCard key={analysis.analysisId} analysis={analysis} />
            {activeJob ? (
              <JobPanel job={activeJob} now={now} onCancel={(job) => void cancelJob(job)} onReset={resetToFormats} onDismiss={dismissJob} />
            ) : (
              <FormatPicker
                analysis={analysis}
                tab={tab}
                onTab={handleTab}
                optionId={optionId}
                onOption={setOptionId}
                attested={attested}
                onAttested={setAttested}
                onStart={() => void startJob()}
                starting={starting}
              />
            )}
          </div>
        ) : null}

        {analysis ? (
          <div className="mt-4 flex justify-center sm:justify-end">
            <button type="button" onClick={startOver} className="btn-ghost focus-ring">
              <RotateCcw className="h-3.5 w-3.5" />
              Start over with a new link
            </button>
          </div>
        ) : null}
      </section>

      <JobTray jobs={jobs} activeJobId={activeJobId} onOpen={(job) => setActiveJobId(job.id)} />

      <Toaster toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
