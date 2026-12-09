/**
 * Roles de staff HTL (JWT app_metadata.role).
 * Valores: "ops" | "admin". Nunca en profiles editable por el cliente.
 */

import type { User } from "@supabase/supabase-js";

export type StaffRole = "ops" | "admin";

export function getStaffRole(
  user: User | null | undefined,
): StaffRole | null {
  const raw = user?.app_metadata?.role;
  if (raw === "ops" || raw === "admin") return raw;
  return null;
}

export function isStaffUser(user: User | null | undefined): boolean {
  return getStaffRole(user) !== null;
}

export function isAdminUser(user: User | null | undefined): boolean {
  return getStaffRole(user) === "admin";
}
