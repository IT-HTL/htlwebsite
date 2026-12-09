/**
 * POST /api/staff/email-templates/send-external
 * Envío a correos no registrados (máx. 50 por lote, 50/día por admin).
 */

import { NextResponse } from "next/server";

import { clientIpFromRequest, rateLimit } from "@/lib/api-rate-limit";
import { readJsonBody, tooManyRequests } from "@/lib/api-request";
import {
  EXTERNAL_EMAIL_BATCH_MAX,
  EXTERNAL_EMAIL_DAILY_LIMIT,
  getExternalEmailQuota,
  parseExternalEmailList,
} from "@/lib/staff-email-external";
import { logStaffActivity } from "@/lib/staff-activity";
import {
  maskStaffEmail,
  sendStaffEmailTemplateExternal,
} from "@/lib/staff-email-template-send";
import { requireStaffSession } from "@/lib/staff-session";
import { createClient } from "@/lib/supabase/server";

type ExternalSendBody = {
  templateId?: string;
  subject?: string;
  emails?: string[];
  rawPaste?: string;
};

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
    `staff-email-template-external:${user.id}:${ip}`,
    8,
    10 * 60 * 1000,
  );
  if (!limited.ok) return tooManyRequests(limited.retryAfterSec);

  const bodyResult = await readJsonBody<ExternalSendBody>(request);
  if (!bodyResult.ok) return bodyResult.response;

  const templateId =
    typeof bodyResult.data.templateId === "string"
      ? bodyResult.data.templateId.trim()
      : "";
  const subjectOverride =
    typeof bodyResult.data.subject === "string"
      ? bodyResult.data.subject.trim()
      : undefined;

  if (!templateId) {
    return NextResponse.json(
      { ok: false, error: "template_required" },
      { status: 400 },
    );
  }

  let emails: string[] = [];
  if (Array.isArray(bodyResult.data.emails)) {
    emails = bodyResult.data.emails
      .filter((v): v is string => typeof v === "string")
      .map((v) => v.trim().toLowerCase())
      .filter((v) => v.includes("@"));
  }
  if (emails.length === 0 && typeof bodyResult.data.rawPaste === "string") {
    emails = parseExternalEmailList(bodyResult.data.rawPaste).valid;
  }

  const seen = new Set<string>();
  const normalized: string[] = [];
  for (const email of emails) {
    if (seen.has(email)) continue;
    seen.add(email);
    normalized.push(email);
  }

  if (normalized.length === 0) {
    return NextResponse.json(
      { ok: false, error: "emails_required" },
      { status: 400 },
    );
  }
  if (normalized.length > EXTERNAL_EMAIL_BATCH_MAX) {
    return NextResponse.json(
      {
        ok: false,
        error: "batch_limit_exceeded",
        limit: EXTERNAL_EMAIL_BATCH_MAX,
      },
      { status: 400 },
    );
  }

  const quota = await getExternalEmailQuota(supabase, user.id);
  if (quota.remaining <= 0) {
    return NextResponse.json(
      {
        ok: false,
        error: "daily_limit_reached",
        used: quota.used,
        limit: EXTERNAL_EMAIL_DAILY_LIMIT,
      },
      { status: 429 },
    );
  }
  if (normalized.length > quota.remaining) {
    return NextResponse.json(
      {
        ok: false,
        error: "daily_limit_exceeded",
        used: quota.used,
        limit: EXTERNAL_EMAIL_DAILY_LIMIT,
        remaining: quota.remaining,
        requested: normalized.length,
      },
      { status: 429 },
    );
  }

  const batchId = crypto.randomUUID();
  const sent: { email: string }[] = [];
  const failed: { email: string; error: string }[] = [];

  for (const email of normalized) {
    const result = await sendStaffEmailTemplateExternal({
      supabase,
      templateId,
      to: email,
      sentBy: user.id,
      subjectOverride,
      batchId,
    });
    if (result.ok) {
      sent.push({ email: maskStaffEmail(result.to) });
    } else {
      failed.push({ email: maskStaffEmail(email), error: result.error });
    }
  }

  await logStaffActivity({
    actorId: user.id,
    actionType: normalized.length > 1 ? "email_external_bulk_sent" : "email_external_sent",
    entityType: "email_template",
    entityId: templateId,
    summary:
      normalized.length > 1
        ? `Externo: ${sent.length} enviados, ${failed.length} fallidos`
        : `Externo: ${sent[0]?.email ?? normalized[0]}`,
    meta: {
      batchId,
      sentCount: sent.length,
      failedCount: failed.length,
      recipientType: "external",
    },
  });

  const quotaAfter = await getExternalEmailQuota(supabase, user.id);

  return NextResponse.json({
    ok: true,
    batchId,
    sentCount: sent.length,
    failedCount: failed.length,
    sent,
    failed,
    quota: quotaAfter,
  });
}
