import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { SITE_URL } from "@/lib/site";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

const DEFAULT_TITLE = "MediaForge — download Instagram Reels, YouTube, TikTok & Facebook videos";
const DEFAULT_DESCRIPTION =
  "Paste a public link from Instagram, Facebook, YouTube, TikTok or 13 more sites. Inspect every available format, convert with FFmpeg and download a clean file — no accounts, no pop-ups, files deleted automatically.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: "%s · MediaForge",
  },
  description: DEFAULT_DESCRIPTION,
  keywords: [
    "instagram reels downloader",
    "download instagram reels",
    "facebook video downloader",
    "download facebook video",
    "youtube downloader",
    "tiktok downloader",
    "video converter",
    "mp3 converter",
    "mp4 downloader",
    "yt-dlp",
    "FFmpeg",
    "media downloader",
  ],
  applicationName: "MediaForge",
  authors: [{ name: "MediaForge" }],
  creator: "MediaForge",
  category: "MultimediaApplication",
  alternates: {
    canonical: `${SITE_URL}/`,
    types: { "text/markdown": "/llms.txt" },
  },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "MediaForge",
    locale: "en_US",
    title: DEFAULT_TITLE,
    description:
      "Analyze any supported link, pick a format, and let yt-dlp + FFmpeg do the rest. Instagram Reels, Facebook videos and 15 more platforms — private by design.",
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description:
      "Download Instagram Reels, Facebook videos, YouTube and more in the exact format you need. No accounts, no cookies, files deleted after processing.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#eef1f5" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0e17" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
