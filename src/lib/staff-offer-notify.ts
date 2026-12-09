/**
 * Dispara staff_notify_offer (crear/activar).
 */

import type { SupabaseClient } from "@supabase/supabase-js";

export async function notifyOfferCreatedOrActivated(
  supabase: SupabaseClient,
  offerId: string,
) {
  const { data, error } = await supabase.rpc("staff_notify_offer", {
    p_offer_id: offerId,
  });
  if (error) throw error;
  return data as { ok?: boolean; notified?: number; skipped?: boolean };
}
