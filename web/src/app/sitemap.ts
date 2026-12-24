import type { MetadataRoute } from "next";
import { DOWNLOADER_PAGES } from "@/lib/downloaders";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: SITE_URL, lastModified, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/instagram-reels-downloader`, lastModified, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/facebook-video-downloader`, lastModified, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/promo`, lastModified, changeFrequency: "monthly", priority: 0.6 },
    ...DOWNLOADER_PAGES.map((page) => ({
      url: `${SITE_URL}/${page.slug}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
