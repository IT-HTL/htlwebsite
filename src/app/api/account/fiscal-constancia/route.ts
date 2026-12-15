/**
 * GET / POST / DELETE  /api/account/fiscal-constancia
 * Constancia de situación fiscal (PDF) — solo usuario autenticado.
 */

import { NextResponse } from "next/server";

import { clientIpFromRequest, rateLimit } from "@/lib/api-rate-limit";
import { tooManyRequests } from "@/lib/api-request";
import {
  deleteActiveFiscalConstancia,
  getActiveFiscalConstancia,
  uploadFiscalConstancia,
} from "@/lib/fiscal-constancia-service";
import { FISCAL_CONSTANCIA_MAX_BYTES } from "@/lib/fiscal-constancia-validate";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

const UPLOAD_LIMIT = 5;
const UPLOAD_WINDOW_MS = 60 * 60 * 1000; // 1 h
const META_LIMIT = 30;
const META_WINDOW_MS = 10 * 60 * 1000;

async function requireConfirmedUser(request: Request) {
  const supabase = await createClient();
  if (!supabase) {
    return {
      error: NextResponse.json(
        { ok: false, error: "supabase_not_configured" },
        { status: 503 },
      ),
    } as const;
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return {
      error: NextResponse.json(
        { ok: false, error: "unauthorized" },
        { status: 401 },
      ),
    } as const;
  }

  if (!user.email_confirmed_at) {
    return {
      error: NextResponse.json(
        { ok: false, error: "email_not_confirmed" },
        { status: 403 },
      ),
    } as const;
  }

  const ip = clientIpFromRequest(request);
  return { supabase, user, ip } as const;
}

function audit(
  supabase: Awaited<ReturnType<typeof createClient>>,
  eventType: string,
  meta: Record<string, unknown>,
  ip: string,
  request: Request,
) {
  if (!supabase) return;
  const ua = request.headers.get("user-agent")?.slice(0, 220) ?? null;
  void Promise.resolve(
    supabase.rpc("log_security_event", {
      p_event_type: eventType,
      p_meta: meta,
      p_ip: ip,
      p_user_agent: ua,
    }),
  ).catch(() => undefined);
}

export async function GET(request: Request) {
  try {
    const auth = await requireConfirmedUser(request);
    if ("error" in auth) return auth.error;

    const limited = rateLimit(
      `fiscal-meta:${auth.user.id}:${auth.ip}`,
      META_LIMIT,
      META_WINDOW_MS,
    );
    if (!limited.ok) return tooManyRequests(limited.retryAfterSec);

    const meta = await getActiveFiscalConstancia(auth.supabase, auth.user.id);
    return NextResponse.json({
      ok: true,
      document: meta,
    });
  } catch (err) {
    console.error("[api/account/fiscal-constancia] GET", err);
    return NextResponse.json(
      { ok: false, error: "lookup_failed" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireConfirmedUser(request);
    if ("error" in auth) return auth.error;

    const limited = rateLimit(
      `fiscal-upload:${auth.user.id}:${auth.ip}`,
      UPLOAD_LIMIT,
      UPLOAD_WINDOW_MS,
    );
    if (!limited.ok) return tooManyRequests(limited.retryAfterSec);

    const contentType = request.headers.get("content-type") || "";
    if (!contentType.toLowerCase().includes("multipart/form-data")) {
      return NextResponse.json(
        { ok: false, error: "expected_multipart" },
        { status: 400 },
      );
    }

    let form: FormData;
    try {
      form = await request.formData();
    } catch {
      return NextResponse.json(
        { ok: false, error: "invalid_form" },
        { status: 400 },
      );
    }

    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { ok: false, error: "file_required" },
        { status: 400 },
      );
    }

    if (file.size <= 0 || file.size > FISCAL_CONSTANCIA_MAX_BYTES) {
      return NextResponse.json(
        {
          ok: false,
          error:
            file.size > FISCAL_CONSTANCIA_MAX_BYTES ? "too_large" : "empty",
        },
        { status: 400 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await uploadFiscalConstancia({
      userId: auth.user.id,
      buffer,
      mimeType: file.type || "application/pdf",
      originalName: file.name || "constancia.pdf",
    });

    if (!result.ok) {
      return NextResponse.json(
        { ok: false, error: result.error },
        { status: result.status },
      );
    }

    audit(
      auth.supabase,
      "fiscal_constancia_uploaded",
      {
        doc_id: result.meta.id,
        bytes: result.meta.byteSize,
      },
      auth.ip,
      request,
    );

    return NextResponse.json({ ok: true, document: result.meta });
  } catch (err) {
    console.error("[api/account/fiscal-constancia] POST", err);
    return NextResponse.json(
      { ok: false, error: "upload_failed" },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const auth = await requireConfirmedUser(request);
    if ("error" in auth) return auth.error;

    const limited = rateLimit(
      `fiscal-delete:${auth.user.id}:${auth.ip}`,
      UPLOAD_LIMIT,
      UPLOAD_WINDOW_MS,
    );
    if (!limited.ok) return tooManyRequests(limited.retryAfterSec);

    const result = await deleteActiveFiscalConstancia(auth.user.id);
    if (!result.ok) {
      return NextResponse.json(
        { ok: false, error: result.error },
        { status: result.status },
      );
    }

    audit(
      auth.supabase,
      "fiscal_constancia_deleted",
      {},
      auth.ip,
      request,
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[api/account/fiscal-constancia] DELETE", err);
    return NextResponse.json(
      { ok: false, error: "delete_failed" },
      { status: 500 },
    );
  }
}
