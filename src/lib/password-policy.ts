/**
 * Política de contraseña (Prioridad 1) — validación en cliente.
 * Alinear en Supabase → Auth → Providers → Email → Minimum password length = 10.
 */

export const PASSWORD_MIN_LENGTH = 10;

export type PasswordPolicyResult =
  | { ok: true }
  | { ok: false; code: "too_short" | "needs_letter" | "needs_number"; messageEs: string; messageEn: string };

export function validatePasswordPolicy(password: string): PasswordPolicyResult {
  if (password.length < PASSWORD_MIN_LENGTH) {
    return {
      ok: false,
      code: "too_short",
      messageEs: `La contraseña debe tener al menos ${PASSWORD_MIN_LENGTH} caracteres.`,
      messageEn: `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`,
    };
  }
  if (!/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/.test(password)) {
    return {
      ok: false,
      code: "needs_letter",
      messageEs: "La contraseña debe incluir al menos una letra.",
      messageEn: "Password must include at least one letter.",
    };
  }
  if (!/\d/.test(password)) {
    return {
      ok: false,
      code: "needs_number",
      messageEs: "La contraseña debe incluir al menos un número.",
      messageEn: "Password must include at least one number.",
    };
  }
  return { ok: true };
}

export function passwordPolicyHint(locale: "es" | "en") {
  return locale === "es"
    ? `Mínimo ${PASSWORD_MIN_LENGTH} caracteres, con letras y números.`
    : `At least ${PASSWORD_MIN_LENGTH} characters, with letters and numbers.`;
}
