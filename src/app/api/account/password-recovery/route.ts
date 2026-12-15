/**
 * POST /api/account/password-recovery
 * Genera link de recovery (service role) y envía correo HTL vía Resend.
 * No usa el mailer de plantillas de Supabase (que en el proyecto nuevo
 * seguía mandando el cuerpo default en inglés).
 */

import { NextResponse } from "next/server";

import { clientIpFromRequest, rateLimit } from "@/lib/api-rate-limit";
import { tooManyRequests } from "@/lib/api-request";
import { getPublicSiteOrigin } from "@/lib/auth-urls";
import { loadLocalInlineImage } from "@/lib/email-inline-images";
import {
  buildPasswordRecoveryEmailHtml,
  PASSWORD_RECOVERY_SUBJECT,
} from "@/lib/password-recovery-email";
import { sendResendEmail } from "@/lib/resend-mail";
import { createServiceClient } from "@/lib/supabase/service-client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const LIMIT = 5;
const WINDOW_MS = 15 * 60 * 1000;

function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length < 180;
}

/** Respuesta uniforme (anti-enumeración). */
function okResponse() {
  return NextResponse.json({ ok: true });
}

export async function POST(request: Request) {
  const ip = clientIpFromRequest(request);
  const limited = rateLimit(`password-recovery:${ip}`, LIMIT, WINDOW_MS);
  if (!limited.ok) return tooManyRequests(limited.retryAfterSec);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return okResponse();
  }
  if (!body || typeof body !== "object") return okResponse();

  const email =
    typeof (body as { email?: unknown }).email === "string"
      ? (body as { email: string }).email.trim().toLowerCase()
      : "";
  if (!email || !isEmail(email)) return okResponse();

  const admin = createServiceClient();
  if (!admin) {
    console.error("[password-recovery] service client unavailable");
    return okResponse();
  }

  try {
    const { data, error } = await admin.auth.admin.generateLink({
      type: "recovery",
      email,
    });
    if (error || !data?.properties?.hashed_token) {
      // Usuario inexistente u otro error: misma respuesta aparente
      if (error) console.info("[password-recovery] generateLink", error.message);
      return okResponse();
    }

    const tokenHash = data.properties.hashed_token;
    const site = getPublicSiteOrigin();
    const confirmUrl =
      `${site}/cuenta/auth/confirm` +
      `?token_hash=${encodeURIComponent(tokenHash)}` +
      `&type=recovery&next=${encodeURIComponent("/cuenta/reestablecer")}`;

    const html = buildPasswordRecoveryEmailHtml(confirmUrl);
    const logo = await loadLocalInlineImage(
      "brand/email/htl-partner-logo.png",
      "htl-logo",
    );
    const sent = await sendResendEmail({
      to: email,
      subject: PASSWORD_RECOVERY_SUBJECT,
      html,
      attachments: logo
        ? [
            {
              filename: logo.filename,
              content: logo.content,
              contentId: logo.contentId,
              ...(logo.contentType ? { contentType: logo.contentType } : {}),
            },
          ]
        : undefined,
    });
    if (!sent.sent) {
      console.error("[password-recovery] resend", sent.reason);
    }
  } catch (err) {
    console.error("[password-recovery]", err);
  }

  return okResponse();
}
