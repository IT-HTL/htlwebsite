/**
 * Auditoría operativa staff (acciones de negocio).
 */

import type { SupabaseClient } from "@supabase/supabase-js";

import { createServiceClient } from "@/lib/supabase/service-client";

export const STAFF_ACTIVITY_TYPES = [
  "offer_created",
  "offer_updated",
  "offer_activated",
  "offer_deactivated",
  "discount_code_created",
  "discount_code_updated",
  "discount_code_deactivated",
  "special_discount_created",
  "special_discount_updated",
  "special_discount_deactivated",
  "email_sent",
  "email_bulk_sent",
  "email_external_sent",
  "email_external_bulk_sent",
  "lead_received",
  "lead_status_changed",
  "lead_assigned",
  "blog_post_published",
  "blog_post_updated",
  "blog_post_archived",
  "blog_post_deleted",
  "quote_responded",
  "purchase_payment_released",
  "purchase_fulfillment_updated",
  "payment_settings_updated",
] as const;

export type StaffActivityType = (typeof STAFF_ACTIVITY_TYPES)[number];

export type StaffActivityRow = {
  id: string;
  actor_id: string | null;
  action_type: StaffActivityType | string;
  entity_type: string | null;
  entity_id: string | null;
  summary: string | null;
  meta: Record<string, unknown>;
  created_at: string;
};

export const STAFF_ACTIVITY_PAGE_SIZE = 40;

export type StaffActivityFilters = {
  actionType?: StaffActivityType | "all";
  q?: string;
  from?: string;
  to?: string;
  page?: number;
};

export const ACTIVITY_TYPE_LABELS: Record<
  StaffActivityType,
  { es: string; en: string }
> = {
  offer_created: { es: "Oferta creada", en: "Offer created" },
  offer_updated: { es: "Oferta actualizada", en: "Offer updated" },
  offer_activated: { es: "Oferta activada", en: "Offer activated" },
  offer_deactivated: { es: "Oferta desactivada", en: "Offer deactivated" },
  discount_code_created: { es: "Código creado", en: "Code created" },
  discount_code_updated: { es: "Código actualizado", en: "Code updated" },
  discount_code_deactivated: {
    es: "Código desactivado",
    en: "Code deactivated",
  },
  special_discount_created: {
    es: "Especial creado",
    en: "Special discount created",
  },
  special_discount_updated: {
    es: "Especial actualizado",
    en: "Special discount updated",
  },
  special_discount_deactivated: {
    es: "Especial desactivado",
    en: "Special discount deactivated",
  },
  email_sent: { es: "Correo enviado", en: "Email sent" },
  email_bulk_sent: { es: "Envío masivo", en: "Bulk email sent" },
  email_external_sent: { es: "Correo externo", en: "External email sent" },
  email_external_bulk_sent: {
    es: "Envío externo masivo",
    en: "External bulk email sent",
  },
  lead_received: { es: "Lead recibido", en: "Lead received" },
  lead_status_changed: { es: "Lead actualizado", en: "Lead status changed" },
  lead_assigned: { es: "Lead asignado", en: "Lead assigned" },
  blog_post_published: { es: "Blog publicado", en: "Blog post published" },
  blog_post_updated: { es: "Blog actualizado", en: "Blog post updated" },
  blog_post_archived: { es: "Blog archivado", en: "Blog post archived" },
  blog_post_deleted: { es: "Blog eliminado", en: "Blog post deleted" },
  quote_responded: { es: "Cotización atendida", en: "Quote answered" },
  purchase_payment_released: { es: "Pago confirmado", en: "Payment confirmed" },
  purchase_fulfillment_updated: {
    es: "Recorrido de compra",
    en: "Purchase journey updated",
  },
  payment_settings_updated: {
    es: "Datos de transferencia",
    en: "Transfer details updated",
  },
};

export function isStaffActivityType(v: unknown): v is StaffActivityType {
  return (
    typeof v === "string" &&
    (STAFF_ACTIVITY_TYPES as readonly string[]).includes(v)
  );
}

export type StaffActivityInput = {
  actorId?: string | null;
  actionType: StaffActivityType;
  entityType?: string | null;
  entityId?: string | null;
  summary?: string | null;
  meta?: Record<string, unknown>;
};

/** Solo servidor (service role). */
export async function logStaffActivity(
  input: StaffActivityInput,
): Promise<void> {
  const admin = createServiceClient();
  if (!admin) {
    console.warn("[logStaffActivity] service client unavailable");
    return;
  }

  const meta = input.meta ?? {};
  const metaSize = JSON.stringify(meta).length;
  const safeMeta = metaSize > 4096 ? {} : meta;

  const { error } = await admin.from("staff_activity_log").insert({
    actor_id: input.actorId ?? null,
    action_type: input.actionType,
    entity_type: input.entityType?.slice(0, 64) ?? null,
    entity_id: input.entityId?.slice(0, 120) ?? null,
    summary: input.summary?.trim().slice(0, 500) ?? null,
    meta: safeMeta,
  });

  if (error) {
    console.error("[logStaffActivity]", error);
  }
}

export async function listStaffActivity(
  supabase: SupabaseClient,
  filters: StaffActivityFilters = {},
): Promise<{
  rows: StaffActivityRow[];
  count: number;
  page: number;
  pageSize: number;
}> {
  const page = Math.max(0, filters.page ?? 0);
  const pageSize = STAFF_ACTIVITY_PAGE_SIZE;
  const from = page * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from("staff_activity_log")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (filters.actionType && filters.actionType !== "all") {
    query = query.eq("action_type", filters.actionType);
  }
  if (filters.from) {
    query = query.gte("created_at", `${filters.from}T00:00:00.000Z`);
  }
  if (filters.to) {
    query = query.lte("created_at", `${filters.to}T23:59:59.999Z`);
  }

  const q = filters.q?.trim();
  if (q && q.length >= 2) {
    const safe = q.replace(/[%_,."()\\]/g, " ").trim();
    if (safe) {
      query = query.or(
        `summary.ilike.%${safe}%,entity_id.ilike.%${safe}%,action_type.ilike.%${safe}%`,
      );
    }
  }

  const { data, error, count } = await query;
  if (error) throw error;

  return {
    rows: (data ?? []) as StaffActivityRow[],
    count: count ?? 0,
    page,
    pageSize,
  };
}
