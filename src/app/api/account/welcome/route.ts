/**
 * POST /api/account/welcome
 * Crea notificación de bienvenida (una vez) y envía correo HTL vía Resend
 * cuando aplica (registro email confirmado u OAuth con perfil completo).
 */

import { NextResponse } from "next/server";

import { clientIpFromRequest, rateLimit } from "@/lib/api-rate-limit";
import { tooManyRequests } from "@/lib/api-request";
import { createClient } from "@/lib/supabase/server";
import {
  claimWelcomeOnboarding,
  sendWelcomeEmailViaResend,
} from "@/lib/welcome-onboarding";
import { isProfileComplete, type Profile } from "@/types/user-management";

/** 5 intentos / 10 min por usuario+IP */
const LIMIT = 5;
const WINDOW_MS = 10 * 60 * 1000;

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
  if (!user?.email) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  if (!user.email_confirmed_at) {
    return NextResponse.json(
      { ok: false, error: "email_not_confirmed" },
      { status: 403 },
    );
  }

  const ip = clientIpFromRequest(request);
  const limited = rateLimit(`welcome:${user.id}:${ip}`, LIMIT, WINDOW_MS);
  if (!limited.ok) {
    return tooManyRequests(limited.retryAfterSec);
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (!isProfileComplete(profile as Profile | null)) {
    return NextResponse.json(
      { ok: false, error: "profile_incomplete" },
      { status: 400 },
    );
  }

  const claim = await claimWelcomeOnboarding(supabase);
  if (!claim.ok) {
    return NextResponse.json(claim, { status: 400 });
  }

  if (!claim.already) {
    const ua = request.headers.get("user-agent")?.slice(0, 220) ?? null;
    void Promise.resolve(
      supabase.rpc("log_security_event", {
        p_event_type: "welcome_claimed",
        p_meta: {},
        p_ip: ip,
        p_user_agent: ua,
      }),
    ).catch(() => undefined);
  }

  let emailSent = false;
  if (claim.send_email) {
    try {
      const result = await sendWelcomeEmailViaResend(user.email);
      emailSent = result.sent;
    } catch (err) {
      console.error("[welcome] email failed", err);
    }
  }

  return NextResponse.json({
    ok: true,
    already: Boolean(claim.already),
    emailSent,
  });
}
