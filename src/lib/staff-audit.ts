/**
 * Lectura de security_audit_events para staff (RLS: security_audit_select_staff).
 */

import type { SupabaseClient } from "@supabase/supabase-js";

import {
  SECURITY_AUDIT_TYPES,
  type SecurityAuditType,
} from "@/lib/security-audit";

export const STAFF_AUDIT_PAGE_SIZE = 40;
/** Tope de filas para exportación CSV (evita colgar el navegador). */
export const STAFF_AUDIT_EXPORT_MAX = 1000;

export type SecurityAuditEvent = {
  id: string;
  user_id: string | null;
  event_type: SecurityAuditType | string;
  meta: Record<string, unknown>;
  ip: string | null;
  user_agent: string | null;
  created_at: string;
};

export type StaffAuditFilters = {
  eventType?: SecurityAuditType | "all";
  q?: string;
  /** ISO date YYYY-MM-DD inclusive start */
  from?: string;
  /** ISO date YYYY-MM-DD inclusive end */
  to?: string;
  page?: number;
  /** Override page size (p. ej. export). */
  pageSize?: number;
};

export type StaffAuditListResult = {
  rows: SecurityAuditEvent[];
  count: number;
  page: number;
  pageSize: number;
};

export type AuditSeverity = "critical" | "warning" | "success" | "info";

export function auditSeverity(type: string): AuditSeverity {
  if (
    type === "login_failed" ||
    type === "sessions_revoked_global" ||
    type === "mfa_disabled" ||
    type === "staff_role_revoked"
  ) {
    return "critical";
  }
  if (
    type === "password_recovery_requested" ||
    type === "email_change_requested" ||
    type === "password_changed" ||
    type === "staff_role_granted"
  ) {
    return "warning";
  }
  if (
    type === "login_success" ||
    type === "mfa_enabled" ||
    type === "welcome_claimed"
  ) {
    return "success";
  }
  return "info";
}

export function formatAuditIp(ip: string | null | undefined, locale: "es" | "en") {
  if (!ip) return "—";
  if (ip === "::1" || ip === "127.0.0.1") {
    return locale === "es" ? "localhost" : "localhost";
  }
  return ip;
}

/** Resumen corto del user-agent (navegador / SO). */
export function summarizeUserAgent(ua: string | null | undefined): string {
  if (!ua) return "—";
  const s = ua;
  let browser = "Browser";
  if (/Edg\//i.test(s)) browser = "Edge";
  else if (/Chrome\//i.test(s) && !/Chromium/i.test(s)) browser = "Chrome";
  else if (/Firefox\//i.test(s)) browser = "Firefox";
  else if (/Safari\//i.test(s) && !/Chrome/i.test(s)) browser = "Safari";

  let os = "";
  if (/Windows/i.test(s)) os = "Windows";
  else if (/Mac OS X|Macintosh/i.test(s)) os = "macOS";
  else if (/Android/i.test(s)) os = "Android";
  else if (/iPhone|iPad/i.test(s)) os = "iOS";
  else if (/Linux/i.test(s)) os = "Linux";

  return os ? `${browser} · ${os}` : browser;
}

export async function resolveAuditUserLabels(
  supabase: SupabaseClient,
  userIds: string[],
): Promise<Record<string, { email: string; label: string }>> {
  const unique = [...new Set(userIds.filter(Boolean))];
  if (unique.length === 0) return {};
  const { data, error } = await supabase
    .from("profiles")
    .select("id, email, first_name, last_name, company_name, public_client_id")
    .in("id", unique);
  if (error || !data) return {};
  const map: Record<string, { email: string; label: string }> = {};
  for (const p of data) {
    const name = [p.first_name, p.last_name].filter(Boolean).join(" ").trim();
    map[p.id] = {
      email: p.email ?? "",
      label:
        name ||
        p.company_name ||
        p.public_client_id ||
        p.email ||
        p.id.slice(0, 8),
    };
  }
  return map;
}

export const AUDIT_TYPE_LABELS: Record<
  SecurityAuditType,
  { es: string; en: string }
> = {
  login_failed: { es: "Login fallido", en: "Login failed" },
  login_success: { es: "Login exitoso", en: "Login success" },
  signup_requested: { es: "Registro solicitado", en: "Signup requested" },
  password_changed: { es: "Contraseña cambiada", en: "Password changed" },
  password_recovery_requested: {
    es: "Recuperación de contraseña",
    en: "Password recovery",
  },
  email_change_requested: {
    es: "Cambio de email",
    en: "Email change requested",
  },
  mfa_enabled: { es: "MFA activado", en: "MFA enabled" },
  mfa_disabled: { es: "MFA desactivado", en: "MFA disabled" },
  sessions_revoked_global: {
    es: "Sesiones cerradas (global)",
    en: "Sessions revoked (global)",
  },
  welcome_claimed: { es: "Bienvenida reclamada", en: "Welcome claimed" },
  fiscal_constancia_uploaded: {
    es: "Constancia fiscal subida",
    en: "Fiscal certificate uploaded",
  },
  fiscal_constancia_downloaded: {
    es: "Constancia fiscal descargada",
    en: "Fiscal certificate downloaded",
  },
  fiscal_constancia_deleted: {
    es: "Constancia fiscal eliminada",
    en: "Fiscal certificate deleted",
  },
  staff_fiscal_constancia_downloaded: {
    es: "Staff descargó constancia fiscal",
    en: "Staff downloaded fiscal certificate",
  },
  staff_role_granted: {
    es: "Rol staff otorgado",
    en: "Staff role granted",
  },
  staff_role_revoked: {
    es: "Rol staff revocado",
    en: "Staff role revoked",
  },
};

export function auditTypeLabel(
  type: string,
  locale: "es" | "en",
): string {
  if ((SECURITY_AUDIT_TYPES as readonly string[]).includes(type)) {
    return AUDIT_TYPE_LABELS[type as SecurityAuditType][locale];
  }
  return type;
}

function sanitizeSearch(raw: string): string {
  return raw
    .trim()
    .replace(/[%_,."()\\]/g, " ")
    .replace(/\s+/g, " ")
    .slice(0, 80);
}

export async function listStaffAuditEvents(
  supabase: SupabaseClient,
  filters: StaffAuditFilters = {},
): Promise<StaffAuditListResult> {
  const page = Math.max(0, filters.page ?? 0);
  const pageSize = Math.min(
    Math.max(1, filters.pageSize ?? STAFF_AUDIT_PAGE_SIZE),
    STAFF_AUDIT_EXPORT_MAX,
  );
  const from = page * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from("security_audit_events")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (filters.eventType && filters.eventType !== "all") {
    query = query.eq("event_type", filters.eventType);
  }

  if (filters.from) {
    query = query.gte("created_at", `${filters.from}T00:00:00.000Z`);
  }
  if (filters.to) {
    query = query.lte("created_at", `${filters.to}T23:59:59.999Z`);
  }

  const q = filters.q ? sanitizeSearch(filters.q) : "";
  if (q.length >= 2) {
    const pattern = `%${q}%`;
    // ip, user_id partial, or meta cast via text search is limited —
    // filter ip and user_agent; UUID exact if looks like uuid
    const uuidLike =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        q,
      );
    if (uuidLike) {
      query = query.eq("user_id", q);
    } else {
      query = query.or(
        [`ip.ilike."${pattern}"`, `user_agent.ilike."${pattern}"`].join(","),
      );
    }
  }

  const { data, error, count } = await query;
  if (error) throw error;

  return {
    rows: (data ?? []) as SecurityAuditEvent[],
    count: count ?? 0,
    page,
    pageSize,
  };
}
