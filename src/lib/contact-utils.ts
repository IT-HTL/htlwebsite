import type { Locale } from "@/data/navigation";

export const CERTIFICATION_CONTACT_INTEREST = "certificaciones" as const;

export function buildCertificationContactMessage(
  certificationTitle: string,
  locale: Locale,
  capacity?: number,
): string {
  const cupo =
    capacity && capacity > 0
      ? locale === "en"
        ? ` (${capacity} seats available)`
        : ` (cupo de ${capacity} plazas)`
      : "";
  if (locale === "en") {
    return `Hello HTL Electronics, I'm interested in getting certified in ${certificationTitle}${cupo}`;
  }
  return `Hola HTL Electronics, me interesa certificarme en ${certificationTitle}${cupo}`;
}

export function buildCertificationContactHref(
  certificationTitle: string,
  locale: Locale,
  capacity?: number,
): string {
  const base = locale === "en" ? "/en/contact" : "/contacto";
  const params = new URLSearchParams({
    interest: CERTIFICATION_CONTACT_INTEREST,
    cert: certificationTitle,
  });
  if (capacity && capacity > 0) {
    params.set("cupo", String(Math.floor(capacity)));
  }
  return `${base}?${params.toString()}`;
}
