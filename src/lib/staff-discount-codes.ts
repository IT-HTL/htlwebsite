/**
 * CRUD de códigos de descuento para la consola staff.
 */

import type { SupabaseClient } from "@supabase/supabase-js";

import { assertCanDeactivatePromotions } from "@/lib/staff-permissions";
import type { DiscountCode } from "@/types/user-management";

export const STAFF_DISCOUNT_CODES_PAGE_SIZE = 25;

export type StaffDiscountCodeFilters = {
  q?: string;
  active?: "all" | "true" | "false";
  page?: number;
};

export type StaffDiscountCodeListResult = {
  rows: DiscountCode[];
  count: number;
  page: number;
  pageSize: number;
};

export type DiscountCodeWriteInput = {
  code: string;
  description: string | null;
  discount_percent: number;
  expires_at: string | null;
  active: boolean;
  max_redemptions: number | null;
};

function sanitizeSearch(raw: string): string {
  return raw
    .trim()
    .replace(/[%_,."()\\]/g, " ")
    .replace(/\s+/g, " ")
    .slice(0, 80);
}

/** Normaliza al formato que acepta redeem_discount_code. */
export function normalizeDiscountCode(raw: string): string {
  return raw.trim().toUpperCase();
}

export function validateDiscountCodeInput(
  input: DiscountCodeWriteInput,
): string | null {
  const code = normalizeDiscountCode(input.code);
  if (code.length < 3 || code.length > 40) return "code_length";
  if (!/^[A-Z0-9_-]+$/.test(code)) return "code_format";
  if (
    !Number.isFinite(input.discount_percent) ||
    input.discount_percent <= 0 ||
    input.discount_percent > 100
  ) {
    return "discount_invalid";
  }
  if (
    input.max_redemptions != null &&
    (!Number.isInteger(input.max_redemptions) || input.max_redemptions < 1)
  ) {
    return "max_redemptions_invalid";
  }
  return null;
}

function toRow(input: DiscountCodeWriteInput) {
  return {
    code: normalizeDiscountCode(input.code),
    description: input.description?.trim() || null,
    discount_percent: input.discount_percent,
    expires_at: input.expires_at || null,
    active: input.active,
    max_redemptions: input.max_redemptions,
  };
}

export async function listStaffDiscountCodes(
  supabase: SupabaseClient,
  filters: StaffDiscountCodeFilters = {},
): Promise<StaffDiscountCodeListResult> {
  const page = Math.max(0, filters.page ?? 0);
  const pageSize = STAFF_DISCOUNT_CODES_PAGE_SIZE;
  const from = page * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from("discount_codes")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (filters.active === "true") query = query.eq("active", true);
  if (filters.active === "false") query = query.eq("active", false);

  const q = filters.q ? sanitizeSearch(filters.q) : "";
  if (q.length >= 2) {
    const pattern = `%${q}%`;
    query = query.or(
      [`code.ilike."${pattern}"`, `description.ilike."${pattern}"`].join(","),
    );
  }

  const { data, error, count } = await query;
  if (error) throw error;

  return {
    rows: (data ?? []) as DiscountCode[],
    count: count ?? 0,
    page,
    pageSize,
  };
}

export async function getStaffDiscountCode(
  supabase: SupabaseClient,
  id: string,
): Promise<DiscountCode | null> {
  const { data, error } = await supabase
    .from("discount_codes")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data as DiscountCode | null;
}

export async function countStaffDiscountRedemptions(
  supabase: SupabaseClient,
  discountCodeId: string,
): Promise<number> {
  const { count, error } = await supabase
    .from("user_discount_codes")
    .select("*", { count: "exact", head: true })
    .eq("discount_code_id", discountCodeId);
  if (error) throw error;
  return count ?? 0;
}

export async function createStaffDiscountCode(
  supabase: SupabaseClient,
  input: DiscountCodeWriteInput,
): Promise<DiscountCode> {
  const code = validateDiscountCodeInput(input);
  if (code) throw new Error(code);

  const { data, error } = await supabase
    .from("discount_codes")
    .insert(toRow(input))
    .select("*")
    .single();
  if (error) throw error;
  return data as DiscountCode;
}

export async function updateStaffDiscountCode(
  supabase: SupabaseClient,
  id: string,
  input: DiscountCodeWriteInput,
): Promise<DiscountCode> {
  const code = validateDiscountCodeInput(input);
  if (code) throw new Error(code);

  if (input.active === false) {
    const { data: existing } = await supabase
      .from("discount_codes")
      .select("active")
      .eq("id", id)
      .maybeSingle();
    if (existing?.active === true) {
      await assertCanDeactivatePromotions(supabase);
    }
  }

  const { data, error } = await supabase
    .from("discount_codes")
    .update(toRow(input))
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw error;
  return data as DiscountCode;
}

export async function setStaffDiscountCodeActive(
  supabase: SupabaseClient,
  id: string,
  active: boolean,
): Promise<DiscountCode> {
  if (!active) {
    await assertCanDeactivatePromotions(supabase);
  }

  const { data, error } = await supabase
    .from("discount_codes")
    .update({ active })
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw error;
  return data as DiscountCode;
}
