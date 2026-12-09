import type { Locale } from "@/data/navigation";

/** Servicios bajo `/soluciones/[slug]` (menú Servicios). */
export const SERVICE_LANDING_SLUGS = [
  "paletizadores",
  "collaborative-station",
  "internal-logistics",
] as const;

export type ServiceLandingSlug = (typeof SERVICE_LANDING_SLUGS)[number];

export function isServiceLandingSlug(slug: string): slug is ServiceLandingSlug {
  return (SERVICE_LANDING_SLUGS as readonly string[]).includes(slug);
}

export function serviceLandingPath(
  slug: ServiceLandingSlug,
  locale: Locale = "es",
): string {
  return locale === "en" ? `/en/soluciones/${slug}` : `/soluciones/${slug}`;
}
