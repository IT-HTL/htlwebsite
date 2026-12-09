/**
 * Tipos de auditoría de seguridad (Prioridad 4).
 */

export const SECURITY_AUDIT_TYPES = [
  "login_failed",
  "login_success",
  "signup_requested",
  "password_changed",
  "password_recovery_requested",
  "email_change_requested",
  "mfa_enabled",
  "mfa_disabled",
  "sessions_revoked_global",
  "welcome_claimed",
  "fiscal_constancia_uploaded",
  "fiscal_constancia_downloaded",
  "fiscal_constancia_deleted",
  "staff_fiscal_constancia_downloaded",
  "staff_role_granted",
  "staff_role_revoked",
] as const;

export type SecurityAuditType = (typeof SECURITY_AUDIT_TYPES)[number];

export function isSecurityAuditType(value: unknown): value is SecurityAuditType {
  return (
    typeof value === "string" &&
    (SECURITY_AUDIT_TYPES as readonly string[]).includes(value)
  );
}

/** Fire-and-forget desde el navegador (IP la atribuye el API). */
export function reportSecurityAudit(
  type: SecurityAuditType,
  meta?: Record<string, unknown>,
) {
  void fetch("/api/account/audit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type, meta: meta ?? {} }),
  }).catch(() => undefined);
}
