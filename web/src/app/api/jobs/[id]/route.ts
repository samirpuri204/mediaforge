import { ApiError } from "@/lib/api-error";
import { errorResponse, noStore, UUID_RE } from "@/lib/http";
import { clientIp, enforceRateLimit } from "@/lib/ratelimit";
import { withAbsoluteDownloadUrl, workerFetch } from "@/lib/worker";
import type { Job } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function readId(params: Promise<{ id: string }>): Promise<string> {
  const { id } = await params;
  if (!UUID_RE.test(id)) throw new ApiError(400, "BAD_REQUEST", "That job id is not valid.");
  return id;
}

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const id = await readId(params);
    const ip = clientIp(req);
    enforceRateLimit("jobs-read", ip, 180);
    const job = await workerFetch<Job>(`/v1/jobs/${id}`, { clientIp: ip, timeoutMs: 15_000 });
    return noStore(withAbsoluteDownloadUrl(job));
  } catch (err) {
    return errorResponse(err);
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const id = await readId(params);
    const ip = clientIp(req);
    enforceRateLimit("jobs-write", ip, 30);
    const job = await workerFetch<Job>(`/v1/jobs/${id}`, { method: "DELETE", clientIp: ip, timeoutMs: 15_000 });
    return noStore(withAbsoluteDownloadUrl(job));
  } catch (err) {
    return errorResponse(err);
  }
}
