/**
 * GET /api/account/fiscal-constancia/download
 * Descarga el PDF descifrado; solo el dueño autenticado.
 */

import { NextResponse } from "next/server";

import { clientIpFromRequest, rateLimit } from "@/lib/api-rate-limit";
import { tooManyRequests } from "@/lib/api-request";
import { downloadFiscalConstanciaPdf } from "@/lib/fiscal-constancia-service";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

const LIMIT = 20;
const WINDOW_MS = 10 * 60 * 1000;

function safeContentDisposition(filename: string): string {
  const ascii = filename
    .replace(/[^\x20-\x7E]/g, "_")
    .replace(/["\\]/g, "_")
    .slice(0, 120);
  const fallback = ascii.endsWith(".pdf") ? ascii : "constancia.pdf";
  const encoded = encodeURIComponent(filename).slice(0, 200);
  return `attachment; filename="${fallback}"; filename*=UTF-8''${encoded}`;
}

export async function GET(request: Request) {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json(
      { ok: false, error: "supabase_not_configured" },
      { status: 503 },
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  if (!user.email_confirmed_at) {
    return NextResponse.json(
      { ok: false, error: "email_not_confirmed" },
      { status: 403 },
    );
  }

  const ip = clientIpFromRequest(request);
  const limited = rateLimit(
    `fiscal-dl:${user.id}:${ip}`,
    LIMIT,
    WINDOW_MS,
  );
  if (!limited.ok) return tooManyRequests(limited.retryAfterSec);

  const result = await downloadFiscalConstanciaPdf(user.id);
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: result.error },
      { status: result.status },
    );
  }

  const ua = request.headers.get("user-agent")?.slice(0, 220) ?? null;
  void Promise.resolve(
    supabase.rpc("log_security_event", {
      p_event_type: "fiscal_constancia_downloaded",
      p_meta: { bytes: result.buffer.length },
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
