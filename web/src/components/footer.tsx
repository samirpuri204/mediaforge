import Link from "next/link";
import { Logo } from "./logo";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-line">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 py-10 sm:px-8 md:flex-row md:items-start md:justify-between">
        <div className="max-w-sm">
          <div className="flex items-center gap-2.5">
            <Logo className="h-7 w-7" />
            <span className="text-[0.98rem] font-semibold tracking-[-0.02em]">MediaForge</span>
          </div>
          <p className="mt-3 text-[0.8rem] leading-relaxed text-muted">
            A media-processing studio built on yt-dlp and FFmpeg. Download Instagram Reels, Facebook videos, YouTube and more — only content
            you own or are authorised to use.
          </p>
        </div>

        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-10 gap-y-2 text-[0.8rem] text-muted sm:grid-cols-3">
          <div className="flex flex-col gap-2">
            <span className="text-[0.78rem] font-semibold text-ink">Studio</span>
            <Link href="/#studio" className="transition hover:text-ink">
              Analyze a link
            </Link>
            <Link href="/#platforms" className="transition hover:text-ink">
              Supported platforms
            </Link>
            <Link href="/#how" className="transition hover:text-ink">
              How it works
            </Link>
            <Link href="/#faq" className="transition hover:text-ink">
              FAQ
            </Link>
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-[0.78rem] font-semibold text-ink">Downloaders</span>
            <Link href="/instagram-reels-downloader" className="transition hover:text-ink">
              Instagram Reels downloader
            </Link>
            <Link href="/facebook-video-downloader" className="transition hover:text-ink">
              Facebook video downloader
            </Link>
            <Link href="/youtube-video-downloader" className="transition hover:text-ink">
              YouTube video downloader
            </Link>
            <Link href="/tiktok-video-downloader" className="transition hover:text-ink">
              TikTok video downloader
            </Link>
            <Link href="/soundcloud-mp3-downloader" className="transition hover:text-ink">
              SoundCloud MP3 downloader
            </Link>
            <Link href="/#platforms" className="font-medium text-accent transition hover:text-ink">
              All 17 platforms
            </Link>
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-[0.78rem] font-semibold text-ink">Project</span>
            <a href="https://github.com/samirpuri204/mediaforge" target="_blank" rel="noopener noreferrer" className="transition hover:text-ink">
              GitHub
            </a>
            <Link href="/promo" className="transition hover:text-ink">
              Promo video (9:16)
            </Link>
            <a href="/llms.txt" className="transition hover:text-ink">
              llms.txt for AI assistants
            </a>
            <a
              href="https://fazier.com/launches/www.mediaforge.bond"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex"
              aria-label="MediaForge on Fazier"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://fazier.com/api/v1//public/badges/launch_badges.svg?badge_type=launched&theme=light"
                width={120}
                alt="Fazier badge"
              />
            </a>
          </div>
        </nav>

        <p className="max-w-xs text-[0.74rem] leading-relaxed text-faint">
          MediaForge does not bypass DRM, paywalls, authentication or other access controls. Respect platform terms, copyright
          and applicable law.
        </p>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-5 py-4 text-[0.72rem] text-faint sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <span>
            © {new Date().getFullYear()} MediaForge Studio · Built by{" "}
            <a
              href="https://samirpuri.com.np/"
              className="font-medium text-ink underline decoration-line-strong underline-offset-2 transition hover:text-accent"
            >
              Samir Puri
            </a>
          </span>
          <span>Powered by yt-dlp, FFmpeg and Next.js</span>
        </div>
      </div>
    </footer>
  );
}
