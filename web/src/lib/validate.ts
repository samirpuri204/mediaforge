/** Client- and server-shareable URL pre-validation (the worker performs the authoritative check). */

export const SUPPORTED_HOSTS = [
  "youtube.com",
  "youtu.be",
  "youtube-nocookie.com",
  "soundcloud.com",
  "snd.sc",
  "vimeo.com",
  "dailymotion.com",
  "dai.ly",
  "tiktok.com",
  "instagram.com",
  "instagr.am",
  "facebook.com",
  "fb.watch",
  "fb.com",
  "twitch.tv",
  "bandcamp.com",
  "archive.org",
  "mixcloud.com",
  "rumble.com",
  "odysee.com",
  "streamable.com",
  "ted.com",
  "reddit.com",
  "v.redd.it",
  "redd.it",
  "imgur.com",
];

export type UrlValidation = { ok: true; url: string; host: string } | { ok: false; message: string };

export function hostMatches(hostname: string, host: string): boolean {
  const h = hostname.toLowerCase().replace(/\.$/, "");
  return h === host || h.endsWith(`.${host}`);
}

export function validateMediaUrl(raw: string, extraHosts: string[] = []): UrlValidation {
  const value = (raw ?? "").trim();
  if (!value) return { ok: false, message: "Paste a media link to get started." };
  if (value.length > 2048) return { ok: false, message: "That link is too long." };
  if (!/^https?:\/\//i.test(value)) {
    return { ok: false, message: "Links must start with https:// — paste the full page URL." };
  }
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return { ok: false, message: "That doesn’t look like a valid URL. Check for typos." };
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    return { ok: false, message: "Only http and https links are supported." };
  }
  if (url.username || url.password) {
    return { ok: false, message: "Remove the username and password from the link." };
  }
  const host = url.hostname.toLowerCase();
  if (!host || host === "localhost" || /^\d+\.\d+\.\d+\.\d+$/.test(host) || host.includes(":")) {
    return { ok: false, message: "Use the public page URL, not a local or IP address." };
  }
  const supported = [...SUPPORTED_HOSTS, ...extraHosts];
  if (!supported.some((h) => hostMatches(host, h))) {
    return {
      ok: false,
      message: "That site isn’t supported yet. Try YouTube, Instagram, Facebook, TikTok, SoundCloud, Vimeo or Internet Archive.",
    };
  }
  return { ok: true, url: url.toString(), host };
}
