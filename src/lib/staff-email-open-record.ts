/**
 * Marca un envío como abierto (pixel, imagen del HTML o prefetch).
 */

import { createClient } from "@supabase/supabase-js";

import { persistDeliveryPatch } from "@/lib/staff-email-delivery-persist";
import {
  applyDeliveryEvent,
  parseEmailDeliveryStatus,
} from "@/lib/staff-email-delivery";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function normalizeOpenToken(raw: string): string | null {
  const token = decodeURIComponent(raw.trim()).replace(/\.gif$/i, "");
  return UUID_RE.test(token) ? token : null;
}

export async function recordStaffEmailOpen(rawToken: string): Promise<boolean> {
  const token = normalizeOpenToken(rawToken);
  if (!token) return false;
  return applyTrackedEvent(token, "opened");
}

export async function recordStaffEmailClick(rawToken: string): Promise<boolean> {
  const token = normalizeOpenToken(rawToken);
  if (!token) return false;
  return applyTrackedEvent(token, "clicked");
}

async function applyTrackedEvent(
  token: string,
  event: "opened" | "clicked",
): Promise<boolean> {
  const supabase = createServiceClient();
  if (!supabase) return false;

  const { data: row } = await supabase
    .from("staff_email_template_sends")
    .select(
      "id, delivery_status, events, open_count, click_count, first_opened_at",
    )
    .eq("open_token", token)
    .maybeSingle();
  if (!row) return false;

  const status = parseEmailDeliveryStatus(row.delivery_status);
  if (status === "bounced" || status === "failed") return false;

  const patch = applyDeliveryEvent({
    currentStatus: status,
    event,
    source: "pixel",
    events: row.events,
    openCount: row.open_count,
    clickCount: row.click_count,
    firstOpenedAt: row.first_opened_at,
  });
  if (!patch) return false;
  return persistDeliveryPatch(supabase, row.id, patch);
}
