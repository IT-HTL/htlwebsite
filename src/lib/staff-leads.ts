/**
 * Bandeja staff de leads / cotizaciones.
 */

import type { SupabaseClient } from "@supabase/supabase-js";

import { createServiceClient } from "@/lib/supabase/service-client";

export const STAFF_LEAD_SOURCES = ["tme_quote", "palletizer", "contact"] as const;
export type StaffLeadSource = (typeof STAFF_LEAD_SOURCES)[number];

export const STAFF_LEAD_STATUSES = ["new", "in_progress", "closed"] as const;
export type StaffLeadStatus = (typeof STAFF_LEAD_STATUSES)[number];

export type StaffLead = {
  id: string;
  source: StaffLeadSource;
  status: StaffLeadStatus;
  customer_name: string | null;
  customer_email: string | null;
  customer_phone: string | null;
  company: string | null;
  subject: string | null;
  summary: string | null;
  payload: Record<string, unknown>;
  resend_message_id: string | null;
  assigned_to: string | null;
  assigned_at: string | null;
  staff_notes: string | null;
  created_at: string;
  updated_at: string;
};

export type StaffLeadInsert = {
  source: StaffLeadSource;
  customer_name?: string | null;
  customer_email?: string | null;
  customer_phone?: string | null;
  company?: string | null;
  subject?: string | null;
  summary?: string | null;
  payload?: Record<string, unknown>;
  resend_message_id?: string | null;
};

export const STAFF_LEADS_PAGE_SIZE = 30;

export type StaffLeadFilters = {
  status?: StaffLeadStatus | "all";
  source?: StaffLeadSource | "all";
  q?: string;
  assignedTo?: string | "all" | "unassigned";
  page?: number;
};

export type StaffLeadListResult = {
  rows: StaffLead[];
  count: number;
  page: number;
  pageSize: number;
};

export const LEAD_SOURCE_LABELS: Record<
  StaffLeadSource,
  { es: string; en: string }
> = {
  tme_quote: { es: "Cotización TME", en: "TME quote" },
  palletizer: { es: "Paletizador", en: "Palletizer" },
  contact: { es: "Contacto", en: "Contact" },
};

export const LEAD_STATUS_LABELS: Record<
  StaffLeadStatus,
  { es: string; en: string }
> = {
  new: { es: "Nuevo", en: "New" },
  in_progress: { es: "En seguimiento", en: "In progress" },
  closed: { es: "Cerrado", en: "Closed" },
};

/** Inserción desde rutas públicas (service role). */
export async function insertStaffLead(
  input: StaffLeadInsert,
): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const admin = createServiceClient();
  if (!admin) return { ok: false, error: "service_unavailable" };

  const row = {
    source: input.source,
    customer_name: input.customer_name?.trim().slice(0, 160) || null,
    customer_email: input.customer_email?.trim().toLowerCase().slice(0, 180) || null,
    customer_phone: input.customer_phone?.trim().slice(0, 40) || null,
    company: input.company?.trim().slice(0, 160) || null,
    subject: input.subject?.trim().slice(0, 240) || null,
    summary: input.summary?.trim().slice(0, 2000) || null,
    payload: input.payload ?? {},
    resend_message_id: input.resend_message_id?.trim().slice(0, 120) || null,
  };

  const { data, error } = await admin
    .from("staff_leads")
    .insert(row)
    .select("id")
    .single();

  if (error || !data?.id) {
    console.error("[insertStaffLead]", error);
    return { ok: false, error: "insert_failed" };
  }
  return { ok: true, id: data.id as string };
}

export async function listStaffLeads(
  supabase: SupabaseClient,
  filters: StaffLeadFilters = {},
): Promise<StaffLeadListResult> {
  const page = Math.max(0, filters.page ?? 0);
  const pageSize = STAFF_LEADS_PAGE_SIZE;
  const from = page * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from("staff_leads")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (filters.status && filters.status !== "all") {
    query = query.eq("status", filters.status);
  }
  if (filters.source && filters.source !== "all") {
    query = query.eq("source", filters.source);
  }
  if (filters.assignedTo === "unassigned") {
    query = query.is("assigned_to", null);
  } else if (filters.assignedTo && filters.assignedTo !== "all") {
    query = query.eq("assigned_to", filters.assignedTo);
  }

  const q = filters.q?.trim();
  if (q && q.length >= 2) {
    const safe = q.replace(/[%_,."()\\]/g, " ").trim();
    if (safe) {
      query = query.or(
        `customer_name.ilike.%${safe}%,customer_email.ilike.%${safe}%,company.ilike.%${safe}%,subject.ilike.%${safe}%`,
      );
    }
  }

  const { data, error, count } = await query;
  if (error) throw error;

  return {
    rows: (data ?? []) as StaffLead[],
    count: count ?? 0,
    page,
    pageSize,
  };
}

export async function updateStaffLead(
  supabase: SupabaseClient,
  id: string,
  patch: {
    status?: StaffLeadStatus;
    assigned_to?: string | null;
    staff_notes?: string | null;
  },
): Promise<StaffLead> {
  const updates: Record<string, unknown> = {};
  if (patch.status !== undefined) updates.status = patch.status;
  if (patch.staff_notes !== undefined) {
    updates.staff_notes = patch.staff_notes?.trim().slice(0, 4000) || null;
  }
  if (patch.assigned_to !== undefined) {
    updates.assigned_to = patch.assigned_to;
    updates.assigned_at = patch.assigned_to ? new Date().toISOString() : null;
  }

  const { data, error } = await supabase
    .from("staff_leads")
    .update(updates)
    .eq("id", id)
    .select("*")
    .single();

  if (error || !data) throw error ?? new Error("update_failed");
  return data as StaffLead;
}

export async function getStaffLeadById(
  supabase: SupabaseClient,
  id: string,
): Promise<StaffLead | null> {
  const { data, error } = await supabase
    .from("staff_leads")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return (data as StaffLead) ?? null;
}
