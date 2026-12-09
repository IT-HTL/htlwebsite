/**
 * Textos ES/EN para el overlay de entrada / salida de sesión.
 */

export type AuthTransitionLocale = "es" | "en";

export function authEnterCopy(locale: AuthTransitionLocale) {
  return locale === "es"
    ? {
        message: "Iniciando sesión",
        submessage: "Preparando tu panel de cliente HTL…",
      }
    : {
        message: "Signing in",
        submessage: "Getting your HTL customer panel ready…",
      };
}

export function authOAuthLeaveCopy(locale: AuthTransitionLocale) {
  return locale === "es"
    ? {
        message: "Conectando",
        submessage: "Te llevamos al proveedor de forma segura…",
      }
    : {
        message: "Connecting",
        submessage: "Taking you to the provider securely…",
      };
}

export function authLeaveCopy(locale: AuthTransitionLocale) {
  return locale === "es"
    ? {
        message: "Cerrando sesión",
        submessage: "Hasta pronto. Cerrando de forma segura…",
      }
    : {
        message: "Signing out",
        submessage: "See you soon. Closing your session securely…",
      };
}

export function authIdleLeaveCopy(locale: AuthTransitionLocale) {
  return locale === "es"
    ? {
        message: "Sesión cerrada",
        submessage: "Cerramos tu sesión por inactividad…",
      }
    : {
        message: "Session ended",
        submessage: "We closed your session due to inactivity…",
      };
}

export function authStaffExpiredLeaveCopy(locale: AuthTransitionLocale) {
  return locale === "es"
    ? {
        message: "Sesión expirada",
        submessage: "La sesión de staff duró el máximo permitido. Vuelve a entrar…",
      }
    : {
        message: "Session expired",
        submessage: "Staff sessions last a limited time. Please sign in again…",
      };
}
