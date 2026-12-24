import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { JsonLd } from "@/components/structured-data";
import { breadcrumbJsonLd, energeticVideoJsonLd, narratedVideoJsonLd, nepaliVideoJsonLd, videoJsonLd } from "@/lib/seo";

const PATH = "/promo";
const TITLE = "Promo videos (9:16) for TikTok and Instagram Reels";
const DESCRIPTION =
  "Four vertical promo cuts for MediaForge: a Nepali energetic walkthrough presenting MediaForge as a video downloader for any social platform, a 16-second cut with a Nepali voiceover, a 59-second English walkthrough and a Nepali walkthrough. Free to reuse when posting about MediaForge on TikTok, Reels or Shorts.";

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
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "MediaForge promo videos" }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["/opengraph-image"] },
};

const TIKTOK_CAPTION =
  "Paste a link. Pick a format. Done. Free video downloader for Instagram Reels, Facebook, YouTube and 14 more. No signup, no watermark. mediaforge.bond #tools #instagramreels #videodownloader";

const REELS_CAPTION =
  "Stop screen-recording Reels. Paste the link, pick the real 1920p stream, save MP4 or MP3. Free, no signup, no watermark — 17 platforms including Instagram, Facebook, YouTube and TikTok. Link in bio → mediaforge.bond";

const CHECKS = [
  "Upload the MP4 as-is; the safe area already leaves room for the caption and action buttons.",
  "The 16-second cut and the 59-second walkthrough carry their own voiceover; the silent master of the 16-second cut is for adding a trending sound in-app.",
  "Put “mediaforge.bond” in the caption text as well as the bio link: vertical UI covers on-screen text at the bottom.",
  "Mention the limits honestly: public content only, 2.5 GB and 60 minutes per job on the hosted site.",
];

const CUTS = [
  {
    key: "energetic",
    label: "Energetic Nepali cut",
    title: "70 seconds, कुनै पनि social media बाट video download",
    video: "/promo/mediaforge-promo-ne-energetic-9x16.mp4",
    poster: "/promo/mediaforge-promo-ne-energetic-poster.jpg",
    download: "mediaforge-promo-ne-energetic-9x16.mp4",
    specs: "69.9 s · 1080×1920 · 30 fps · H.264 + AAC (Nepali voiceover) · English captions",
    note: "Recorded on the live site and voiced in Nepali with a bright, natural female voice (Microsoft Edge neural voice “Hemkala”, ne-NP). English words such as video download, link, MP4 and social media are pronounced in English. Slides are Nepali; captions stay English. Ends with “बनाउने: Samir Puri · samirpuri.com.np”.",
    beats: [
      "0.6s — Title card: MediaForge — “कुनै पनि social media बाट video download”.",
      "8.7s — Homepage: “Facebook, Instagram Reels, YouTube, TikTok — जुनसुकै platform को link”.",
      "23.7s — Clicks the “Instagram Reel (1920p)” sample; the live analyze returns 1920p / 1280p / 960p / 640p plus audio.",
      "35.8s — Supported platforms: seventeen platforms, one place.",
      "43.4s — YouTube guide page: a guide for every platform.",
      "55.0s — Maker card: बनाउने: Samir Puri · samirpuri.com.np.",
      "60.4s — End card: mediaforge.bond — link paste, format छान, download.",
    ],
  },
  {
    key: "nepali16",
    label: "Nepali voiceover cut",
    title: "16 seconds, Kaanchi voice",
    video: "/promo/mediaforge-promo-9x16-ne.mp4",
    poster: "/promo/poster.jpg",
    download: "mediaforge-promo-9x16-ne.mp4",
    silent: "/promo/mediaforge-promo-9x16.mp4",
    specs: "16.2 s · 30 fps · H.264 + AAC (Nepali voiceover) · all on-screen text in English",
    note: "Motion-graphics cut with a Nepali voiceover by ElevenLabs voice “Kaanchi — Expressive, Real & Emotional” (eleven_v4). Nothing inside the video is translated — the voice is Nepali, the text stays English.",
    beats: [
      "0.0s — “Every link, refined into the file you need.” A link types itself into the studio bar.",
      "2.7s — Analyze: the real stream table for a 73-second Reel, 1920p down to audio-only.",
      "5.9s — yt-dlp fetches, FFmpeg converts to MP3, done.",
      "8.9s — Seventeen platforms, one studio.",
      "11.7s — One link in, MP4 or MP3 out.",
      "13.9s — Call to action: mediaforge.bond, with “Built by Samir Puri · samirpuri.com.np”.",
    ],
  },
  {
    key: "narrated",
    label: "Narrated cut",
    title: "59 seconds, real site recording",
    video: "/promo/mediaforge-promo-voila-9x16.mp4",
    poster: "/promo/mediaforge-promo-voila-poster.jpg",
    download: "mediaforge-promo-voila-9x16.mp4",
    specs: "59.4 s · 1080×1920 · 30 fps · H.264 + AAC voiceover · burned-in captions",
    note: "Recorded on the live site with voila (mobile viewport), narrated with the ElevenLabs CLI, captions paced to the voice.",
    beats: [
      "0.0s — Title card: MediaForge — “Paste a link. Pick a format. Done.”",
      "5.8s — Homepage hero and studio bar, then the supported-platforms list.",
      "19.6s — Clicks the “Instagram Reel (1920p)” sample: the live analyze returns 1920p / 1280p / 960p / 640p plus audio.",
      "30.8s — Supported platforms: seventeen sites, one studio.",
      "39.2s — YouTube guide page: steps, limits and answers.",
      "49.4s — End card: mediaforge.bond — “Free. No signup. No watermark.”",
    ],
  },
  {
    key: "nepali",
    label: "Nepali narrated cut",
    title: "73 seconds, नेपाली voiceover",
    video: "/promo/mediaforge-promo-voila-ne-9x16.mp4",
    poster: "/promo/mediaforge-promo-voila-ne-poster.jpg",
    download: "mediaforge-promo-voila-ne-9x16.mp4",
    specs: "72.7 s · 1080×1920 · 30 fps · H.264 + AAC (Nepali voiceover) · English captions",
    note: "Same live-site recording, narrated in Nepali with the ElevenLabs voice “Abi — Deep, Steady, Nepali Storyteller” (eleven_v4). Slides are Nepali; the burned-in captions stay English. End card credits “बनाउने: Samir Puri · samirpuri.com.np”.",
    beats: [
      "0.6s — Title card: मिडियाफोर्ज — “लिंक पेस्ट। फर्म्याट छान। सकियो।”",
      "8.3s — Homepage hero and studio bar, then the supported-platforms list.",
      "23.7s — Clicks the “Instagram Reel (1920p)” sample: the live analyze returns 1920p / 1280p / 960p / 640p plus audio.",
      "35.6s — Supported platforms: seventeen sites, one studio.",
      "45.9s — YouTube guide page: steps, limits and answers.",
      "60.0s — End card: mediaforge.bond — “बनाउने: Samir Puri · samirpuri.com.np”.",
    ],
  },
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
      <JsonLd data={narratedVideoJsonLd()} />
      <JsonLd data={nepaliVideoJsonLd()} />
      <JsonLd data={energeticVideoJsonLd()} />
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
        <p className="text-[0.84rem] font-semibold text-accent">Promo films · 9:16</p>
        <h1 className="mt-2 max-w-3xl text-balance font-serif text-[2.6rem] font-normal leading-[1] tracking-[-0.02em] sm:text-[3.6rem]">
          Four cuts, all nine by sixteen.
        </h1>
        <p className="mt-5 max-w-2xl text-[0.98rem] leading-relaxed text-muted">
          A Nepali walkthrough presenting MediaForge as a video downloader for any social platform, a 16-second
          motion-graphics cut with a Nepali voiceover, and two more recorded walkthroughs from the live site. Built for
          TikTok, Instagram Reels and YouTube Shorts, free to post when you talk about MediaForge.
        </p>

        <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {CUTS.map((cut) => (
            <div key={cut.key}>
              <p className="text-[0.76rem] font-semibold text-accent">{cut.label}</p>
              <h2 className="mt-1 text-[1.3rem] font-normal tracking-[-0.01em]">{cut.title}</h2>
              <div className="mt-4 overflow-hidden rounded-[1.6rem] border border-line bg-card">
                <video
                  className="block aspect-[9/16] w-full"
                  src={cut.video}
                  poster={cut.poster}
                  controls
                  muted={cut.key === "silent"}
                  loop
                  playsInline
                  preload="metadata"
                  width={1080}
                  height={1920}
                  aria-label={`${cut.label} — ${cut.title}`}
                />
              </div>
              <a
                href={cut.video}
                download={cut.download}
                className="focus-ring mt-4 inline-flex items-center justify-center rounded-full bg-ink px-5 py-3 text-[0.86rem] font-semibold text-bg transition hover:opacity-90"
              >
                Download MP4 (1080×1920)
              </a>
              {"silent" in cut && cut.silent ? (
                <a
                  href={cut.silent}
                  download={cut.silent.split("/").pop()}
                  className="focus-ring ml-3 text-[0.82rem] font-medium text-muted underline decoration-line-strong underline-offset-2 transition hover:text-ink"
                >
                  Silent master (no audio)
                </a>
              ) : null}
              <p className="mt-3 text-[0.78rem] leading-relaxed text-faint">{cut.specs}</p>
              <p className="mt-1 text-[0.82rem] leading-relaxed text-muted">{cut.note}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
          <section>
            <h2 className="text-[1.05rem] font-semibold tracking-[-0.01em]">Captions, ready to paste</h2>
            <p className="mt-1 text-[0.86rem] text-muted">Work for either cut. Swap “link in bio” for the link sticker where the platform allows it.</p>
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
              {CHECKS.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <p className="mt-5 text-[0.8rem] leading-relaxed text-faint">
              Source: the narrated cut is reproducible from{" "}
              <code className="rounded bg-card px-1.5 py-0.5 text-[0.76rem] text-ink">promo/voila/mediaforge-mobile.yaml</code> with{" "}
              <a
                href="https://github.com/halleylabs/voila"
                className="underline decoration-line-strong underline-offset-2 hover:text-ink"
                target="_blank"
                rel="noopener noreferrer"
              >
                voila
              </a>
              ; the recipe is embedded inside the MP4.
            </p>
          </section>
        </div>

        <div className="mt-16 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
          {CUTS.map((cut) => (
            <section key={cut.key}>
              <h2 className="text-[1.05rem] font-semibold tracking-[-0.01em]">What happens on screen — {cut.label.toLowerCase()}</h2>
              <ol className="mt-3 flex flex-col gap-2 text-[0.86rem] leading-relaxed text-muted">
                {cut.beats.map((line) => (
                  <li key={line} className="border-b border-line pb-2 last:border-b-0 last:pb-0">
                    {line}
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
