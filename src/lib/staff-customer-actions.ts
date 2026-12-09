/**
 * Acciones staff sobre clientes — service role (profiles no editable vía RLS staff).
 */

import { createClient } from "@supabase/supabase-js";

function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function activateCustomerByStaff(
  userId: string,
): Promise<{ ok: true; email: string | null } | { ok: false; error: string }> {
  const admin = createServiceClient();
  if (!admin) return { ok: false, error: "service_not_configured" };

  const { data: profile, error: getErr } = await admin
    .from("profiles")
    .select("id, email, account_status")
    .eq("id", userId)
    .maybeSingle();

  if (getErr || !profile) return { ok: false, error: "user_not_found" };
  if (profile.account_status === "active") {
    return { ok: false, error: "already_active" };
  }

  const { error: updateErr } = await admin
    .from("profiles")
    .update({ account_status: "active", updated_at: new Date().toISOString() })
    .eq("id", userId);

  if (updateErr) return { ok: false, error: updateErr.message };
  return { ok: true, email: profile.email ?? null };
}

export async function getCustomerProfileEmail(
  userId: string,
): Promise<string | null> {
  const admin = createServiceClient();
  if (!admin) return null;
  const { data } = await admin
    .from("profiles")
    .select("email")
    .eq("id", userId)
    .maybeSingle();
  return data?.email ?? null;
}
