import { ApiError } from "./api-error";
import type { Job } from "./types";

const WORKER_URL = (process.env.WORKER_URL ?? "").replace(/\/+$/, "");
const WORKER_API_KEY = process.env.WORKER_API_KEY ?? "";

export function workerConfigured(): boolean {
  return Boolean(WORKER_URL && WORKER_API_KEY);
}

export function workerBaseUrl(): string {
  return WORKER_URL;
}

interface WorkerRequest {
  method?: "GET" | "POST" | "DELETE";
  body?: unknown;
  clientIp: string;
  timeoutMs?: number;
}

/** Server-to-server call into the Railway worker. The API key never reaches the browser. */
export async function workerFetch<T>(path: string, { method = "GET", body, clientIp, timeoutMs = 45_000 }: WorkerRequest): Promise<T> {
  if (!workerConfigured()) {
    throw new ApiError(
      503,
      "ENGINE_OFFLINE",
      "The processing engine is not connected yet.",
      "Set WORKER_URL and WORKER_API_KEY in the deployment environment, then redeploy.",
    );
  }

  let response: Response;
  try {
    response = await fetch(`${WORKER_URL}${path}`, {
      method,
      headers: {
        "x-worker-key": WORKER_API_KEY,
        "x-client-ip": clientIp,
        accept: "application/json",
        ...(body !== undefined ? { "content-type": "application/json" } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (err) {
    const timedOut = err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError");
    throw new ApiError(
      timedOut ? 504 : 502,
      timedOut ? "ENGINE_TIMEOUT" : "ENGINE_UNREACHABLE",
      timedOut ? "The processing engine took too long to respond." : "The processing engine could not be reached.",
      "Try again in a moment.",
    );
  }

  const text = await response.text();
  let payload: unknown = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    const shape = payload as { error?: { code?: string; message?: string; hint?: string } } | null;
    throw new ApiError(
      response.status >= 400 && response.status < 600 ? response.status : 502,
      shape?.error?.code ?? "ENGINE_ERROR",
      shape?.error?.message ?? "The processing engine rejected the request.",
      shape?.error?.hint,
    );
  }

  return payload as T;
}

/** The browser downloads straight from the worker; only signed, short-lived URLs are handed out. */
export function withAbsoluteDownloadUrl(job: Job): Job {
  if (job.result?.downloadUrl && job.result.downloadUrl.startsWith("/")) {
    return { ...job, result: { ...job.result, downloadUrl: `${WORKER_URL}${job.result.downloadUrl}` } };
  }
  return job;
}
