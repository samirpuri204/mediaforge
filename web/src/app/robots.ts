import type { MetadataRoute } from "next";

/** AI answer engines and crawlers we explicitly welcome (in addition to `*`). */
const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-Web",
  "anthropic-ai",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
  "cohere-ai",
  "meta-externalagent",
  "DuckAssistBot",
  "MistralAI-User",
  "Bingbot",
];

export default function robots(): MetadataRoute.Robots {
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://mediaforge-pied.vercel.app").replace(/\/$/, "");
  const rules = [{ userAgent: "*", allow: "/", disallow: ["/api/"] }, ...AI_CRAWLERS.map((userAgent) => ({ userAgent, allow: "/", disallow: ["/api/"] }))];
  return {
    rules,
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
