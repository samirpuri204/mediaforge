import { NextResponse } from "next/server";
import { ApiError, isApiError } from "./api-error";

export function errorResponse(err: unknown): NextResponse {
  if (isApiError(err)) {
    return NextResponse.json(
      { error: { code: err.code, message: err.message, ...(err.hint ? { hint: err.hint } : {}) } },
      { status: err.status, headers: { "cache-control": "no-store" } },
    );
  }
  console.error("[api] unexpected error", err instanceof Error ? err.message : "unknown");
  return NextResponse.json(
    { error: { code: "INTERNAL", message: "Something went wrong on our side. Try again in a moment." } },
    { status: 500 },
  );
}

export async function readJson(req: Request): Promise<Record<string, unknown>> {
  try {
    const body = await req.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      throw new ApiError(400, "BAD_REQUEST", "The request body must be a JSON object.");
    }
    return body as Record<string, unknown>;
  } catch (err) {
    if (isApiError(err)) throw err;
    throw new ApiError(400, "BAD_REQUEST", "The request body must be valid JSON.");
  }
}

export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function noStore<T>(data: T, status = 200): NextResponse {
  return NextResponse.json(data, { status, headers: { "cache-control": "no-store" } });
}
