import type { Metadata } from "next";
import { PlatformLanding } from "@/components/platform-landing";
import { breadcrumbJsonLd, faqJsonLd, howToJsonLd, webAppJsonLd } from "@/lib/seo";

const PATH = "/facebook-video-downloader";
const TITLE = "Facebook Video Downloader — save public videos & Reels as MP4";
const DESCRIPTION =
  "Download public Facebook videos, Watch clips and Reels as MP4 at the quality Facebook serves. Paste a facebook.com or fb.watch link — free, no login, no browser extension.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "facebook video downloader",
    "download facebook video",
    "fb video downloader",
    "facebook reels downloader",
    "save facebook video mp4",
    "fb.watch downloader",
    "facebook video download without login",
  ],
  alternates: { canonical: PATH },
  openGraph: {
    type: "website",
    url: PATH,
    siteName: "MediaForge",
    locale: "en_US",
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "MediaForge — Facebook video downloader" }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["/opengraph-image"] },
};

const STEPS = [
  {
    title: "Copy the video link",
    body: "On a public post or reel choose ••• → Copy link, or copy the address bar URL: facebook.com/watch/?v=…, facebook.com/reel/…, facebook.com/<page>/videos/… — fb.watch and fb.com short links work too.",
  },
  {
    title: "Paste it into the studio",
    body: "MediaForge validates the URL, then resolves it with yt-dlp’s Facebook extractors (facebook and facebook:reel). You see the title, duration and every stream Facebook serves for that video.",
  },
  {
    title: "Choose quality and save",
    body: "Pick the resolution the page publishes — Facebook often offers SD and HD variants. Files are standard MP4 (H.264 + AAC) that play anywhere; audio-only and MP3 conversion live in the same panel.",
  },
];

const POINTS = [
  {
    title: "Watch links, page videos and Reels",
    body: "One box handles facebook.com/watch, page video URLs, reels and fb.watch short links — no browser extension, no redirect chain.",
  },
  {
    title: "The real quality, labelled honestly",
    body: "Facebook decides which renditions a video gets. MediaForge lists the actual height, codec and size of each stream, so you always know whether you’re saving SD or HD.",
  },
  {
    title: "No login, no cookies",
    body: "Public videos resolve anonymously. Private posts, group content, age-gated videos and anything behind a login wall are refused — MediaForge never touches an account.",
  },
  {
    title: "MP4 out of the box",
    body: "Facebook streams are already MP4 with AAC audio, so the download is immediately playable on phones, laptops and editors. Need audio separately? Grab it from the Audio or Convert tab.",
  },
];

const FAQS = [
  {
    q: "How do I download a Facebook video?",
    a: "Copy the link to the public video or reel, paste it into the MediaForge studio and press Analyze. Choose the stream you want, confirm you are authorised to download the content, and press the download button. The MP4 saves straight to your device and the copy on the server is deleted after processing.",
  },
  {
    q: "Do I need to log in to Facebook?",
    a: "No. Public videos, Watch links and Reels resolve without an account through yt-dlp’s Facebook extractors. MediaForge does not sign in, does not use cookies and does not accept a Facebook session.",
  },
  {
    q: "Why does my Facebook link say “login required”?",
    a: "Facebook returns that message for private posts, group content, age-restricted videos and region-locked items. Those need an authenticated session, which MediaForge deliberately does not use.",
  },
  {
    q: "Can I download Facebook Reels?",
    a: "Yes — public Reels (facebook.com/reel/… links and reels that appear on a public page) are handled by the dedicated facebook:reel extractor. Private reels are refused like any other login-walled content.",
  },
  {
    q: "What quality and format do I get?",
    a: "Whatever Facebook publishes for that video — usually SD and HD MP4 renditions. MediaForge shows the real resolution, codec and estimated size for each option before you download, and never upgrades the label to look better than the source.",
  },
  {
    q: "Is the Facebook video downloader free?",
    a: "Yes. No sign-up, no watermark, no paywall. You can also self-host MediaForge: a Next.js control plane plus a worker running yt-dlp and FFmpeg.",
  },
];

export default function FacebookVideoDownloaderPage() {
  return (
    <PlatformLanding
      name="Facebook"
      navLinks={[
        { href: "/#studio", label: "Studio" },
        { href: "#details", label: "How it works" },
        { href: "#faq", label: "FAQ" },
        { href: "/#platforms", label: "All platforms" },
      ]}
      hero={{
        badge: "Public Facebook videos, Watch clips and Reels",
        title: <>Download Facebook videos without the clutter.</>,
        subtitle:
          "Paste a public video, Watch link or Reel. MediaForge resolves the streams Facebook serves and hands you a clean MP4 — no login, no browser extension, no redirect loops.",
      }}
      samples={[
        { label: "Facebook public Watch video", url: "https://www.facebook.com/watch/?v=10153231379946729", color: "#1877F2" },
        { label: "Big Buck Bunny 4K (CC-BY, YouTube)", url: "https://www.youtube.com/watch?v=aqz-KE-bpKQ", color: "#FF3B30" },
      ]}
      stepsEyebrow="Three moves"
      stepsHeading={<>From Watch link to MP4.</>}
      stepsIntro="Facebook serves every video it decides to publish in a handful of renditions. Here is what MediaForge does with the link you paste."
      steps={STEPS}
      pointsEyebrow="Why this Facebook downloader"
      pointsHeading={<>Public videos only, done properly.</>}
      pointsIntro="No sketchy redirects, no fake HD labels and no silent logins. Just the renditions the page actually serves, labelled with what they are."
      points={POINTS}
      faqs={FAQS}
      jsonLd={[
        webAppJsonLd({
          path: PATH,
          name: "MediaForge — Facebook Video Downloader",
          description: DESCRIPTION,
          featureList: [
            "Download public Facebook videos, Watch clips and Reels as MP4",
            "Shows real resolution, codec and size per stream",
            "No login, no cookies, no browser extension",
            "Audio-only and MP3 conversion from the same analysis",
          ],
        }),
        howToJsonLd({ name: "How to download a Facebook video", steps: STEPS, path: PATH }),
        faqJsonLd(FAQS),
        breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Facebook video downloader", path: PATH },
        ]),
      ]}
    />
  );
}
