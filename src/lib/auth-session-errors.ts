/**
 * Errores de sesión Auth que requieren cerrar sesión local y volver a entrar.
 */

export function isAuthUserMissingError(err: unknown): boolean {
  const msg =
    err && typeof err === "object" && "message" in err
      ? String((err as { message?: unknown }).message ?? "")
      : err instanceof Error
        ? err.message
        : typeof err === "string"
          ? err
          : "";
  const code =
    err && typeof err === "object" && "code" in err
      ? String((err as { code?: unknown }).code ?? "")
      : "";

  return (
    code === "user_not_found" ||
    /User from sub claim in JWT does not exist/i.test(msg) ||
    /user_not_found/i.test(msg)
  );
}

export function authUserMissingMessage(locale: "es" | "en"): string {
  return locale === "es"
    ? "Tu sesión ya no es válida en este proyecto (el usuario del token no existe). Cierra sesión, vuelve a entrar y activa MFA de nuevo."
    : "Your session is no longer valid on this project (the token user does not exist). Sign out, sign in again, and re-enable MFA.";
}
