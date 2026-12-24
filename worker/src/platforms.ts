export interface Platform {
  id: string;
  label: string;
  /** Apex hostnames; subdomains match automatically. */
  hosts: string[];
  /** Build an official embed URL when the platform supports privacy-friendly embedding. */
  embed?: (url: URL) => string | null;
}

export const PLATFORMS: Platform[] = [
  {
    id: 'youtube',
    label: 'YouTube',
    hosts: ['youtube.com', 'youtu.be', 'youtube-nocookie.com'],
    embed: (url) => {
      const host = url.hostname.replace(/^www\./, '');
      let id = '';
      if (host === 'youtu.be') id = url.pathname.split('/').filter(Boolean)[0] ?? '';
      else if (url.pathname === '/watch') id = url.searchParams.get('v') ?? '';
      else {
        const m = url.pathname.match(/^\/(?:embed|shorts|live|v)\/([A-Za-z0-9_-]{6,})/);
        if (m) id = m[1];
      }
      return /^[A-Za-z0-9_-]{6,20}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : null;
    },
  },
  {
    id: 'soundcloud',
    label: 'SoundCloud',
    hosts: ['soundcloud.com', 'snd.sc'],
  },
  {
    id: 'vimeo',
    label: 'Vimeo',
    hosts: ['vimeo.com'],
    embed: (url) => {
      const m = url.pathname.match(/^\/(\d{6,})/);
      return m ? `https://player.vimeo.com/video/${m[1]}` : null;
    },
  },
  { id: 'dailymotion', label: 'Dailymotion', hosts: ['dailymotion.com', 'dai.ly'] },
  { id: 'tiktok', label: 'TikTok', hosts: ['tiktok.com'] },
  {
    id: 'instagram',
    label: 'Instagram',
    hosts: ['instagram.com', 'instagr.am'],
    embed: (url) => {
      const m = url.pathname.match(/^\/(?:reel|reels|p|tv)\/([A-Za-z0-9_-]{5,})/);
      if (!m) return null;
      const kind = url.pathname.startsWith('/p/') ? 'p' : 'reel';
      return `https://www.instagram.com/${kind}/${m[1]}/embed/`;
    },
  },
  {
    id: 'facebook',
    label: 'Facebook',
    hosts: ['facebook.com', 'fb.watch', 'fb.com'],
    embed: (url) => `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url.toString())}&show_text=false`,
  },
  { id: 'twitch', label: 'Twitch', hosts: ['twitch.tv'] },
  { id: 'bandcamp', label: 'Bandcamp', hosts: ['bandcamp.com'] },
  { id: 'archive', label: 'Internet Archive', hosts: ['archive.org'] },
  { id: 'mixcloud', label: 'Mixcloud', hosts: ['mixcloud.com'] },
  { id: 'rumble', label: 'Rumble', hosts: ['rumble.com'] },
  { id: 'odysee', label: 'Odysee', hosts: ['odysee.com'] },
  { id: 'streamable', label: 'Streamable', hosts: ['streamable.com'] },
  { id: 'ted', label: 'TED', hosts: ['ted.com'] },
  { id: 'reddit', label: 'Reddit', hosts: ['reddit.com', 'v.redd.it', 'redd.it'] },
  { id: 'imgur', label: 'Imgur', hosts: ['imgur.com'] },
];

const GENERIC: Platform = { id: 'generic', label: 'Web media', hosts: [] };

function hostMatches(hostname: string, host: string): boolean {
  return hostname === host || hostname.endsWith(`.${host}`);
}

export function findPlatform(hostname: string, extraHosts: string[] = []): Platform | null {
  const host = hostname.toLowerCase().replace(/\.$/, '');
  for (const platform of PLATFORMS) {
    if (platform.hosts.some((h) => hostMatches(host, h))) return platform;
  }
  if (extraHosts.some((h) => hostMatches(host, h))) return GENERIC;
  return null;
}

export function platformById(id: string): Platform | undefined {
  return PLATFORMS.find((p) => p.id === id);
}
