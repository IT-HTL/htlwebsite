/**
 * POST /api/webhooks/resend
 * Actualiza el estado de entrega de plantillas HTML con eventos de Resend.
 *
 * Configurar en Resend → Webhooks → URL:
 *   https://www.htlelectronics.com/api/webhooks/resend
 * Eventos: email.sent, email.delivered, email.delivery_delayed,
 *          email.opened, email.clicked, email.bounced, email.complained, email.failed
 * Secret: RESEND_WEBHOOK_SECRET (whsec_…)
 */

import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

import { verifyResendWebhookSignature } from "@/lib/resend-webhook";
import { persistDeliveryPatch } from "@/lib/staff-email-delivery-persist";
import {
  applyDeliveryEvent,
  parseEmailDeliveryStatus,
} from "@/lib/staff-email-delivery";

export const runtime = "nodejs";

const MAX_BODY_BYTES = 64_000;

type ResendWebhookPayload = {
  type?: string;
  created_at?: string;
  data?: {
    email_id?: string;
    bounce?: { message?: string };
    failed?: { reason?: string };
  };
};

function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function failureReasonFromPayload(
  data: ResendWebhookPayload["data"],
): string | null {
  const bounce = data?.bounce?.message?.trim();
  if (bounce) return bounce.slice(0, 500);
  const failed = data?.failed?.reason?.trim();
  if (failed) return failed.slice(0, 500);
  return null;
}

export async function GET() {
  return NextResponse.json({ ok: true, service: "resend-webhook" });
}

export async function POST(request: Request) {
  const secret = process.env.RESEND_WEBHOOK_SECRET?.trim();
  if (!secret) {
    return NextResponse.json(
      { ok: false, error: "webhook_not_configured" },
      { status: 503 },
    );
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) {
    return NextResponse.json(
      { ok: false, error: "payload_too_large" },
      { status: 413 },
    );
  }

  if (!verifyResendWebhookSignature(raw, request.headers, secret)) {
    return NextResponse.json(
      { ok: false, error: "invalid_signature" },
      { status: 401 },
    );
  }

  let payload: ResendWebhookPayload;
  try {
    payload = JSON.parse(raw) as ResendWebhookPayload;
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  const eventType =
    typeof payload.type === "string" ? payload.type.trim() : "";
  const emailId =
    typeof payload.data?.email_id === "string"
      ? payload.data.email_id.trim()
      : "";

  if (!eventType || !emailId) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const supabase = createServiceClient();
  if (!supabase) {
    return NextResponse.json(
      { ok: false, error: "supabase_not_configured" },
      { status: 503 },
    );
  }

  const { data: rows, error: lookupError } = await supabase
    .from("staff_email_template_sends")
    .select(
      "id, delivery_status, events, open_count, click_count, first_opened_at",
    )
    .eq("resend_id", emailId);

  if (lookupError) {
    return NextResponse.json(
      { ok: false, error: "lookup_failed" },
      { status: 500 },
    );
  }

  if (!rows?.length) {
    return NextResponse.json({ ok: true, matched: 0 });
  }

  const at =
    typeof payload.created_at === "string" ? payload.created_at : undefined;
  const failureReason = failureReasonFromPayload(payload.data);

  let updated = 0;
  for (const row of rows) {
    const patch = applyDeliveryEvent({
      currentStatus: parseEmailDeliveryStatus(row.delivery_status),
      event: eventType,
      at,
      source: "resend",
      events: row.events,
      openCount: row.open_count,
      clickCount: row.click_count,
      firstOpenedAt: row.first_opened_at,
      failureReason,
    });
    if (!patch) continue;
    if (await persistDeliveryPatch(supabase, row.id, patch)) updated += 1;
  }

  return NextResponse.json({ ok: true, matched: rows.length, updated });
}
