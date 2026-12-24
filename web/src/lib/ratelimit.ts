import { ApiError } from "./api-error";

/**
 * Edge-side, best-effort rate limiting per warm serverless instance.
 * The worker enforces the authoritative per-IP limits.
 */
interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();

export function clientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first && first.length <= 45) return first;
  }
  return req.headers.get("x-real-ip") ?? "unknown";
}

export function enforceRateLimit(scope: string, ip: string, max: number, windowMs = 60_000): void {
  const key = `${scope}:${ip}`;
  const now = Date.now();
  let bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    bucket = { count: 0, resetAt: now + windowMs };
    buckets.set(key, bucket);
  }
  bucket.count += 1;

  if (buckets.size > 5000) {
    for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k);
  }

  if (bucket.count > max) {
    throw new ApiError(429, "RATE_LIMITED", "You’re going a little fast. Wait a minute and try again.");
  }
}
