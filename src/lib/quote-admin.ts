/**
 * Destinatarios de cotizaciones (clientes → staff HTL).
 *
 * Orden de resolución:
 * 1) QUOTE_ADMIN_EMAIL (uno o varios, separados por coma/punto y coma)
 * 2) Usuarios Auth con app_metadata.role = admin|ops (si hay SERVICE_ROLE_KEY)
 * 3) CONTACT_EMAIL como último recurso
 */

import { createClient } from "@supabase/supabase-js";

import { listQuoteInboxEmails } from "@/lib/commerce-quotes";
import { CONTACT_EMAIL } from "@/lib/constants";

function parseEmailList(raw: string | undefined): string[] {
  if (!raw?.trim()) return [];
  return raw
    .split(/[,;]+/)
    .map((e) => e.trim().toLowerCase())
    .filter((e) => e.includes("@") && e.length < 180);
}

function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** Emails de staff (admin/ops) desde Auth Admin API. */
async function listStaffAuthEmails(): Promise<string[]> {
  const admin = createServiceClient();
  if (!admin) return [];

  const found = new Set<string>();
  try {
    for (let page = 1; page <= 5; page += 1) {
      const { data, error } = await admin.auth.admin.listUsers({
        page,
        perPage: 100,
      });
      if (error || !data?.users?.length) break;
      for (const user of data.users) {
        const role = user.app_metadata?.role;
        if (
          (role === "admin" || role === "ops") &&
          typeof user.email === "string" &&
          user.email.includes("@")
        ) {
          found.add(user.email.trim().toLowerCase());
        }
      }
      if (data.users.length < 100) break;
    }
  } catch (err) {
    console.error("[quote-admin] listStaffAuthEmails", err);
  }
  return Array.from(found);
}

/**
 * Lista final de destinatarios (sin duplicados).
 * Prefiere env + staff Auth; CONTACT_EMAIL solo si no hay ninguno.
 */
export async function resolveQuoteAdminEmails(): Promise<{
  emails: string[];
  sources: Array<"inbox" | "env" | "staff_auth" | "contact_fallback">;
}> {
  const sources: Array<"inbox" | "env" | "staff_auth" | "contact_fallback"> = [];
  const emails = new Set<string>();

  const fromInbox = await listQuoteInboxEmails();
  if (fromInbox.length > 0) {
    sources.push("inbox");
    fromInbox.forEach((e) => emails.add(e));
    return { emails: Array.from(emails), sources };
  }

  const fromEnv = parseEmailList(process.env.QUOTE_ADMIN_EMAIL);
  if (fromEnv.length > 0) {
    sources.push("env");
    fromEnv.forEach((e) => emails.add(e));
  }

  const fromStaff = await listStaffAuthEmails();
  if (fromStaff.length > 0) {
    sources.push("staff_auth");
    fromStaff.forEach((e) => emails.add(e));
  }

  if (emails.size === 0) {
    sources.push("contact_fallback");
    emails.add(CONTACT_EMAIL.toLowerCase());
  }

  return { emails: Array.from(emails), sources };
}

/** @deprecated usar resolveQuoteAdminEmails */
export function getQuoteAdminEmail(): string {
  const fromEnv = parseEmailList(process.env.QUOTE_ADMIN_EMAIL);
  return fromEnv[0] ?? CONTACT_EMAIL;
}
