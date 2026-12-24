import type { Metadata } from "next";
import { PlatformLanding } from "@/components/platform-landing";
import { breadcrumbJsonLd, faqJsonLd, howToJsonLd, webAppJsonLd } from "@/lib/seo";

const PATH = "/instagram-reels-downloader";
const TITLE = "Instagram Reels Downloader — save public Reels up to 1920p";
const DESCRIPTION =
  "Download public Instagram Reels and video posts in up to 1920p. Paste a reel link, pick a stream and save MP4 or MKV — free, no login, no cookies, no app install.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "instagram reels downloader",
    "download instagram reels",
    "instagram video downloader",
    "save instagram reel",
    "reels downloader without login",
    "instagram reels mp4",
    "instagram audio download",
  ],
  alternates: { canonical: PATH },
  openGraph: {
    type: "website",
    url: PATH,
    siteName: "MediaForge",
    locale: "en_US",
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "MediaForge — Instagram Reels downloader" }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["/opengraph-image"] },
};

const STEPS = [
  {
    title: "Copy the Reel link",
    body: "Open the post in the Instagram app or on the web, tap the ••• menu and choose Copy link (or Share → Copy link). Links look like instagram.com/reel/… and instagram.com/p/… — instagr.am short links work too.",
  },
  {
    title: "Paste it into the studio",
    body: "MediaForge checks the URL against its allow-list and resolves the post anonymously through yt-dlp’s Instagram extractor. It lists every stream the post publishes together with codecs and an estimated size.",
  },
  {
    title: "Pick a format and save",
    body: "Choose a resolution (typically 640p, 960p, 1280p or 1920p for vertical Reels), or grab audio only. Video is merged with the post’s AAC audio; the Convert tab can re-encode to MP4 (H.264) or MP3 if you need it.",
  },
];

const POINTS = [
  {
    title: "Up to 1920p, whichever you need",
    body: "The extractor exposes every stream the creator uploaded. Pick the largest for archive quality or the smallest for quick sharing — no fake “HD” labels, the real height and codec are shown.",
  },
  {
    title: "No account, no cookies, no API key",
    body: "Public Reels resolve anonymously on the worker. MediaForge does not sign in to Instagram, does not read browser cookies and refuses anything that needs a session — private, follower-only and age-gated posts included.",
  },
  {
    title: "Audio only when that’s all you want",
    body: "Every Reel doubles as an audio source: download the original M4A track or convert it to MP3 from the same analysis.",
  },
  {
    title: "Clear answers when Instagram pushes back",
    body: "Instagram throttles logged-out traffic in bursts. When that happens you get a specific rate-limit message instead of a spinning loader — wait a few minutes and retry the same link.",
  },
];

const FAQS = [
  {
    q: "How do I download an Instagram Reel?",
    a: "Copy the Reel’s link from Instagram (••• → Copy link), paste it into the MediaForge studio and press Analyze. Choose the resolution you want, confirm you are authorised to download the content, and press the download button. The finished file downloads straight to your device and is deleted from the server after processing.",
  },
  {
    q: "Do I need an Instagram account or API key?",
    a: "No. Public Reels are resolved with yt-dlp’s built-in Instagram extractor, which works without an account or key. For server operators, MediaForge also supports an optional free-tier ScrapeCreators key as a fallback when Instagram rate-limits anonymous requests.",
  },
  {
    q: "What quality can I download a Reel in?",
    a: "Whatever the post publishes. Vertical Reels commonly expose 640p, 960p, 1280p and 1920p video streams; MediaForge shows the real height, codec, container and estimated size for each before you download. Video streams are muxed with the post’s AAC audio, and you can convert to MP4 (H.264) if a player needs it.",
  },
  {
    q: "Why do I get “login required” or “rate limited”?",
    a: "Posts that are private, follower-only, age-gated, deleted or region-restricted need a signed-in session, so MediaForge refuses them — it never signs in or uses cookies. If Instagram is simply throttling anonymous traffic, wait a few minutes and try the same link again.",
  },
  {
    q: "Can I download Instagram Stories, highlights or profile grids?",
    a: "Not through this tool. Stories, highlights and whole-profile scraping require a logged-in session and are rejected by design. MediaForge handles individual public Reels, video posts and IGTV links (instagram.com/reel/…, /p/…, /tv/…).",
  },
  {
    q: "Is the Instagram Reels downloader free?",
    a: "Yes. There is no sign-up, no watermark and no paywall. MediaForge is an open-source Next.js control plane plus a worker running yt-dlp and FFmpeg, so you can also self-host it.",
  },
];

export default function InstagramReelsDownloaderPage() {
  return (
    <PlatformLanding
      name="Instagram"
      navLinks={[
        { href: "/#studio", label: "Studio" },
        { href: "#details", label: "How it works" },
        { href: "#faq", label: "FAQ" },
        { href: "/#platforms", label: "All platforms" },
      ]}
      hero={{
        badge: "Instagram Reels, resolved with yt-dlp — no login needed",
        title: <>Save Instagram Reels in full resolution.</>,
        subtitle:
          "Paste a public Reel, video post or IGTV link. MediaForge lists every stream Instagram offers — up to 1920p — merges audio with FFmpeg and hands you a clean download. No account, no cookies, no app install.",
      }}
      samples={[
        { label: "Instagram Reel (1920p)", url: "https://www.instagram.com/reel/De6vqoioym6/", color: "#E1306C" },
        { label: "Big Buck Bunny 4K (CC-BY, YouTube)", url: "https://www.youtube.com/watch?v=aqz-KE-bpKQ", color: "#FF3B30" },
      ]}
      stepsEyebrow="Three moves"
      stepsHeading={<>Link to file, in under a minute.</>}
      stepsIntro="Instagram serves Reels as fragmented video and audio streams. MediaForge does the muxing for you — here is what to expect at each step."
      steps={STEPS}
      pointsEyebrow="Why this Reels downloader"
      pointsHeading={<>Built for public posts, honest about limits.</>}
      pointsIntro="No sketchy redirects, no “HD downloader” bait, no hidden sign-in. Just the streams the post actually provides, labelled accurately."
      points={POINTS}
      faqs={FAQS}
      jsonLd={[
        webAppJsonLd({
          path: PATH,
          name: "MediaForge — Instagram Reels Downloader",
          description: DESCRIPTION,
          featureList: [
            "Download public Instagram Reels and video posts up to 1920p",
            "Audio-only M4A and MP3 conversion",
            "No login, no cookies, no API key",
            "MP4 (H.264) conversion from the Convert tab",
          ],
        }),
        howToJsonLd({ name: "How to download an Instagram Reel", steps: STEPS, path: PATH }),
        faqJsonLd(FAQS),
        breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Instagram Reels downloader", path: PATH },
        ]),
      ]}
    />
  );
}
