import { ApiError } from "@/lib/api-error";
import { errorResponse, noStore, readJson } from "@/lib/http";
import { clientIp, enforceRateLimit } from "@/lib/ratelimit";
import { workerFetch } from "@/lib/worker";
import type { Analysis } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const ip = clientIp(req);
    enforceRateLimit("analyze", ip, 15);

    const body = await readJson(req);
    const rawUrl = body.url;
    if (typeof rawUrl !== "string" || !rawUrl.trim()) {
      throw new ApiError(400, "BAD_REQUEST", 'A "url" string is required.');
    }
    const url = rawUrl.trim();
    if (url.length > 2048) throw new ApiError(400, "INVALID_URL", "That URL is too long.");

    const analysis = await workerFetch<Analysis>("/v1/analyze", {
      method: "POST",
      body: { url },
      clientIp: ip,
      timeoutMs: 55_000,
    });
    return noStore(analysis);
  } catch (err) {
    return errorResponse(err);
  }
}
