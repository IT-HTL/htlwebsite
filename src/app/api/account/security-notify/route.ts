/**
 * POST /api/account/security-notify
 * Avisos de seguridad (requiere sesión). Tipos: password_changed | new_sign_in
 */

import { NextResponse } from "next/server";

import { clientIpFromRequest, rateLimit } from "@/lib/api-rate-limit";
import {
  asNonEmptyString,
  readJsonBody,
  tooManyRequests,
} from "@/lib/api-request";
import { getAccountLoginUrl } from "@/lib/auth-urls";
import {
  buildNewSignInEmailHtml,
  buildPasswordChangedEmailHtml,
} from "@/lib/security-emails";
import { createClient } from "@/lib/supabase/server";

type NotifyType = "password_changed" | "new_sign_in";

const LIMIT = 10;
const WINDOW_MS = 10 * 60 * 1000;

async function sendResend(opts: {
  to: string;
  subject: string;
  html: string;
}) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return { sent: false as const, reason: "missing_resend_key" as const };
  }
  const from =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    "HTL Electronics <noreply@htlelectronics.com>";
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [opts.to],
      subject: opts.subject,
      html: opts.html,
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Resend error ${res.status}: ${body}`);
  }
  return { sent: true as const };
}

export async function POST(request: Request) {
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
  if (!user?.email || user.email.length > 320) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  const ip = clientIpFromRequest(request);
  const limited = rateLimit(
    `security-notify:${user.id}:${ip}`,
    LIMIT,
    WINDOW_MS,
  );
  if (!limited.ok) {
    return tooManyRequests(limited.retryAfterSec);
  }

  const parsed = await readJsonBody<{
    type?: unknown;
    userAgent?: unknown;
  }>(request, 4_096);
  if (!parsed.ok) return parsed.response;

  const type = parsed.data.type;
  if (type !== "password_changed" && type !== "new_sign_in") {
    return NextResponse.json({ ok: false, error: "invalid_type" }, { status: 400 });
  }

  const uaFromBody = asNonEmptyString(parsed.data.userAgent, 220);
  const uaFromHeader = asNonEmptyString(
    request.headers.get("user-agent"),
    220,
  );
  const userAgent = uaFromBody ?? uaFromHeader ?? undefined;

  const loginUrl = getAccountLoginUrl();

  try {
    if ((type as NotifyType) === "password_changed") {
      const html = buildPasswordChangedEmailHtml(loginUrl);
      const result = await sendResend({
        to: user.email,
        subject: "HTL: tu contraseña fue actualizada",
        html,
      });
      return NextResponse.json({ ok: true, ...result });
    }

    const whenLabel = new Intl.DateTimeFormat("es-MX", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "America/Mexico_City",
    }).format(new Date());

    const html = buildNewSignInEmailHtml({
      loginUrl,
      whenLabel,
      userAgent,
    });
    const result = await sendResend({
      to: user.email,
      subject: "HTL: nuevo inicio de sesión en tu cuenta",
      html,
    });
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    console.error("[security-notify]", err);
    return NextResponse.json(
      { ok: false, error: "send_failed" },
      { status: 502 },
    );
  }
}
