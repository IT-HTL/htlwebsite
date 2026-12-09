/**
 * Permisos explícitos ops vs admin en la consola staff.
 */

import type { StaffRole } from "@/lib/staff-role";
import { isAdminUser, isStaffUser } from "@/lib/staff-role";
import type { SupabaseClient, User } from "@supabase/supabase-js";

export type StaffCapability =
  | "blog_read"
  | "blog_write"
  | "blog_delete"
  | "audit_read"
  | "audit_export"
  | "leads_read"
  | "leads_update"
  | "activity_read"
  | "promotions_create"
  | "promotions_deactivate"
  | "email_templates"
  | "staff_manage";

const OPS: StaffCapability[] = [
  "blog_read",
  "blog_write",
  "blog_delete",
  "audit_read",
  "leads_read",
  "leads_update",
  "activity_read",
  "promotions_create",
];

const ADMIN_ONLY: StaffCapability[] = [
  "audit_export",
  "promotions_deactivate",
  "email_templates",
  "staff_manage",
];

const ADMIN: StaffCapability[] = [...OPS, ...ADMIN_ONLY];

export function staffCapabilities(role: StaffRole | null): Set<StaffCapability> {
  if (role === "admin") return new Set(ADMIN);
  if (role === "ops") return new Set(OPS);
  return new Set();
}

export function hasStaffCapability(
  user: User | null | undefined,
  capability: StaffCapability,
): boolean {
  if (!isStaffUser(user)) return false;
  const role = user?.app_metadata?.role;
  if (role === "admin") return ADMIN.includes(capability);
  if (role === "ops") return OPS.includes(capability);
  return false;
}

export function canExportAudit(user: User | null | undefined): boolean {
  return isAdminUser(user);
}

export function canDeactivatePromotions(user: User | null | undefined): boolean {
  return hasStaffCapability(user, "promotions_deactivate");
}

export function canUseEmailTemplates(user: User | null | undefined): boolean {
  return hasStaffCapability(user, "email_templates");
}

/** Solo admin puede desactivar ofertas, códigos y especiales. */
export async function assertCanDeactivatePromotions(
  supabase: SupabaseClient,
): Promise<void> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!canDeactivatePromotions(user)) {
    throw new Error("promotions_deactivate_forbidden");
  }
}
