/**
 * POST /api/staff/email-templates/send
 * Envía una plantilla HTML tal cual al correo elegido de un cliente registrado.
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

type SendBody = {
  templateId?: string;
  userId?: string;
  recipientField?: EmailTemplateRecipientField;
  recipientEmail?: string;
  subject?: string;
};

export async function GET() {
  return NextResponse.json(
    { ok: false, error: "method_not_allowed" },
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
    `staff-email-template-send:${user.id}:${ip}`,
    30,
    10 * 60 * 1000,
  );
  if (!limited.ok) return tooManyRequests(limited.retryAfterSec);

  const bodyResult = await readJsonBody<SendBody>(request);
  if (!bodyResult.ok) return bodyResult.response;

  const templateId =
    typeof bodyResult.data.templateId === "string"
      ? bodyResult.data.templateId.trim()
      : "";
  const userId =
    typeof bodyResult.data.userId === "string"
      ? bodyResult.data.userId.trim()
      : "";

  if (!templateId || !userId) {
    return NextResponse.json(
      { ok: false, error: "template_and_user_required" },
      { status: 400 },
    );
  }

  const recipientField =
    bodyResult.data.recipientField === "corporate_email"
      ? "corporate_email"
      : "email";
  const recipientEmail =
    typeof bodyResult.data.recipientEmail === "string"
      ? bodyResult.data.recipientEmail.trim()
      : undefined;
  const subjectOverride =
    typeof bodyResult.data.subject === "string"
      ? bodyResult.data.subject.trim()
      : undefined;

  const result = await sendStaffEmailTemplate({
    supabase,
    templateId,
    userId,
    sentBy: user.id,
    recipientField,
    recipientEmail,
    subjectOverride,
  });

  if (!result.ok) {
    const status =
      result.error === "template_not_found" || result.error === "user_not_found"
        ? 404
        : result.error === "recipient_email_missing" ||
            result.error === "recipient_email_mismatch"
          ? 400
          : 502;
    return NextResponse.json({ ok: false, error: result.error }, { status });
  }

  await logStaffActivity({
    actorId: user.id,
    actionType: "email_sent",
    entityType: "email_template",
    entityId: templateId,
    summary: `Correo a ${maskStaffEmail(result.to)}`,
    meta: { userId, recipientField },
  });

  return NextResponse.json({
    ok: true,
    sent: true,
    to: maskStaffEmail(result.to),
    resendId: result.resendId,
    logError: result.logError,
  });
}
