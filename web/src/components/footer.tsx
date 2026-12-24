import { Logo } from "./logo";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-line">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 py-10 sm:px-8 md:flex-row md:items-start md:justify-between">
        <div className="max-w-sm">
          <div className="flex items-center gap-2.5">
            <Logo className="h-7 w-7" />
            <span className="text-[0.98rem] font-semibold tracking-[-0.02em]">MediaForge</span>
          </div>
          <p className="mt-3 text-[0.8rem] leading-relaxed text-muted">
            A media-processing studio built on yt-dlp and FFmpeg. Only download content you own or are authorised to use.
          </p>
        </div>

        <div className="flex flex-col gap-2 text-[0.8rem] text-muted">
          <a href="#studio" className="transition hover:text-ink">
            Studio
          </a>
          <a href="#how" className="transition hover:text-ink">
            How it works
          </a>
          <a href="#faq" className="transition hover:text-ink">
            FAQ
          </a>
          <a href="https://github.com/samirpuri204/mediaforge" target="_blank" rel="noopener noreferrer" className="transition hover:text-ink">
            GitHub
          </a>
        </div>

        <p className="max-w-xs text-[0.74rem] leading-relaxed text-faint">
          MediaForge does not bypass DRM, paywalls, authentication or other access controls. Respect platform terms, copyright
          and applicable law.
        </p>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-5 py-4 text-[0.72rem] text-faint sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <span>© {new Date().getFullYear()} MediaForge Studio</span>
          <span className="font-mono uppercase tracking-[0.14em]">yt-dlp · FFmpeg · Next.js</span>
        </div>
      </div>
    </footer>
  );
}
