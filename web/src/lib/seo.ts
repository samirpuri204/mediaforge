import { absoluteUrl, SITE_NAME, SITE_URL } from "./site";

type JsonLdNode = Record<string, unknown>;

export function websiteJsonLd(): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    inLanguage: "en",
    description: "A self-serve media studio: analyze a link, pick a format, convert with FFmpeg and download.",
    author: { "@type": "Person", name: "Samir Puri", url: "https://samirpuri.com.np/" },
    publisher: { "@type": "Organization", name: SITE_NAME, url: `${SITE_URL}/` },
    sameAs: ["https://github.com/samirpuri204/mediaforge", "https://samirpuri.com.np/"],
  };
}

export function webAppJsonLd(opts: { path?: string; name?: string; description?: string; featureList?: string[] } = {}): JsonLdNode {
  const path = opts.path ?? "/";
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: opts.name ?? SITE_NAME,
    url: absoluteUrl(path),
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires JavaScript",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    author: {
      "@type": "Person",
      name: "Samir Puri",
      url: "https://samirpuri.com.np/",
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: `${SITE_URL}/`,
    },
    description:
      opts.description ??
      "Download and convert media from YouTube, Instagram, Facebook, TikTok and 13 more sites with yt-dlp and FFmpeg. No accounts, no cookies.",
    featureList: opts.featureList ?? [
      "Paste a public link and inspect every available format",
      "Download Instagram Reels and Facebook videos anonymously",
      "Convert video and audio with FFmpeg",
      "Live progress, speed and ETA",
      "Temporary files deleted automatically",
    ],
  };
}

export function faqJsonLd(items: { q: string; a: string }[]): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}

export function howToJsonLd(opts: { name: string; steps: { title: string; body: string }[]; path?: string }): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: opts.name,
    step: opts.steps.map((step, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: step.title,
      text: step.body,
      url: `${SITE_URL}${opts.path ?? "/"}#studio`,
    })),
  };
}

export function breadcrumbJsonLd(crumbs: { name: string; path: string }[]): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  };
}

export function videoJsonLd(): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: "MediaForge promo — 9:16 for TikTok and Instagram Reels",
    description:
      "Sixteen-second vertical promo for MediaForge: paste a public link, read the real streams, download with yt-dlp and FFmpeg. No signup, no watermark.",
    thumbnailUrl: [`${SITE_URL}/promo/poster.jpg`],
    uploadDate: "2026-12-24T19:55:00+05:45",
    duration: "PT16S",
    contentUrl: `${SITE_URL}/promo/mediaforge-promo-9x16.mp4`,
    encodingFormat: "video/mp4",
    width: 1080,
    height: 1920,
    inLanguage: "en",
    isFamilyFriendly: true,
    author: { "@type": "Person", name: "Samir Puri", url: "https://samirpuri.com.np/" },
    publisher: { "@type": "Organization", name: SITE_NAME, url: `${SITE_URL}/` },
  };
}

export function narratedVideoJsonLd(): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: "MediaForge — narrated walkthrough (9:16)",
    description:
      "Sixty-second vertical walkthrough of MediaForge: paste a Reel link, read the real stream table (1920p to audio-only), browse seventeen supported platforms, and open a downloader guide. Voiceover by ElevenLabs, captions burned in, recorded with voila.",
    thumbnailUrl: [`${SITE_URL}/promo/mediaforge-promo-voila-poster.jpg`],
    uploadDate: "2026-12-24T20:25:00+05:45",
    duration: "PT59S",
    contentUrl: `${SITE_URL}/promo/mediaforge-promo-voila-9x16.mp4`,
    encodingFormat: "video/mp4",
    width: 1080,
    height: 1920,
    inLanguage: "en",
    isFamilyFriendly: true,
    author: { "@type": "Person", name: "Samir Puri", url: "https://samirpuri.com.np/" },
    publisher: { "@type": "Organization", name: SITE_NAME, url: `${SITE_URL}/` },
  };
}

export function nepaliVideoJsonLd(): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: "MediaForge — नेपाली voiceover walkthrough (9:16)",
    description:
      "Seventy-three-second vertical walkthrough of MediaForge narrated in Nepali: paste a public Reel link, read the real streams (1920p to audio-only), see seventeen supported platforms and open a downloader guide. Voice: ElevenLabs “Abi — Deep, Steady, Nepali Storyteller”.",
    thumbnailUrl: [`${SITE_URL}/promo/mediaforge-promo-voila-ne-poster.jpg`],
    uploadDate: "2026-12-24T20:57:00+05:45",
    duration: "PT73S",
    contentUrl: `${SITE_URL}/promo/mediaforge-promo-voila-ne-9x16.mp4`,
    encodingFormat: "video/mp4",
    width: 1080,
    height: 1920,
    inLanguage: "ne",
    isFamilyFriendly: true,
    author: { "@type": "Person", name: "Samir Puri", url: "https://samirpuri.com.np/" },
    publisher: { "@type": "Organization", name: SITE_NAME, url: `${SITE_URL}/` },
  };
}

export function energeticVideoJsonLd(): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: "MediaForge — कुनै पनि social media बाट video download (Nepali)",
    description:
      "Vertical Nepali promo for MediaForge: download video from any social platform — Facebook, Instagram Reels, YouTube, TikTok and thirteen more. English words are pronounced in English. Built by Samir Puri.",
    thumbnailUrl: [`${SITE_URL}/promo/mediaforge-promo-ne-energetic-poster.jpg`],
    uploadDate: "2026-12-24T22:05:00+05:45",
    duration: "PT70S",
    contentUrl: `${SITE_URL}/promo/mediaforge-promo-ne-energetic-9x16.mp4`,
    encodingFormat: "video/mp4",
    width: 1080,
    height: 1920,
    inLanguage: "ne",
    isFamilyFriendly: true,
    author: { "@type": "Person", name: "Samir Puri", url: "https://samirpuri.com.np/" },
    publisher: { "@type": "Organization", name: SITE_NAME, url: `${SITE_URL}/` },
  };
}
