import { ApiError } from "@/lib/api-error";
import { errorResponse, noStore, readJson, UUID_RE } from "@/lib/http";
import { clientIp, enforceRateLimit } from "@/lib/ratelimit";
import { withAbsoluteDownloadUrl, workerFetch } from "@/lib/worker";
import type { Job } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const ip = clientIp(req);
    enforceRateLimit("jobs", ip, 10);

    const body = await readJson(req);
    const { analysisId, optionId, attestation } = body;

    if (typeof analysisId !== "string" || !UUID_RE.test(analysisId)) {
      throw new ApiError(400, "BAD_REQUEST", "A valid analysisId is required. Analyze the link again.");
    }
    if (typeof optionId !== "string" || optionId.length > 40 || !/^[a-z0-9-]+$/i.test(optionId)) {
      throw new ApiError(400, "BAD_REQUEST", "A valid optionId is required.");
    }
    const attestationRecord = attestation as { accepted?: unknown; version?: unknown } | undefined;
    if (!attestationRecord || attestationRecord.accepted !== true || typeof attestationRecord.version !== "string") {
      throw new ApiError(
        403,
        "ATTESTATION_REQUIRED",
        "Confirm that you own this media or have permission to download it before starting a job.",
      );
    }

    const job = await workerFetch<Job>("/v1/jobs", {
      method: "POST",
      body: { analysisId, optionId, attestation: { accepted: true, version: attestationRecord.version } },
      clientIp: ip,
    });
    return noStore(withAbsoluteDownloadUrl(job), 202);
  } catch (err) {
    return errorResponse(err);
  }
}
