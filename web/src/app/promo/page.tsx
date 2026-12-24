import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { JsonLd } from "@/components/structured-data";
import { breadcrumbJsonLd, videoJsonLd } from "@/lib/seo";

const PATH = "/promo";
const VIDEO = "/promo/mediaforge-promo-9x16.mp4";
const POSTER = "/promo/poster.jpg";
const TITLE = "Promo video (9:16) for TikTok and Instagram Reels";
const DESCRIPTION =
  "The MediaForge promo film in vertical 1080×1920: paste a link, read the real streams, download. Free to reuse when posting about MediaForge on TikTok, Reels or Shorts.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: {
    type: "website",
    url: PATH,
    siteName: "MediaForge",
    locale: "en_US",
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "MediaForge promo video" }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["/opengraph-image"] },
};

const TIKTOK_CAPTION =
  "Paste a link. Pick a format. Done. Free video downloader for Instagram Reels, Facebook, YouTube and 14 more. No signup, no watermark. mediaforge.bond #tools #instagramreels #videodownloader";

const REELS_CAPTION =
  "Stop screenshotting screen recordings of Reels. Paste the link, pick the real 1920p stream, save MP4 or MP3. Free, no signup, no watermark — 17 platforms including Instagram, Facebook, YouTube and TikTok. Link in bio → mediaforge.bond";

const SHOT_LIST = [
  "0.0s — Hook: “Every link, refined into the file you need.” A link types itself into the studio bar.",
  "2.7s — Analyze: the real stream table for a 73-second Reel, 1920p down to audio-only.",
  "5.9s — Progress: yt-dlp fetches, FFmpeg converts to MP3, done.",
  "8.9s — Seventeen platforms, one studio.",
  "11.7s — One link in, MP4 or MP3 out.",
  "13.9s — Call to action: mediaforge.bond.",
];

export default function PromoPage() {
  return (
    <>
      <div className="ambient" aria-hidden="true">
        <div className="orb orb-a" />
        <div className="orb orb-b" />
        <div className="orb orb-c" />
      </div>
      <div className="grain" aria-hidden="true" />

      <JsonLd data={videoJsonLd()} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Promo video", path: PATH },
        ])}
      />

      <Navbar
        links={[
          { href: "/#studio", label: "Studio" },
          { href: "/#platforms", label: "Platforms" },
          { href: "/#faq", label: "FAQ" },
        ]}
      />

      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-5 py-14 sm:px-8 sm:py-20">
        <p className="text-[0.84rem] font-semibold text-accent">Promo film · 9:16</p>
        <h1 className="mt-2 max-w-3xl text-balance font-serif text-[2.6rem] font-normal leading-[1] tracking-[-0.02em] sm:text-[3.6rem]">
          Sixteen seconds, nine by sixteen.
        </h1>
        <p className="mt-5 max-w-xl text-[0.98rem] leading-relaxed text-muted">
          The MediaForge promo built for TikTok, Instagram Reels and YouTube Shorts. Mute is fine — add a trending sound in the app. The
          file is yours to post when you talk about MediaForge.
        </p>

        <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)] lg:gap-16">
          <div>
            <div className="overflow-hidden rounded-[1.6rem] border border-line bg-card">
              <video
                className="block aspect-[9/16] w-full"
                src={VIDEO}
                poster={POSTER}
                controls
                muted
                loop
                playsInline
                preload="metadata"
                width={1080}
                height={1920}
                aria-label="MediaForge promo video, vertical 9:16"
              />
            </div>
            <a
              href={VIDEO}
              download="mediaforge-promo-9x16.mp4"
              className="focus-ring mt-4 inline-flex items-center justify-center rounded-full bg-ink px-5 py-3 text-[0.86rem] font-semibold text-bg transition hover:opacity-90"
            >
              Download MP4 (1080×1920)
            </a>
            <p className="mt-3 text-[0.78rem] leading-relaxed text-faint">
              16.2 s · 30 fps · H.264 · yuv420p · no audio track · poster:{" "}
              <a href={POSTER} className="underline decoration-line-strong underline-offset-2 hover:text-ink">
                poster.jpg
              </a>
            </p>
          </div>

          <div className="flex flex-col gap-10">
            <section>
              <h2 className="text-[1.05rem] font-semibold tracking-[-0.01em]">Captions, ready to paste</h2>
              <p className="mt-1 text-[0.86rem] text-muted">Swap “link in bio” for the link sticker where the platform allows it.</p>

              <div className="mt-4 rounded-2xl border border-line bg-card p-5">
                <p className="text-[0.76rem] font-semibold text-accent">TikTok</p>
                <p className="mt-2 text-[0.92rem] leading-relaxed text-ink">{TIKTOK_CAPTION}</p>
              </div>
              <div className="mt-3 rounded-2xl border border-line bg-card p-5">
                <p className="text-[0.76rem] font-semibold text-accent">Instagram Reels</p>
                <p className="mt-2 text-[0.92rem] leading-relaxed text-ink">{REELS_CAPTION}</p>
              </div>
            </section>

            <section>
              <h2 className="text-[1.05rem] font-semibold tracking-[-0.01em]">Posting checklist</h2>
              <ul className="mt-3 flex flex-col gap-2 text-[0.9rem] leading-relaxed text-muted">
                <li>Upload the MP4 as-is; the safe area already leaves room for the caption and action buttons.</li>
                <li>Add a trending sound in TikTok or Reels — the file ships silent on purpose, so nothing is licensed on your behalf.</li>
                <li>Put “mediaforge.bond” in the caption text as well as the bio link: vertical UI covers on-screen text at the bottom.</li>
                <li>Mention the limits honestly: public content only, 2.5 GB and 60 minutes per job on the hosted site.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-[1.05rem] font-semibold tracking-[-0.01em]">What happens on screen</h2>
              <ol className="mt-3 flex flex-col gap-2 text-[0.86rem] leading-relaxed text-muted">
                {SHOT_LIST.map((line) => (
                  <li key={line} className="border-b border-line pb-2 last:border-b-0 last:pb-0">
                    {line}
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
