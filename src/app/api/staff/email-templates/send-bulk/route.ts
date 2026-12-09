/**
 * POST /api/staff/email-templates/send-bulk
 * Envío masivo de una plantilla HTML a varios clientes registrados.
 */

import { NextResponse } from "next/server";

import { clientIpFromRequest, rateLimit } from "@/lib/api-rate-limit";
import { readJsonBody, tooManyRequests } from "@/lib/api-request";
import {
  maskStaffEmail,
  sendStaffEmailTemplate,
  type EmailTemplateRecipientField,
} from "@/lib/staff-email-template-send";
import { logStaffActivity } from "@/lib/staff-activity";
import { requireStaffSession } from "@/lib/staff-session";
import { createClient } from "@/lib/supabase/server";

const BULK_MAX = 50;

type BulkRecipient = {
  userId?: string;
  recipientField?: EmailTemplateRecipientField;
};

type BulkSendBody = {
  templateId?: string;
  subject?: string;
  recipients?: BulkRecipient[];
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
    `staff-email-template-bulk:${user.id}:${ip}`,
    5,
    10 * 60 * 1000,
  );
  if (!limited.ok) return tooManyRequests(limited.retryAfterSec);

  const bodyResult = await readJsonBody<BulkSendBody>(request);
  if (!bodyResult.ok) return bodyResult.response;

  const templateId =
    typeof bodyResult.data.templateId === "string"
      ? bodyResult.data.templateId.trim()
      : "";
  const subjectOverride =
    typeof bodyResult.data.subject === "string"
      ? bodyResult.data.subject.trim()
      : undefined;
  const recipients = Array.isArray(bodyResult.data.recipients)
    ? bodyResult.data.recipients
    : [];

  if (!templateId) {
    return NextResponse.json({ ok: false, error: "template_required" }, { status: 400 });
  }
  if (recipients.length === 0) {
    return NextResponse.json({ ok: false, error: "recipients_required" }, { status: 400 });
  }
  if (recipients.length > BULK_MAX) {
    return NextResponse.json(
      { ok: false, error: "bulk_limit_exceeded", limit: BULK_MAX },
      { status: 400 },
    );
  }

  const seen = new Set<string>();
  const normalized: { userId: string; recipientField: EmailTemplateRecipientField }[] =
    [];
  for (const row of recipients) {
    const userId = typeof row.userId === "string" ? row.userId.trim() : "";
    if (!userId) continue;
    const recipientField =
      row.recipientField === "corporate_email" ? "corporate_email" : "email";
    const key = `${userId}:${recipientField}`;
    if (seen.has(key)) continue;
    seen.add(key);
    normalized.push({ userId, recipientField });
  }

  if (normalized.length === 0) {
    return NextResponse.json({ ok: false, error: "recipients_required" }, { status: 400 });
  }

  const batchId = crypto.randomUUID();
  const sent: { userId: string; to: string }[] = [];
  const failed: { userId: string; error: string }[] = [];

  for (const row of normalized) {
    const result = await sendStaffEmailTemplate({
      supabase,
      templateId,
      userId: row.userId,
      sentBy: user.id,
      recipientField: row.recipientField,
      subjectOverride,
      batchId,
    });
    if (result.ok) {
      sent.push({ userId: row.userId, to: maskStaffEmail(result.to) });
    } else {
      failed.push({ userId: row.userId, error: result.error });
    }
  }

  await logStaffActivity({
    actorId: user.id,
    actionType: "email_bulk_sent",
    entityType: "email_template",
    entityId: templateId,
    summary: `Bulk: ${sent.length} enviados, ${failed.length} fallidos`,
    meta: { batchId, sentCount: sent.length, failedCount: failed.length },
  });

  return NextResponse.json({
    ok: true,
    batchId,
    sentCount: sent.length,
    failedCount: failed.length,
    sent,
    failed,
  });
}
