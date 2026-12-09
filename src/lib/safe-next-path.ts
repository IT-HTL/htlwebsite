/** Rutas internas permitidas tras login / OAuth. Evita open redirects. */
export function safeInternalNext(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let value = raw.trim();
  try {
    value = decodeURIComponent(value);
  } catch {
    return null;
  }
  if (
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\") ||
    value.includes("://") ||
    value.includes("\0")
  ) {
    return null;
  }
  if (value.startsWith("/cuenta/") || value.startsWith("/admin/htl")) {
    return value.slice(0, 180);
  }
  return null;
}

export const AUTH_NEXT_COOKIE = "htl_auth_next";

export function rememberAuthNext(path: string | null) {
  if (typeof document === "undefined") return;
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  if (!path) {
    document.cookie = `${AUTH_NEXT_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax${secure}`;
    return;
  }
  document.cookie = `${AUTH_NEXT_COOKIE}=${encodeURIComponent(path)}; Path=/; Max-Age=1800; SameSite=Lax${secure}`;
}

export function readAuthNextCookie(): string | null {
  if (typeof document === "undefined") return null;
  const hit = document.cookie
    .split("; ")
    .find((part) => part.startsWith(`${AUTH_NEXT_COOKIE}=`));
  if (!hit) return null;
  return safeInternalNext(hit.slice(AUTH_NEXT_COOKIE.length + 1));
}
