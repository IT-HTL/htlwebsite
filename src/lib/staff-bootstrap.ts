/**
 * Correos HTL que al registrarse reciben rol staff `admin` automáticamente.
 * Cualquier otra promoción queda en la UI de administración.
 */

import type { User } from "@supabase/supabase-js";

import { createServiceClient } from "@/lib/supabase/service-client";
import { getStaffRole, type StaffRole } from "@/lib/staff-role";

/** Lista canónica (minúsculas). Typo tlelec → htlelec corregido. */
export const STAFF_BOOTSTRAP_EMAILS = [
  "hleach@htlelec.com",
  "xquintero@htlelec.com",
  "kfigueroa@htlelec.com",
  "jcruz@htlelec.com",
  "lrios@htlelec.com",
  "fsanchez@htlelec.com",
] as const;

const BOOTSTRAP_SET = new Set<string>(STAFF_BOOTSTRAP_EMAILS);

export function isStaffBootstrapEmail(
  email: string | null | undefined,
): boolean {
  if (!email) return false;
  return BOOTSTRAP_SET.has(email.trim().toLowerCase());
}

/**
 * Si el correo está en la lista y aún no es staff, asigna `admin` vía service role.
 * No revoca ni cambia un rol staff ya existente (ops/admin).
 */
export async function ensureBootstrapStaffRole(
  user: User,
): Promise<{ promoted: boolean; role: StaffRole | null }> {
  const email = user.email?.trim().toLowerCase() ?? "";
  if (!isStaffBootstrapEmail(email)) {
    return { promoted: false, role: getStaffRole(user) };
  }

  const current = getStaffRole(user);
  if (current) {
    return { promoted: false, role: current };
  }

  const admin = createServiceClient();
  if (!admin) {
    return { promoted: false, role: null };
  }

  const nextMeta = {
    ...(user.app_metadata ?? {}),
    role: "admin" as const,
  };
  const { data, error } = await admin.auth.admin.updateUserById(user.id, {
    app_metadata: nextMeta,
  });
  if (error || !data.user) {
    console.error("[staff-bootstrap]", error?.message ?? "update_failed");
    return { promoted: false, role: null };
  }
  return { promoted: true, role: "admin" };
}
