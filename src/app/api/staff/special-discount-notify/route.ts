/**
 * POST /api/staff/special-discount-notify
 * Notificación in-app + correo Resend al asignar/activar especial.
 */

import { NextResponse } from "next/server";

import { clientIpFromRequest, rateLimit } from "@/lib/api-rate-limit";
import { readJsonBody, tooManyRequests } from "@/lib/api-request";
import { getPublicSiteOrigin } from "@/lib/auth-urls";
import { sendResendEmail } from "@/lib/resend-mail";
import { logStaffActivity } from "@/lib/staff-activity";
import { requireStaffSession } from "@/lib/staff-session";
import { buildSpecialDiscountEmailHtml } from "@/lib/special-discount-email";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json(
      { ok: false, error: "supabase_not_configured" },
      { status: 503 },
    );
  }

  const auth = await requireStaffSession(supabase);
  if (!auth.ok) return auth.response;
  const { user } = auth;

  const ip = clientIpFromRequest(request);
  const limited = rateLimit(
    `staff-special-notify:${user.id}:${ip}`,
    30,
    10 * 60 * 1000,
  );
  if (!limited.ok) return tooManyRequests(limited.retryAfterSec);

  const bodyResult = await readJsonBody<{ id?: string; locale?: string }>(
    request,
  );
  if (!bodyResult.ok) return bodyResult.response;
  const id = typeof bodyResult.data.id === "string" ? bodyResult.data.id : "";
  if (!id) {
    return NextResponse.json({ ok: false, error: "id_required" }, { status: 400 });
  }

  const { data: disc, error } = await supabase
    .from("user_special_discounts")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error || !disc) {
    return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
  }
  if (!disc.active) {
    return NextResponse.json({ ok: true, skipped: true, reason: "inactive" });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("email, corporate_email, first_name")
    .eq("id", disc.user_id)
    .maybeSingle();

  const { data: prefs } = await supabase
    .from("user_preferences")
    .select("notify_special_discounts, language")
    .eq("user_id", disc.user_id)
    .maybeSingle();

  const locale =
    bodyResult.data.locale === "en" || prefs?.language === "en" ? "en" : "es";
  const panelUrl = `${getPublicSiteOrigin()}/cuenta/panel/descuentos`;
  const title =
    locale === "es"
      ? "Descuento especial disponible"
      : "Special discount available";
  const message =
    locale === "es"
      ? `${disc.title}: ${disc.discount_percent}% — actívalo en Descuentos o en el carrito.`
      : `${disc.title}: ${disc.discount_percent}% — activate it in Discounts or in the cart.`;

  let notified = false;
  let notifyError: string | null = null;
  if (prefs?.notify_special_discounts !== false) {
    const { error: nErr } = await supabase.rpc("staff_insert_notification", {
      p_user_id: disc.user_id,
      p_type: "discount",
      p_title: title,
      p_message: message,
      p_link: "/cuenta/panel/descuentos",
    });
    notified = !nErr;
    if (nErr) notifyError = nErr.message;
  }

  const to = (profile?.email || profile?.corporate_email || "").trim();
  let emailed = false;
  let emailReason: string | null = null;

  if (!to) {
    emailReason = "no_recipient_email";
  } else {
    try {
      const mail = buildSpecialDiscountEmailHtml({
        title: disc.title,
        percent: Number(disc.discount_percent),
        description: disc.description,
        expiresAt: disc.expires_at,
        panelUrl,
        locale,
      });
      const result = await sendResendEmail({
        to,
        subject: mail.subject,
        html: mail.html,
      });
      if (result.sent) {
        emailed = true;
      } else {
        emailReason = result.reason;
      }
    } catch (e) {
      emailReason =
        e instanceof Error ? e.message.slice(0, 500) : "resend_failed";
    }
  }

  await logStaffActivity({
    actorId: user.id,
    actionType: "email_sent",
    entityType: "special_discount",
    entityId: id,
    summary: `Especial: ${disc.title}`,
    meta: { emailed, notified },
  });

  return NextResponse.json({
    ok: true,
    notified,
    notifyError,
    emailed,
    emailReason,
    to: to ? to.replace(/(.{2}).+(@.+)/, "$1***$2") : null,
  });
}
