export interface PlatformEntry {
  id: string;
  name: string;
  blurb: string;
  color: string;
  /** Internal landing page, when one exists. */
  href?: string;
}

/** Single source of truth for the marketing copy that lists supported sites. */
export const PLATFORM_CATALOG: PlatformEntry[] = [
  { id: "youtube", name: "YouTube", blurb: "Videos and Shorts up to the highest stream offered.", color: "#FF3B30", href: "/youtube-video-downloader" },
  {
    id: "instagram",
    name: "Instagram",
    blurb: "Reels and video posts in up to 1920p, no login needed for public posts.",
    color: "#E1306C",
    href: "/instagram-reels-downloader",
  },
  {
    id: "facebook",
    name: "Facebook",
    blurb: "Public Watch videos and reels, straight from the share link.",
    color: "#1877F2",
    href: "/facebook-video-downloader",
  },
  { id: "tiktok", name: "TikTok", blurb: "Videos and sounds, without a watermark where the source provides one.", color: "#25F4EE", href: "/tiktok-video-downloader" },
  { id: "soundcloud", name: "SoundCloud", blurb: "Tracks and sets, converted to MP3 or kept as original audio.", color: "#FF5500", href: "/soundcloud-mp3-downloader" },
  { id: "vimeo", name: "Vimeo", blurb: "Public videos in the exact resolution the creator published.", color: "#1AB7EA", href: "/vimeo-video-downloader" },
  { id: "dailymotion", name: "Dailymotion", blurb: "Videos in every available quality tier.", color: "#0A66FF", href: "/dailymotion-video-downloader" },
  { id: "twitch", name: "Twitch", blurb: "Clips and VODs you have access to.", color: "#9146FF", href: "/twitch-clip-downloader" },
  { id: "bandcamp", name: "Bandcamp", blurb: "Preview tracks and artist uploads.", color: "#629AA9", href: "/bandcamp-mp3-downloader" },
  { id: "archive", name: "Internet Archive", blurb: "Public-domain and CC-licensed films, audio and lectures.", color: "#8A8F98", href: "/internet-archive-downloader" },
  { id: "mixcloud", name: "Mixcloud", blurb: "DJ sets, radio shows and podcasts.", color: "#5000FF", href: "/mixcloud-downloader" },
  { id: "rumble", name: "Rumble", blurb: "Videos and livestream replays.", color: "#85C742", href: "/rumble-video-downloader" },
  { id: "odysee", name: "Odysee", blurb: "Videos from the LBRY network.", color: "#EF1970", href: "/odysee-video-downloader" },
  { id: "streamable", name: "Streamable", blurb: "Short clips, downloaded as MP4.", color: "#0F90FA", href: "/streamable-video-downloader" },
  { id: "ted", name: "TED", blurb: "Talks downloaded as video, or just the audio track.", color: "#E62B1E", href: "/ted-talk-downloader" },
  { id: "reddit", name: "Reddit", blurb: "Video posts and v.redd.it clips.", color: "#FF4500", href: "/reddit-video-downloader" },
  { id: "imgur", name: "Imgur", blurb: "Animated GIFs and video posts as MP4.", color: "#1BB76E", href: "/imgur-gif-downloader" },
];
