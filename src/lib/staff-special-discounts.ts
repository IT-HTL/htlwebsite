/**
 * CRUD de descuentos especiales (staff) + listados cliente.
 */

import type { SupabaseClient } from "@supabase/supabase-js";

import { isExpired } from "@/lib/format-expiry";
import { assertCanDeactivatePromotions } from "@/lib/staff-permissions";
import type { UserSpecialDiscount } from "@/types/user-management";

export const STAFF_SPECIALS_PAGE_SIZE = 25;

export type SpecialDiscountWriteInput = {
  user_id: string;
  title: string;
  description: string | null;
  discount_percent: number;
  expires_at: string | null;
  active: boolean;
};

export type QuoteDiscount = {
  key: string;
  kind: "code" | "special";
  id: string;
  label: string;
  percent: number;
  expires_at: string | null;
};

export type ExpiredDiscount = QuoteDiscount;

function notExpired(expiresAt: string | null | undefined) {
  return !isExpired(expiresAt);
}

export function validateSpecialInput(
  input: SpecialDiscountWriteInput,
): string | null {
  if (!input.user_id) return "user_required";
  if (!input.title.trim()) return "title_required";
  if (
    !Number.isFinite(input.discount_percent) ||
    input.discount_percent <= 0 ||
    input.discount_percent > 100
  ) {
    return "discount_invalid";
  }
  return null;
}

export async function listStaffSpecialDiscounts(
  supabase: SupabaseClient,
  filters: {
    q?: string;
    page?: number;
    active?: "all" | "true" | "false";
    userId?: string;
  } = {},
) {
  const page = Math.max(0, filters.page ?? 0);
  const pageSize = STAFF_SPECIALS_PAGE_SIZE;
  const from = page * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from("user_special_discounts")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (filters.active === "true") query = query.eq("active", true);
  if (filters.active === "false") query = query.eq("active", false);

  if (filters.userId) {
    query = query.eq("user_id", filters.userId);
  }

  const q = (filters.q ?? "").trim().slice(0, 80);
  if (q.length >= 2) {
    const pattern = `%${q.replace(/[%_,."()\\]/g, " ")}%`;
    query = query.or(
      [`title.ilike."${pattern}"`, `description.ilike."${pattern}"`].join(","),
    );
  }

  const { data, error, count } = await query;
  if (error) throw error;
  return {
    rows: (data ?? []) as UserSpecialDiscount[],
    count: count ?? 0,
    page,
    pageSize,
  };
}

export async function getStaffSpecialDiscount(
  supabase: SupabaseClient,
  id: string,
) {
  const { data, error } = await supabase
    .from("user_special_discounts")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data as UserSpecialDiscount | null;
}

export async function createStaffSpecialDiscount(
  supabase: SupabaseClient,
  input: SpecialDiscountWriteInput,
) {
  const code = validateSpecialInput(input);
  if (code) throw new Error(code);
  const { data, error } = await supabase
    .from("user_special_discounts")
    .insert({
      user_id: input.user_id,
      title: input.title.trim(),
      description: input.description?.trim() || null,
      discount_percent: input.discount_percent,
      expires_at: input.expires_at,
      active: input.active,
      activated_at: null,
    })
    .select("*")
    .single();
  if (error) throw error;
  return data as UserSpecialDiscount;
}

export async function updateStaffSpecialDiscount(
  supabase: SupabaseClient,
  id: string,
  input: SpecialDiscountWriteInput,
) {
  const code = validateSpecialInput(input);
  if (code) throw new Error(code);

  if (input.active === false) {
    const { data: existing } = await supabase
      .from("user_special_discounts")
      .select("active")
      .eq("id", id)
      .maybeSingle();
    if (existing?.active === true) {
      await assertCanDeactivatePromotions(supabase);
    }
  }

  const { data, error } = await supabase
    .from("user_special_discounts")
    .update({
      user_id: input.user_id,
      title: input.title.trim(),
      description: input.description?.trim() || null,
      discount_percent: input.discount_percent,
      expires_at: input.expires_at,
      active: input.active,
    })
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw error;
  return data as UserSpecialDiscount;
}

export async function setStaffSpecialActive(
  supabase: SupabaseClient,
  id: string,
  active: boolean,
) {
  if (!active) {
    await assertCanDeactivatePromotions(supabase);
  }

  const { data, error } = await supabase
    .from("user_special_discounts")
    .update({ active })
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw error;
  return data as UserSpecialDiscount;
}

/** Listas cliente: vigentes listos / por activar / caducados (sin acción). */
export type CustomerDiscountBundle = {
  ready: QuoteDiscount[];
  pending: UserSpecialDiscount[];
  expired: ExpiredDiscount[];
};

export async function fetchCustomerDiscountBundle(
  supabase: SupabaseClient,
  userId: string,
): Promise<CustomerDiscountBundle> {
  const [specialsRes, redeemedRes] = await Promise.all([
    supabase
      .from("user_special_discounts")
      .select("*")
      .eq("user_id", userId)
      .eq("active", true)
      .order("created_at", { ascending: false }),
    supabase
      .from("user_discount_codes")
      .select("*, discount_codes(*)")
      .eq("user_id", userId)
      .order("redeemed_at", { ascending: false }),
  ]);

  if (specialsRes.error) throw specialsRes.error;
  if (redeemedRes.error) throw redeemedRes.error;

  const specials = (specialsRes.data ?? []) as UserSpecialDiscount[];
  const ready: QuoteDiscount[] = [];
  const pending: UserSpecialDiscount[] = [];
  const expired: ExpiredDiscount[] = [];

  for (const s of specials) {
    const item: ExpiredDiscount = {
      key: `special:${s.id}`,
      kind: "special",
      id: s.id,
      label: s.title,
      percent: Number(s.discount_percent),
      expires_at: s.expires_at,
    };
    if (isExpired(s.expires_at)) {
      expired.push(item);
      continue;
    }
    if (s.activated_at) {
      ready.push(item);
    } else {
      pending.push(s);
    }
  }

  for (const r of redeemedRes.data ?? []) {
    const row = r as {
      id: string;
      discount_codes?: {
        code?: string;
        description?: string | null;
        discount_percent?: number;
        expires_at?: string | null;
        active?: boolean;
      } | null;
    };
    const dc = row.discount_codes;
    if (!dc || dc.active === false) continue;
    const item: QuoteDiscount = {
      key: `code:${row.id}`,
      kind: "code",
      id: row.id,
      label: dc.code ?? "Código",
      percent: Number(dc.discount_percent ?? 0),
      expires_at: dc.expires_at ?? null,
    };
    if (!notExpired(dc.expires_at ?? null)) {
      expired.push(item);
    } else {
      ready.push(item);
    }
  }

  return { ready, pending, expired };
}

/** Descuentos ya listos para cotizar (códigos canjeados + especiales activados). */
export async function fetchQuoteReadyDiscounts(
  supabase: SupabaseClient,
  userId: string,
): Promise<QuoteDiscount[]> {
  const bundle = await fetchCustomerDiscountBundle(supabase, userId);
  return bundle.ready;
}

/** Especiales disponibles aún no activados (solo vigentes). */
export async function fetchPendingSpecialDiscounts(
  supabase: SupabaseClient,
  userId: string,
): Promise<UserSpecialDiscount[]> {
  const bundle = await fetchCustomerDiscountBundle(supabase, userId);
  return bundle.pending;
}

export async function activateSpecialDiscount(
  supabase: SupabaseClient,
  id: string,
) {
  const { data, error } = await supabase.rpc("activate_user_special_discount", {
    p_id: id,
  });
  if (error) throw error;
  return data as {
    ok: boolean;
    already?: boolean;
    error?: string;
    discount_percent?: number;
    title?: string;
  };
}
