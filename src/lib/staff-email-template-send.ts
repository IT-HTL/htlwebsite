/**
 * Envío de plantillas HTML (lógica compartida API individual / masivo / reenvío).
 */

import type { SupabaseClient } from "@supabase/supabase-js";

import { sendResendEmail } from "@/lib/resend-mail";
import { getStaffEmailTemplate } from "@/lib/staff-email-templates";
import { applyStaffEmailOpenTracking } from "@/lib/staff-email-tracking-html";

export type EmailTemplateRecipientField = "email" | "corporate_email";

export type SendStaffEmailTemplateResult =
  | {
      ok: true;
      to: string;
      sendId?: string;
      resendId?: string;
      logError?: string;
    }
  | {
      ok: false;
      error: string;
    };

async function insertAndSendTemplateEmail(opts: {
  supabase: SupabaseClient;
  templateId: string;
  to: string;
  subject: string;
  htmlContent: string;
  sentBy: string;
  userId: string | null;
  recipientType: "registered" | "external";
  batchId?: string | null;
}): Promise<SendStaffEmailTemplateResult> {
  const sendId = crypto.randomUUID();
  const openToken = crypto.randomUUID();
  const queuedAt = new Date().toISOString();
  const html = applyStaffEmailOpenTracking(opts.htmlContent, openToken);

  const baseRow = {
    id: sendId,
    template_id: opts.templateId,
    user_id: opts.userId,
    recipient_type: opts.recipientType,
    batch_id: opts.batchId ?? null,
    recipient_email: opts.to,
    subject: opts.subject,
    sent_by: opts.sentBy,
    delivery_status: "queued",
    last_event: "queued",
    delivery_status_at: queuedAt,
    last_event_at: queuedAt,
  };

  const fullRow = {
    ...baseRow,
    open_token: openToken,
    open_count: 0,
    click_count: 0,
    events: [{ type: "queued", at: queuedAt, source: "poll" as const }],
  };

  const firstInsert = await opts.supabase
    .from("staff_email_template_sends")
    .insert(fullRow);
  if (firstInsert.error) {
    const fallback = await opts.supabase
      .from("staff_email_template_sends")
      .insert(baseRow);
    if (fallback.error) {
      return { ok: false, error: fallback.error.message.slice(0, 500) };
    }
  }

  let resendId: string | undefined;
  try {
    const result = await sendResendEmail({
      to: opts.to,
      subject: opts.subject,
      html,
    });
    if (!result.sent) {
      await opts.supabase
        .from("staff_email_template_sends")
        .update({
          delivery_status: "failed",
          last_event: "failed",
          failure_reason: result.reason,
        })
        .eq("id", sendId);
      return { ok: false, error: result.reason };
    }
    resendId = result.id;
  } catch (e) {
    const message =
      e instanceof Error ? e.message.slice(0, 500) : "resend_failed";
    await opts.supabase
      .from("staff_email_template_sends")
      .update({
        delivery_status: "failed",
        last_event: "failed",
        failure_reason: message,
      })
      .eq("id", sendId);
    return { ok: false, error: message };
  }

  const sentAt = new Date().toISOString();
  const sentCore = {
    resend_id: resendId ?? null,
    delivery_status: "sent",
    last_event: "sent",
    delivery_status_at: sentAt,
    last_event_at: sentAt,
  };
  const firstUpdate = await opts.supabase
    .from("staff_email_template_sends")
    .update({
      ...sentCore,
      events: [
        { type: "queued", at: queuedAt, source: "poll" },
        { type: "sent", at: sentAt, source: "poll" },
      ],
    })
    .eq("id", sendId);
  let logError = firstUpdate.error?.message;
  if (firstUpdate.error) {
    const fallback = await opts.supabase
      .from("staff_email_template_sends")
      .update(sentCore)
      .eq("id", sendId);
    logError = fallback.error?.message;
  }

  return {
    ok: true,
    to: opts.to,
    sendId,
    resendId,
    logError,
  };
}

export async function sendStaffEmailTemplate(opts: {
  supabase: SupabaseClient;
  templateId: string;
  userId: string;
  sentBy: string;
  subjectOverride?: string;
  recipientField?: EmailTemplateRecipientField;
  /** Reenvío: correo exacto (debe coincidir con el perfil). */
  recipientEmail?: string;
  batchId?: string | null;
}): Promise<SendStaffEmailTemplateResult> {
  const template = await getStaffEmailTemplate(opts.supabase, opts.templateId);
  if (!template) {
    return { ok: false, error: "template_not_found" };
  }

  const { data: profile, error: profileError } = await opts.supabase
    .from("profiles")
    .select("email, corporate_email")
    .eq("id", opts.userId)
    .maybeSingle();
  if (profileError || !profile) {
    return { ok: false, error: "user_not_found" };
  }

  let to = "";
  if (opts.recipientEmail?.trim()) {
    const explicit = opts.recipientEmail.trim().toLowerCase();
    const account = (profile.email ?? "").trim().toLowerCase();
    const corporate = (profile.corporate_email ?? "").trim().toLowerCase();
    if (explicit !== account && explicit !== corporate) {
      return { ok: false, error: "recipient_email_mismatch" };
    }
    to = opts.recipientEmail.trim();
  } else {
    const field =
      opts.recipientField === "corporate_email" ? "corporate_email" : "email";
    to = (profile[field] ?? "").trim();
  }

  if (!to || !to.includes("@")) {
    return { ok: false, error: "recipient_email_missing" };
  }

  const subject = opts.subjectOverride?.trim() || template.subject;

  return insertAndSendTemplateEmail({
    supabase: opts.supabase,
    templateId: opts.templateId,
    to,
    subject,
    htmlContent: template.html_content,
    sentBy: opts.sentBy,
    userId: opts.userId,
    recipientType: "registered",
    batchId: opts.batchId ?? null,
  });
}

/** Correo a destinatario sin cuenta registrada. */
export async function sendStaffEmailTemplateExternal(opts: {
  supabase: SupabaseClient;
  templateId: string;
  to: string;
  sentBy: string;
  subjectOverride?: string;
  batchId?: string | null;
}): Promise<SendStaffEmailTemplateResult> {
  const template = await getStaffEmailTemplate(opts.supabase, opts.templateId);
  if (!template) {
    return { ok: false, error: "template_not_found" };
  }

  const to = opts.to.trim().toLowerCase();
  if (!to || !to.includes("@")) {
    return { ok: false, error: "invalid_email" };
  }

  const subject = opts.subjectOverride?.trim() || template.subject;

  return insertAndSendTemplateEmail({
    supabase: opts.supabase,
    templateId: opts.templateId,
    to,
    subject,
    htmlContent: template.html_content,
    sentBy: opts.sentBy,
    userId: null,
    recipientType: "external",
    batchId: opts.batchId ?? null,
  });
}

export function maskStaffEmail(email: string) {
  return email.replace(/(.{2}).+(@.+)/, "$1***$2");
}
