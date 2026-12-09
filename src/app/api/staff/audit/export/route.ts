/**
 * POST /api/staff/audit/export
 * Excel (.xlsx) de auditoría — admin + MFA TOTP fresco en cada descarga.
 */

import { NextResponse } from "next/server";

import { clientIpFromRequest, rateLimit } from "@/lib/api-rate-limit";
import { readJsonBody, tooManyRequests } from "@/lib/api-request";
import { SECURITY_AUDIT_TYPES } from "@/lib/security-audit";
import { buildStaffAuditXlsxBuffer } from "@/lib/staff-audit-excel";
import {
  listStaffAuditEvents,
  resolveAuditUserLabels,
  STAFF_AUDIT_EXPORT_MAX,
} from "@/lib/staff-audit";
import { requireStaffSession } from "@/lib/staff-session";
import { createClient } from "@/lib/supabase/server";

type ExportBody = {
  code?: string;
  type?: string;
  q?: string;
  from?: string;
  to?: string;
  locale?: string;
  tech?: boolean;
};

export async function GET() {
  return NextResponse.json(
    { ok: false, error: "method_not_allowed", hint: "use_post_with_mfa" },
    { status: 405 },
  );
}

export async function POST(request: Request) {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json(
      { ok: false, error: "supabase_not_configured" },
      { status: 503 },
    );
  }

  const auth = await requireStaffSession(supabase, { admin: true });
  if (!auth.ok) return auth.response;
  const { user } = auth;

  const ip = clientIpFromRequest(request);
  const limited = rateLimit(
    `staff-audit-export:${user.id}:${ip}`,
    8,
    10 * 60 * 1000,
  );
  if (!limited.ok) return tooManyRequests(limited.retryAfterSec);

  const bodyResult = await readJsonBody<ExportBody>(request);
  if (!bodyResult.ok) return bodyResult.response;

  const code = (bodyResult.data.code ?? "").trim().replace(/\s+/g, "");
  if (!/^\d{6}$/.test(code)) {
    return NextResponse.json(
      { ok: false, error: "mfa_code_required" },
      { status: 400 },
    );
  }

  const factors = await supabase.auth.mfa.listFactors();
  if (factors.error) {
    return NextResponse.json(
      { ok: false, error: factors.error.message },
      { status: 400 },
    );
  }
  const totp = factors.data.totp.find((f) => f.status === "verified");
  if (!totp) {
    return NextResponse.json(
      { ok: false, error: "mfa_not_enrolled" },
      { status: 403 },
    );
  }

  const challenge = await supabase.auth.mfa.challenge({ factorId: totp.id });
  if (challenge.error) {
    return NextResponse.json(
      { ok: false, error: challenge.error.message },
      { status: 400 },
    );
  }

  const verified = await supabase.auth.mfa.verify({
    factorId: totp.id,
    challengeId: challenge.data.id,
    code,
  });
  if (verified.error) {
    return NextResponse.json(
      { ok: false, error: "mfa_invalid" },
      { status: 401 },
    );
  }

  const type = bodyResult.data.type ?? "all";
  const q = bodyResult.data.q ?? "";
  const from = bodyResult.data.from ?? "";
  const to = bodyResult.data.to ?? "";
  const locale = bodyResult.data.locale === "en" ? "en" : "es";
  const includeTech = Boolean(bodyResult.data.tech);

  const eventType =
    type !== "all" &&
    (SECURITY_AUDIT_TYPES as readonly string[]).includes(type)
      ? (type as (typeof SECURITY_AUDIT_TYPES)[number])
      : "all";

  try {
    const result = await listStaffAuditEvents(supabase, {
      eventType,
      q,
      from: from || undefined,
      to: to || undefined,
      page: 0,
      pageSize: STAFF_AUDIT_EXPORT_MAX,
    });

    const ids = result.rows
      .map((r) => r.user_id)
      .filter((id): id is string => Boolean(id));
    const labels = await resolveAuditUserLabels(supabase, ids);

    const buffer = await buildStaffAuditXlsxBuffer(result.rows, labels, {
      locale,
      includeTech,
      exportedBy: user.email ?? user.id.slice(0, 8),
    });

    const stamp = new Date().toISOString().slice(0, 10);
    const filename = `htl-auditoria-${stamp}.xlsx`;

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
        "X-Audit-Export-Count": String(result.rows.length),
        "X-Audit-Export-Total": String(result.count),
      },
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "export_failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
