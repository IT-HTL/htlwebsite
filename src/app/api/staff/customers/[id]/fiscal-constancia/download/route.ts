/**
 * POST /api/staff/customers/[id]/fiscal-constancia/download
 * Descarga constancia: sesión staff + MFA TOTP fresco en esta petición.
 */

import { NextResponse } from "next/server";

import { clientIpFromRequest, rateLimit } from "@/lib/api-rate-limit";
import { readJsonBody, tooManyRequests } from "@/lib/api-request";
import { downloadFiscalConstanciaPdf } from "@/lib/fiscal-constancia-service";
import { verifyStaffMfaTotpStepUp } from "@/lib/staff-mfa";
import { requireStaffSession } from "@/lib/staff-session";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function safeContentDisposition(filename: string): string {
  const ascii = filename
    .replace(/[^\x20-\x7E]/g, "_")
    .replace(/["\\]/g, "_")
    .slice(0, 120);
  const fallback = ascii.endsWith(".pdf") ? ascii : "constancia.pdf";
  const encoded = encodeURIComponent(filename).slice(0, 200);
  return `attachment; filename="${fallback}"; filename*=UTF-8''${encoded}`;
}

/** GET bloqueado: exige MFA por POST. */
export async function GET() {
  return NextResponse.json(
    {
      ok: false,
      error: "method_not_allowed",
      hint: "use_post_with_mfa",
    },
    { status: 405 },
  );
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json(
      { ok: false, error: "supabase_not_configured" },
      { status: 503 },
    );
  }

  const staff = await requireStaffSession(supabase);
  if (!staff.ok) return staff.response;

  const { id: customerId } = await context.params;
  if (!UUID_RE.test(customerId)) {
    return NextResponse.json({ ok: false, error: "bad_id" }, { status: 400 });
  }

  const ip = clientIpFromRequest(request);
  const limited = rateLimit(
    `staff-fiscal-dl:${staff.user.id}:${ip}`,
    10,
    10 * 60 * 1000,
  );
  if (!limited.ok) return tooManyRequests(limited.retryAfterSec);

  const parsed = await readJsonBody<{ mfaCode?: unknown }>(request, 512);
  if (!parsed.ok) return parsed.response;

  const code =
    typeof parsed.data.mfaCode === "string" ? parsed.data.mfaCode : "";

  const mfa = await verifyStaffMfaTotpStepUp(supabase, {
    userId: staff.user.id,
    purpose: `fiscal_constancia_download:${customerId}`,
    code,
  });
  if (!mfa.ok) {
    return NextResponse.json(
      { ok: false, error: mfa.error },
      { status: mfa.status },
    );
  }

  const result = await downloadFiscalConstanciaPdf(customerId);
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: result.error },
      { status: result.status },
    );
  }

  const ua = request.headers.get("user-agent")?.slice(0, 220) ?? null;
  void Promise.resolve(
    supabase.rpc("log_security_event", {
      p_event_type: "staff_fiscal_constancia_downloaded",
      p_meta: {
        customer_id: customerId,
        bytes: result.buffer.length,
        mfa_step_up: true,
      },
      p_ip: ip,
      p_user_agent: ua,
    }),
  ).catch(() => undefined);

  return new NextResponse(new Uint8Array(result.buffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": safeContentDisposition(result.filename),
      "Content-Length": String(result.buffer.length),
      "Cache-Control": "private, no-store, no-cache, must-revalidate",
      Pragma: "no-cache",
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "Referrer-Policy": "no-referrer",
    },
  });
}
