/**
 * URLs de retorno para Auth (confirmación email + OAuth).
 * En producción siempre usa NEXT_PUBLIC_SITE_URL para que el correo
 * no apunte a localhost aunque Site URL en Supabase esté mal.
 */

const PROD_FALLBACK = "https://www.htlelectronics.com";

export function getPublicSiteOrigin(): string {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "");
  if (fromEnv) return fromEnv;
  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    if (host !== "localhost" && host !== "127.0.0.1") {
      return window.location.origin;
    }
  }
  return PROD_FALLBACK;
}

/** Callback tras confirmar correo o completar OAuth. */
export function getAuthCallbackUrl(): string {
  // Localhost: permite desarrollo OAuth/email en máquina.
  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    if (host === "localhost" || host === "127.0.0.1") {
      return `${window.location.origin}/cuenta/auth/callback`;
    }
  }
  return `${getPublicSiteOrigin()}/cuenta/auth/callback`;
}

/** Tras clic en “Restablecer contraseña” del correo de Supabase. */
export function getPasswordRecoveryRedirectUrl(): string {
  const callback = getAuthCallbackUrl();
  const next = encodeURIComponent("/cuenta/reestablecer");
  return `${callback}?next=${next}`;
}

/** Login público (enlaces de correo estáticos). */
export function getAccountLoginUrl(): string {
  return `${getPublicSiteOrigin()}/cuenta/login`;
}
