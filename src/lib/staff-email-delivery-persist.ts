/**
 * Persiste el estado de entrega. Si faltan columnas nuevas (events/open_count),
 * guarda al menos delivery_status / last_event.
 */

import type { SupabaseClient } from "@supabase/supabase-js";

import {
  coreDeliveryPatch,
  extraDeliveryPatch,
  type StaffEmailDeliveryPatch,
} from "@/lib/staff-email-delivery";

export async function persistDeliveryPatch(
  supabase: SupabaseClient,
  id: string,
  patch: StaffEmailDeliveryPatch,
): Promise<boolean> {
  const full = { ...coreDeliveryPatch(patch), ...extraDeliveryPatch(patch) };
  const { error } = await supabase
    .from("staff_email_template_sends")
    .update(full)
    .eq("id", id);
  if (!error) return true;

  const { error: coreError } = await supabase
    .from("staff_email_template_sends")
    .update(coreDeliveryPatch(patch))
    .eq("id", id);
  return !coreError;
}
