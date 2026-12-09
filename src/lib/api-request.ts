/**
 * Helpers de validación segura para Route Handlers (Prioridad 3).
 */

import { NextResponse } from "next/server";

const DEFAULT_MAX_BODY = 4_096;

export function methodNotAllowed(allowed: string[]) {
  return NextResponse.json(
    { ok: false, error: "method_not_allowed" },
    { status: 405, headers: { Allow: allowed.join(", ") } },
  );
}

export function tooManyRequests(retryAfterSec: number) {
  return NextResponse.json(
    { ok: false, error: "rate_limited", retryAfterSec },
    {
      status: 429,
      headers: { "Retry-After": String(retryAfterSec) },
    },
  );
}

/** Lee JSON con tope de bytes; evita bodies enormes. */
export async function readJsonBody<T extends Record<string, unknown>>(
  request: Request,
  maxBytes = DEFAULT_MAX_BODY,
): Promise<
  | { ok: true; data: T }
  | { ok: false; response: NextResponse }
> {
  const contentLength = request.headers.get("content-length");
  if (contentLength && Number(contentLength) > maxBytes) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, error: "payload_too_large" },
        { status: 413 },
      ),
    };
  }

  const raw = await request.text();
  if (raw.length > maxBytes) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, error: "payload_too_large" },
        { status: 413 },
      ),
    };
  }

  if (!raw.trim()) {
    return { ok: true, data: {} as T };
  }

  try {
    const data = JSON.parse(raw) as T;
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return {
        ok: false,
        response: NextResponse.json(
          { ok: false, error: "invalid_json" },
          { status: 400 },
        ),
      };
    }
    return { ok: true, data };
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, error: "invalid_json" },
        { status: 400 },
      ),
    };
  }
}

export function asNonEmptyString(
  value: unknown,
  maxLen: number,
): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > maxLen) return null;
  return trimmed;
}
