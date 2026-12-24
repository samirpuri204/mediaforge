import dns from 'node:dns/promises';
import net from 'node:net';
import { domainToASCII } from 'node:url';
import { config } from './config.js';
import { AppError } from './errors.js';
import { findPlatform, type Platform } from './platforms.js';

const BLOCKED_HOST_SUFFIXES = ['.localhost', '.local', '.internal', '.localdomain', '.home.arpa', '.lan'];

export interface SafeTarget {
  url: URL;
  platform: Platform;
}

function ipv4IsPublic(ip: string): boolean {
  const parts = ip.split('.').map((p) => Number.parseInt(p, 10));
  if (parts.length !== 4 || parts.some((p) => !Number.isFinite(p) || p < 0 || p > 255)) return false;
  const [a, b] = parts;
  if (a === 0) return false; // "this" network
  if (a === 10) return false; // private
  if (a === 127) return false; // loopback
  if (a === 100 && b >= 64 && b <= 127) return false; // CGNAT
  if (a === 169 && b === 254) return false; // link-local / cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return false; // private
  if (a === 192 && b === 168) return false; // private
  if (a === 192 && b === 0 && (parts[2] === 0 || parts[2] === 2)) return false;
  if (a === 198 && (b === 18 || b === 19)) return false; // benchmarking
  if (a === 198 && b === 51 && parts[2] === 100) return false;
  if (a === 203 && b === 0 && parts[2] === 113) return false;
  if (a >= 224) return false; // multicast / reserved / broadcast
  return true;
}

function ipv6IsPublic(ip: string): boolean {
  const lower = ip.toLowerCase();
  if (lower === '::' || lower === '::1') return false;
  // IPv4-mapped / embedded forms
  const mapped = lower.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/) ?? lower.match(/^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
  if (mapped) {
    if (mapped.length === 2) return ipv4IsPublic(mapped[1]);
    const high = Number.parseInt(mapped[1], 16);
    const low = Number.parseInt(mapped[2], 16);
    return ipv4IsPublic(`${high >> 8}.${high & 255}.${low >> 8}.${low & 255}`);
  }
  if (lower.startsWith('64:ff9b:')) return false; // NAT64
  if (lower.startsWith('2001:db8:') || lower === '2001:db8::') return false; // documentation
  if (lower.startsWith('2001:0:')) return false; // Teredo
  if (lower.startsWith('2002:')) return false; // 6to4
  const first = Number.parseInt(lower.split(':')[0] || '0', 16);
  if ((first & 0xfe00) === 0xfc00) return false; // unique local
  if ((first & 0xffc0) === 0xfe80) return false; // link-local
  if ((first & 0xff00) === 0xff00) return false; // multicast
  return (first & 0xe000) === 0x2000; // global unicast
}

export function isPublicIp(ip: string): boolean {
  const version = net.isIP(ip);
  if (version === 4) return ipv4IsPublic(ip);
  if (version === 6) return ipv6IsPublic(ip);
  return false;
}

/** Validate scheme, credentials, host allowlist, and DNS resolution for a user supplied URL. */
export async function assertSafeUrl(rawInput: string): Promise<SafeTarget> {
  const raw = (rawInput ?? '').trim();
  if (!raw) throw new AppError('INVALID_URL', 400, 'Enter a media URL to continue.');
  if (raw.length > 2048) throw new AppError('INVALID_URL', 400, 'That URL is too long.');

  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new AppError('INVALID_URL', 400, 'That does not look like a valid URL.', 'Example: https://www.youtube.com/watch?v=…');
  }

  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new AppError('INVALID_URL', 400, 'Only http and https URLs are supported.');
  }
  if (url.username || url.password) {
    throw new AppError('INVALID_URL', 400, 'URLs containing credentials are not accepted.');
  }
  if (url.port && url.port !== '80' && url.port !== '443' && !config.allowPrivateHosts) {
    throw new AppError('INVALID_URL', 400, 'Non-standard ports are not accepted.');
  }

  const hostname = domainToASCII(url.hostname.toLowerCase().replace(/\.$/, ''));
  if (!hostname) throw new AppError('INVALID_URL', 400, 'That URL has no valid hostname.');

  if (net.isIP(hostname)) {
    if (!config.allowPrivateHosts) {
      throw new AppError('PRIVATE_ADDRESS', 400, 'Direct IP addresses are not accepted — use the public page URL of the media.');
    }
  }
  if (hostname === 'localhost' || BLOCKED_HOST_SUFFIXES.some((s) => hostname.endsWith(s))) {
    if (!config.allowPrivateHosts) {
      throw new AppError('PRIVATE_ADDRESS', 400, 'Local and internal hosts are not allowed.');
    }
  }

  const platform = findPlatform(hostname, config.extraHosts);
  if (!platform) {
    throw new AppError(
      'UNSUPPORTED_HOST',
      400,
      'This website is not on the supported platform list.',
      'Supported: YouTube, Instagram, Facebook, SoundCloud, Vimeo, Dailymotion, TikTok, Twitch, Bandcamp, Internet Archive, Mixcloud, Rumble, Odysee, Streamable, TED, Reddit and Imgur.',
    );
  }

  if (!config.allowPrivateHosts) {
    let records: { address: string; family: number }[];
    try {
      records = await dns.lookup(hostname, { all: true, verbatim: true });
    } catch {
      throw new AppError('UNRESOLVABLE_HOST', 400, 'That host could not be resolved. Check the address and try again.');
    }
    if (!records.length) throw new AppError('UNRESOLVABLE_HOST', 400, 'That host could not be resolved.');
    for (const record of records) {
      if (!isPublicIp(record.address)) {
        throw new AppError('PRIVATE_ADDRESS', 400, 'That host resolves to a private or reserved network address, so it cannot be fetched.');
      }
    }
  }

  url.hash = '';
  return { url, platform };
}

/** Normalise for cache keys and logs (drops query noise that does not change identity). */
export function normalizeUrl(url: URL): string {
  const copy = new URL(url.toString());
  copy.hash = '';
  return copy.toString();
}
