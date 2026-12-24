"use client";

import { useEffect, useState } from "react";
import { Logo, Wordmark } from "./logo";
import { ThemeToggle } from "./theme-toggle";

interface HealthState {
  online: boolean;
  busy?: boolean;
}

export interface NavLink {
  href: string;
  label: string;
}

const DEFAULT_LINKS: NavLink[] = [
  { href: "/#studio", label: "Studio" },
  { href: "/#platforms", label: "Platforms" },
  { href: "/#how", label: "How it works" },
  { href: "/#faq", label: "FAQ" },
];

export function Navbar({ links = DEFAULT_LINKS }: { links?: NavLink[] }) {
  const [health, setHealth] = useState<HealthState | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch("/api/health", { cache: "no-store" });
        const data = (await res.json()) as HealthState;
        if (!cancelled) setHealth({ online: Boolean(data.online), busy: Boolean(data.busy) });
      } catch {
        if (!cancelled) setHealth({ online: false });
      }
    };
    void load();
    const timer = setInterval(load, 45_000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  const label = health === null ? "Checking engine" : health.online ? (health.busy ? "Engine busy" : "Engine online") : "Engine offline";
  const tone = health === null ? "var(--faint)" : health.online ? "var(--teal)" : "var(--accent-2)";

  return (
    <header className="sticky top-0 z-50 border-b border-line/80 bg-bg/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <a href="#top" className="focus-ring flex items-center gap-2.5 rounded-xl" aria-label="MediaForge home">
          <Logo />
          <Wordmark />
        </a>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {links.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="focus-ring rounded-full px-3.5 py-1.5 text-[0.85rem] font-medium text-muted transition hover:bg-surface/60 hover:text-ink"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <span
            className="hidden items-center gap-2 rounded-full border border-line bg-surface/50 px-3 py-1.5 text-[0.72rem] font-medium text-muted sm:inline-flex"
            title="Live status of the processing engine"
          >
            <span className="relative flex h-2 w-2">
              <span className="pulse-dot absolute inline-flex h-2 w-2 rounded-full" style={{ color: tone, background: tone }} />
              <span className="relative inline-flex h-2 w-2 rounded-full" style={{ background: tone }} />
            </span>
            {label}
          </span>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
