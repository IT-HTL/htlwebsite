/**
 * Formato de caducidad con fecha y hora para ofertas/descuentos.
 */

export function isExpired(iso: string | null | undefined): boolean {
  if (!iso) return false;
  const t = new Date(iso).getTime();
  return Number.isFinite(t) && t <= Date.now();
}

export function formatExpiryDateTime(
  iso: string | null | undefined,
  locale: "es" | "en",
  opts?: { withLabel?: boolean },
): string {
  const withLabel = opts?.withLabel !== false;
  if (!iso) {
    return locale === "es" ? "Sin vencimiento" : "No expiry";
  }
  try {
    const formatted = new Date(iso).toLocaleString(
      locale === "es" ? "es-MX" : "en-US",
      {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      },
    );
    if (!withLabel) return formatted;
    if (isExpired(iso)) {
      return locale === "es"
        ? `Caducó ${formatted}`
        : `Expired ${formatted}`;
    }
    return locale === "es" ? `Vence ${formatted}` : `Expires ${formatted}`;
  } catch {
    return iso;
  }
}
