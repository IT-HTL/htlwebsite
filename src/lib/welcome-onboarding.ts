/**
 * Onboarding de bienvenida: notificación in-app + correo Resend (idempotente).
 */

import type { SupabaseClient } from "@supabase/supabase-js";

import { loadLocalInlineImage } from "@/lib/email-inline-images";
import {
  buildWelcomeEmailHtml,
  WELCOME_EMAIL_SUBJECT,
} from "@/lib/welcome-email";
import { getAccountLoginUrl, getPublicSiteOrigin } from "@/lib/auth-urls";

type ClaimResult = {
  ok: boolean;
  already?: boolean;
  send_email?: boolean;
  error?: string;
};

export async function claimWelcomeOnboarding(supabase: SupabaseClient) {
  const { data, error } = await supabase.rpc("claim_welcome_onboarding");
  if (error) throw error;
  return (data ?? { ok: false }) as ClaimResult;
}

export async function sendWelcomeEmailViaResend(toEmail: string) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return { sent: false as const, reason: "missing_resend_key" as const };
  }

  const from =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    "HTL Electronics <noreply@htlelectronics.com>";
  const loginUrl = getAccountLoginUrl();
  const html = buildWelcomeEmailHtml(loginUrl);
  const logo = await loadLocalInlineImage("brand/email/htl-partner-logo.png", "htl-logo");
  const attachments = logo
    ? [
        {
          filename: logo.filename,
          content: logo.content,
          content_id: logo.contentId,
          ...(logo.contentType ? { content_type: logo.contentType } : {}),
        },
      ]
    : undefined;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [toEmail],
      subject: WELCOME_EMAIL_SUBJECT,
      html,
      ...(attachments ? { attachments } : {}),
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Resend error ${res.status}: ${body}`);
  }

  return { sent: true as const, site: getPublicSiteOrigin() };
}
