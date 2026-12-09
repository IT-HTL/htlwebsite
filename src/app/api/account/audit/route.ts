/**
 * POST /api/account/audit
 * Registra eventos de seguridad (rate limited). login_failed permite anon.
 */

import { NextResponse } from "next/server";

import { clientIpFromRequest, rateLimit } from "@/lib/api-rate-limit";
import {
  asNonEmptyString,
  readJsonBody,
  tooManyRequests,
} from "@/lib/api-request";
import {
  isSecurityAuditType,
  type SecurityAuditType,
} from "@/lib/security-audit";
import { createClient } from "@/lib/supabase/server";

const ANON_TYPES = new Set<SecurityAuditType>([
  "login_failed",
  "password_recovery_requested",
  "signup_requested",
]);

/** Solo se registran desde las APIs de constancia / staff, no desde el cliente genérico. */
const SERVER_ONLY_TYPES = new Set<SecurityAuditType>([
  "fiscal_constancia_uploaded",
  "fiscal_constancia_downloaded",
  "fiscal_constancia_deleted",
  "staff_fiscal_constancia_downloaded",
]);

export async function POST(request: Request) {
  const ip = clientIpFromRequest(request);
  const limited = rateLimit(`audit:${ip}`, 40, 10 * 60 * 1000);
  if (!limited.ok) {
    return tooManyRequests(limited.retryAfterSec);
  }

  const parsed = await readJsonBody<{
    type?: unknown;
    meta?: unknown;
  }>(request, 2_048);
  if (!parsed.ok) return parsed.response;

  if (!isSecurityAuditType(parsed.data.type)) {
    return NextResponse.json({ ok: false, error: "invalid_type" }, { status: 400 });
  }
  const type = parsed.data.type;

  if (SERVER_ONLY_TYPES.has(type)) {
    return NextResponse.json({ ok: false, error: "forbidden_type" }, { status: 403 });
  }

  let meta: Record<string, unknown> = {};
  if (parsed.data.meta && typeof parsed.data.meta === "object" && !Array.isArray(parsed.data.meta)) {
    meta = parsed.data.meta as Record<string, unknown>;
  }

  // Sanitizar meta: no guardar contraseñas / tokens
  delete meta.password;
  delete meta.token;
  delete meta.access_token;
  delete meta.refresh_token;
  if (typeof meta.email === "string") {
    // Solo dominio (anti-PII en fallos)
    const at = meta.email.indexOf("@");
    meta.email_domain =
      at > 0 ? meta.email.slice(at + 1).toLowerCase().slice(0, 80) : "unknown";
    delete meta.email;
  }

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

  if (!user && !ANON_TYPES.has(type)) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  const ua = asNonEmptyString(request.headers.get("user-agent"), 220);

  const { data, error } = await supabase.rpc("log_security_event", {
    p_event_type: type,
    p_meta: meta,
    p_ip: ip,
    p_user_agent: ua,
  });

  if (error) {
    console.error("[audit]", error.message);
    return NextResponse.json({ ok: false, error: "log_failed" }, { status: 500 });
  }

  return NextResponse.json(data ?? { ok: true });
}
