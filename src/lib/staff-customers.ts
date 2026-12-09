/**
 * Lectura de perfiles para la consola staff (RLS: profiles_select_staff).
 */

import type { SupabaseClient } from "@supabase/supabase-js";

import type {
  AccountStatus,
  ClientCategory,
  Profile,
} from "@/types/user-management";

export const STAFF_CUSTOMERS_PAGE_SIZE = 25;

export type StaffCustomerFilters = {
  q?: string;
  category?: ClientCategory | "all";
  status?: AccountStatus | "all";
  /** 0-based page index */
  page?: number;
};

export type StaffCustomerListResult = {
  rows: Profile[];
  count: number;
  page: number;
  pageSize: number;
};

/** Escapa comodines y delimitadores PostgREST en el término de búsqueda. */
function sanitizeSearch(raw: string): string {
  return raw
    .trim()
    .replace(/[%_,."()\\]/g, " ")
    .replace(/\s+/g, " ")
    .slice(0, 80);
}

export async function listStaffCustomers(
  supabase: SupabaseClient,
  filters: StaffCustomerFilters = {},
): Promise<StaffCustomerListResult> {
  const page = Math.max(0, filters.page ?? 0);
  const pageSize = STAFF_CUSTOMERS_PAGE_SIZE;
  const from = page * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from("profiles")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (filters.category && filters.category !== "all") {
    query = query.eq("category", filters.category);
  }
  if (filters.status && filters.status !== "all") {
    query = query.eq("account_status", filters.status);
  }

  const q = filters.q ? sanitizeSearch(filters.q) : "";
  if (q.length >= 2) {
    const pattern = `%${q}%`;
    query = query.or(
      [
        `email.ilike."${pattern}"`,
        `public_client_id.ilike."${pattern}"`,
        `first_name.ilike."${pattern}"`,
        `last_name.ilike."${pattern}"`,
        `company_name.ilike."${pattern}"`,
        `legal_name.ilike."${pattern}"`,
        `tax_id.ilike."${pattern}"`,
        `phone.ilike."${pattern}"`,
        `corporate_email.ilike."${pattern}"`,
      ].join(","),
    );
  }

  const { data, error, count } = await query;
  if (error) throw error;

  return {
    rows: (data ?? []) as Profile[],
    count: count ?? 0,
    page,
    pageSize,
  };
}

export async function getStaffCustomer(
  supabase: SupabaseClient,
  id: string,
): Promise<Profile | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data as Profile | null;
}
