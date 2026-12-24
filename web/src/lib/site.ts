export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://mediaforge-pied.vercel.app").replace(/\/$/, "");

export const SITE_NAME = "MediaForge";

export function absoluteUrl(path = "/"): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
