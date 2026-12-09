/**
 * CRUD de ofertas para la consola staff (RLS: offers_*_staff).
 */

import type { SupabaseClient } from "@supabase/supabase-js";

import { assertCanDeactivatePromotions } from "@/lib/staff-permissions";
import type { Offer, OfferScope } from "@/types/user-management";

export const STAFF_OFFERS_PAGE_SIZE = 25;

export type StaffOfferFilters = {
  q?: string;
  scope?: OfferScope | "all";
  active?: "all" | "true" | "false";
  page?: number;
};

export type StaffOfferListResult = {
  rows: Offer[];
  count: number;
  page: number;
  pageSize: number;
};

export type OfferWriteInput = {
  title: string;
  description: string | null;
  discount_percent: number;
  scope: OfferScope;
  user_id: string | null;
  product_ref: string | null;
  expires_at: string | null;
  active: boolean;
};

function sanitizeSearch(raw: string): string {
  return raw
    .trim()
    .replace(/[%_,."()\\]/g, " ")
    .replace(/\s+/g, " ")
    .slice(0, 80);
}

export function validateOfferInput(input: OfferWriteInput): string | null {
  const title = input.title.trim();
  if (!title) return "title_required";
  if (title.length > 200) return "title_too_long";
  if (
    !Number.isFinite(input.discount_percent) ||
    input.discount_percent <= 0 ||
    input.discount_percent > 100
  ) {
    return "discount_invalid";
  }
  if (input.scope === "global" && input.user_id) {
    return "global_no_user";
  }
  if (input.scope === "personal" && !input.user_id) {
    return "personal_needs_user";
  }
  return null;
}

function toRow(input: OfferWriteInput) {
  return {
    title: input.title.trim(),
    description: input.description?.trim() || null,
    discount_percent: input.discount_percent,
    scope: input.scope,
    user_id: input.scope === "personal" ? input.user_id : null,
    product_ref: input.product_ref?.trim() || null,
    expires_at: input.expires_at || null,
    active: input.active,
  };
}

export async function listStaffOffers(
  supabase: SupabaseClient,
  filters: StaffOfferFilters = {},
): Promise<StaffOfferListResult> {
  const page = Math.max(0, filters.page ?? 0);
  const pageSize = STAFF_OFFERS_PAGE_SIZE;
  const from = page * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from("offers")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (filters.scope && filters.scope !== "all") {
    query = query.eq("scope", filters.scope);
  }
  if (filters.active === "true") query = query.eq("active", true);
  if (filters.active === "false") query = query.eq("active", false);

  const q = filters.q ? sanitizeSearch(filters.q) : "";
  if (q.length >= 2) {
    const pattern = `%${q}%`;
    query = query.or(
      [
        `title.ilike."${pattern}"`,
        `description.ilike."${pattern}"`,
        `product_ref.ilike."${pattern}"`,
      ].join(","),
    );
  }

  const { data, error, count } = await query;
  if (error) throw error;

  return {
    rows: (data ?? []) as Offer[],
    count: count ?? 0,
    page,
    pageSize,
  };
}

export async function getStaffOffer(
  supabase: SupabaseClient,
  id: string,
): Promise<Offer | null> {
  const { data, error } = await supabase
    .from("offers")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data as Offer | null;
}

export async function createStaffOffer(
  supabase: SupabaseClient,
  input: OfferWriteInput,
): Promise<Offer> {
  const code = validateOfferInput(input);
  if (code) throw new Error(code);

  const { data, error } = await supabase
    .from("offers")
    .insert(toRow(input))
    .select("*")
    .single();
  if (error) throw error;
  return data as Offer;
}

export async function updateStaffOffer(
  supabase: SupabaseClient,
  id: string,
  input: OfferWriteInput,
): Promise<Offer> {
  const code = validateOfferInput(input);
  if (code) throw new Error(code);

  if (input.active === false) {
    const { data: existing } = await supabase
      .from("offers")
      .select("active")
      .eq("id", id)
      .maybeSingle();
    if (existing?.active === true) {
      await assertCanDeactivatePromotions(supabase);
    }
  }

  const { data, error } = await supabase
    .from("offers")
    .update(toRow(input))
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw error;
  return data as Offer;
}

export async function setStaffOfferActive(
  supabase: SupabaseClient,
  id: string,
  active: boolean,
): Promise<Offer> {
  if (!active) {
    await assertCanDeactivatePromotions(supabase);
  }

  const { data, error } = await supabase
    .from("offers")
    .update({ active })
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw error;
  return data as Offer;
}
