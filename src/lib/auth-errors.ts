/**
 * Mensajes neutros de Auth (anti-enumeración).
 */

export const LOGIN_GENERIC_ERROR_ES =
  "Correo o contraseña incorrectos. Si el problema continúa, restablece tu contraseña o reenvía la confirmación.";

export const LOGIN_GENERIC_ERROR_EN =
  "Incorrect email or password. If it continues, reset your password or resend confirmation.";

/** Errores de login que no deben revelar si el email existe o la clave falló. */
export function isCredentialAuthError(message: string): boolean {
  const m = message.toLowerCase();
  return (
    m.includes("invalid login") ||
    m.includes("invalid credentials") ||
    m.includes("invalid email or password") ||
    m.includes("email not confirmed") ||
    m.includes("user not found") ||
    m.includes("invalid_grant") ||
    m.includes("wrong password") ||
    m.includes("invalid password")
  );
}

export function mapLoginError(
  err: unknown,
  locale: "es" | "en",
): string {
  const raw = err instanceof Error ? err.message : String(err ?? "Error");
  if (isCredentialAuthError(raw)) {
    return locale === "es" ? LOGIN_GENERIC_ERROR_ES : LOGIN_GENERIC_ERROR_EN;
  }
  // Captcha / rate limit: conviene dejar el texto (no es enumeración de cuentas)
  return raw;
}
