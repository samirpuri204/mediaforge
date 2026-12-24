import { config } from './config.js';

/**
 * Optional Instagram fallback resolver.
 *
 * yt-dlp's built-in Instagram extractor is the primary (free, key-less) route.
 * When Instagram throttles anonymous traffic, a free-tier third-party scraper
 * (ScrapeCreators: 100 free credits, no card required) can return the public
 * post plus a direct `video_url` that the rest of the pipeline can download.
 *
 * This module only maps that response into the same shape yt-dlp produces, so
 * the analysis builder and job runner stay unchanged. It is disabled unless
 * SCRAPECREATORS_API_KEY is set.
 */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = Record<string, any>;

function str(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

function num(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : null;
}

function captionFrom(media: Json): string | null {
  const edges = media?.edge_media_to_caption?.edges;
  if (Array.isArray(edges)) {
    const text = edges
      .map((edge) => str(edge?.node?.text))
      .filter((t): t is string => Boolean(t))
      .join('\n');
    if (text) return text;
  }
  return str(media.caption) ?? str(media.title);
}

export function mapScrapeCreatorsPost(payload: unknown): Json | null {
  if (!payload || typeof payload !== 'object') return null;
  const root = payload as Json;
  const data = (root.data && typeof root.data === 'object' ? root.data : root) as Json;
  const media = (data.xdt_shortcode_media ?? data.media ?? data.post ?? data) as Json;
  if (!media || typeof media !== 'object') return null;

  const videoUrl = str(media.video_url);
  if (!videoUrl || !/^https?:\/\//i.test(videoUrl)) return null;

  const username = str(media.owner?.username) ?? str(media.user?.username) ?? str(media.username);
  const caption = captionFrom(media);
  const shortcode = str(media.shortcode) ?? str(media.code);
  const dimensions = (media.dimensions ?? {}) as Json;
  const width = num(dimensions.width) ?? num(media.video_width) ?? num(media.original_width);
  const height = num(dimensions.height) ?? num(media.video_height) ?? num(media.original_height);
  const duration = num(media.video_duration) ?? num(media.duration) ?? undefined;
  const thumbnail = str(media.thumbnail_src) ?? str(media.display_url) ?? str(media.thumbnail_url);
  const title = caption ? caption.split('\n')[0].slice(0, 180) : username ? `Reel by @${username}` : 'Instagram reel';

  return {
    id: shortcode ?? undefined,
    extractor: 'Instagram',
    extractor_key: 'Instagram',
    title,
    description: caption ?? undefined,
    uploader: username ?? undefined,
    channel: username ?? undefined,
    thumbnail: thumbnail ?? undefined,
    duration,
    width: width ?? undefined,
    height: height ?? undefined,
    like_count: num(media.edge_media_preview_like?.count) ?? num(media.like_count) ?? undefined,
    view_count: num(media.video_play_count) ?? num(media.video_view_count) ?? num(media.view_count) ?? undefined,
    webpage_url: shortcode ? `https://www.instagram.com/reel/${shortcode}/` : undefined,
    formats: [
      {
        format_id: 'direct',
        ext: 'mp4',
        vcodec: 'unknown',
        acodec: 'unknown',
        width: width ?? null,
        height: height ?? null,
        url: videoUrl,
        protocol: 'https',
      },
    ],
    // Internal hint: the job runner downloads this URL instead of re-reading the page.
    __directVideoUrl: videoUrl,
  };
}

/** Ask ScrapeCreators for one public post/reel. Returns null when unconfigured or unavailable. */
export async function resolveInstagramPost(url: string, timeoutMs = 12_000): Promise<Json | null> {
  const key = config.scrapeCreatorsApiKey;
  if (!key) return null;
  try {
    const endpoint = new URL('https://api.scrapecreators.com/v1/instagram/post');
    endpoint.searchParams.set('url', url);
    const res = await fetch(endpoint, {
      headers: { 'x-api-key': key, accept: 'application/json' },
      signal: AbortSignal.timeout(Math.max(3_000, timeoutMs)),
    });
    if (!res.ok) return null;
    const payload = (await res.json()) as unknown;
    return mapScrapeCreatorsPost(payload);
  } catch {
    return null;
  }
}
