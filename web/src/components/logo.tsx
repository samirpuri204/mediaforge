export function Logo({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <span className={`relative inline-grid place-items-center overflow-hidden rounded-[0.7rem] ${className}`}>
      <svg viewBox="0 0 40 40" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id="mf-logo-grad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FF7A45" />
            <stop offset="0.55" stopColor="#F2542D" />
            <stop offset="1" stopColor="#F5A524" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="11" fill="url(#mf-logo-grad)" />
        <path d="M8 12.5h11.5" stroke="#1B0C05" strokeOpacity="0.55" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M8 19.5h7" stroke="#1B0C05" strokeOpacity="0.4" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M21.5 16.2v11.6c0 1.2 1.3 1.9 2.3 1.3l9.3-5.8c1-.6 1-2 0-2.6l-9.3-5.8c-1-.6-2.3.1-2.3 1.3Z" fill="#1B0C05" fillOpacity="0.9" />
      </svg>
    </span>
  );
}

export function Wordmark() {
  return (
    <span className="flex items-baseline gap-1.5">
      <span className="text-[1.05rem] font-semibold tracking-[-0.02em]">MediaForge</span>
      <span className="hidden rounded-full border border-line px-1.5 py-px font-mono text-[0.58rem] uppercase tracking-[0.14em] text-muted sm:inline">
        studio
      </span>
    </span>
  );
}
