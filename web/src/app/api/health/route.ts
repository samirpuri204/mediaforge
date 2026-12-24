import { errorResponse, noStore } from "@/lib/http";
import { clientIp, enforceRateLimit } from "@/lib/ratelimit";
import { workerConfigured, workerFetch } from "@/lib/worker";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface WorkerHealth {
  ok: boolean;
  jobs?: { active: number; queued: number; total: number };
  limits?: { maxConcurrent: number; maxFilesizeMb: number; jobTtlSec: number };
}

export async function GET(req: Request) {
  try {
    enforceRateLimit("health", clientIp(req), 60);
    if (!workerConfigured()) {
      return noStore({ online: false, reason: "not_configured" });
    }
    const health = await workerFetch<WorkerHealth>("/health", { clientIp: clientIp(req), timeoutMs: 8000 });
    return noStore({
      online: health.ok === true,
      busy: (health.jobs?.active ?? 0) + (health.jobs?.queued ?? 0) > 0,
      limits: health.limits,
    });
  } catch (err) {
    return errorResponse(err);
  }
}
