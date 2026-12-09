/**
 * POST /api/staff/email-templates/delivery-status
 * Consulta last_event en Resend para envíos aún en tránsito.
 */

import { NextResponse } from "next/server";

import { clientIpFromRequest, rateLimit } from "@/lib/api-rate-limit";
import { readJsonBody, tooManyRequests } from "@/lib/api-request";
import { getResendEmail } from "@/lib/resend-mail";
import { persistDeliveryPatch } from "@/lib/staff-email-delivery-persist";
import {
  applyDeliveryEvent,
  isPendingDelivery,
  parseEmailDeliveryStatus,
  shouldLookupOpenStatus,
} from "@/lib/staff-email-delivery";
import { requireStaffSession } from "@/lib/staff-session";
import { createClient } from "@/lib/supabase/server";

const REFRESH_MAX = 20;
const SKIP_RECENT_MS = 3_000;

type RefreshBody = {
  templateId?: string;
  sendId?: string;
  force?: boolean;
  includeOpens?: boolean;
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
    `staff-email-delivery-status:${user.id}:${ip}`,
    120,
    10 * 60 * 1000,
  );
  if (!limited.ok) return tooManyRequests(limited.retryAfterSec);

  const bodyResult = await readJsonBody<RefreshBody>(request);
  if (!bodyResult.ok) return bodyResult.response;

  const sendId =
    typeof bodyResult.data.sendId === "string"
      ? bodyResult.data.sendId.trim()
      : "";
  const templateId =
    typeof bodyResult.data.templateId === "string"
      ? bodyResult.data.templateId.trim()
      : "";
  if (!templateId && !sendId) {
    return NextResponse.json(
      { ok: false, error: "template_or_send_required" },
      { status: 400 },
    );
  }

  const force = bodyResult.data.force === true || Boolean(sendId);
  const includeOpens = bodyResult.data.includeOpens === true || force;

  let query = supabase
    .from("staff_email_template_sends")
    .select(
      "id, resend_id, delivery_status, last_event, delivery_checked_at, created_at, events, open_count, click_count, first_opened_at",
    )
    .not("resend_id", "is", null)
    .order("created_at", { ascending: false })
    .limit(sendId ? 1 : 40);

  if (sendId) query = query.eq("id", sendId);
  else query = query.eq("template_id", templateId);

  const { data: rows, error } = await query;

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }

  const now = Date.now();
  const pending = (rows ?? []).filter((row) => {
    const status = parseEmailDeliveryStatus(row.delivery_status);
    const pending = isPendingDelivery(status, row.last_event);
    const waitForOpen =
      includeOpens &&
      shouldLookupOpenStatus(status, row.created_at, row.last_event);
    if (force) return true;
    if (!pending && !waitForOpen) return false;
    if (!row.delivery_checked_at) return true;
    const checked = Date.parse(row.delivery_checked_at);
    if (!Number.isFinite(checked)) return true;
    return now - checked >= SKIP_RECENT_MS;
  }).slice(0, REFRESH_MAX);

  let refreshed = 0;
  for (const row of pending) {
    const resendId =
      typeof row.resend_id === "string" ? row.resend_id.trim() : "";
    if (!resendId) continue;

    const lookup = await getResendEmail(resendId);
    const checkedAt = new Date().toISOString();

    if (!lookup.ok) {
      const unavailable = lookup.reason === "not_found";
      await supabase
        .from("staff_email_template_sends")
        .update({
          delivery_checked_at: checkedAt,
          ...(unavailable ? { last_event: "unavailable" } : {}),
        })
        .eq("id", row.id);
      continue;
    }

    const patch = applyDeliveryEvent({
      currentStatus: parseEmailDeliveryStatus(row.delivery_status),
      event: lookup.lastEvent,
      source: "poll",
      events: row.events,
      openCount: row.open_count,
      clickCount: row.click_count,
      firstOpenedAt: row.first_opened_at,
    });
    if (!patch) {
      await supabase
        .from("staff_email_template_sends")
        .update({ delivery_checked_at: checkedAt })
        .eq("id", row.id);
      continue;
    }

    if (await persistDeliveryPatch(supabase, row.id, patch)) refreshed += 1;
  }

  return NextResponse.json({
    ok: true,
    checked: pending.length,
    refreshed,
  });
}
