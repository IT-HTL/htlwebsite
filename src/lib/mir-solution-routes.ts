import type { Locale } from "@/data/navigation";

/** Accesorios MiR250 oficiales. */
export const MIR_ACCESSORY_PAGE_SLUGS = [
  "mir-250-shelf-carrier",
  "mir-250-hook",
] as const;

/** Infraestructura de flota (carga y software). */
export const MIR_INFRA_PAGE_SLUGS = [
  "mir-charge-48v",
  "mir-fleet",
] as const;

/** Variantes Pallet Lift / Shelf Lift. */
export const MIR_PALLET_LIFT_PAGE_SLUGS = [
  "mir-600-pallet-lift",
  "mir-600-eu-pallet-lift",
  "mir-600-shelf-lift",
  "mir-1350-pallet-lift",
  "mir-1350-eu-pallet-lift",
  "mir-1350-shelf-lift",
] as const;

/** Mobile cobots ER-FLEX / ER-MAX. */
export const MIR_MC_PAGE_SLUGS = [
  "mc250-7e",
  "mc250-12e",
  "mc250-16e",
  "mc250-15",
  "mc250-8-long",
  "mc600-20",
  "mc600-30",
] as const;

export const ALL_MIR_SOLUTION_PRODUCT_SLUGS = [
  ...MIR_ACCESSORY_PAGE_SLUGS,
  ...MIR_PALLET_LIFT_PAGE_SLUGS,
  ...MIR_INFRA_PAGE_SLUGS,
  ...MIR_MC_PAGE_SLUGS,
] as const;

export type MirSolutionProductSlug = (typeof ALL_MIR_SOLUTION_PRODUCT_SLUGS)[number];

export type MirSolutionFamily = "accessory" | "pallet-lift" | "infra" | "mc";

export function getMirSolutionFamily(slug: string): MirSolutionFamily | null {
  if ((MIR_ACCESSORY_PAGE_SLUGS as readonly string[]).includes(slug)) return "accessory";
  if ((MIR_PALLET_LIFT_PAGE_SLUGS as readonly string[]).includes(slug)) return "pallet-lift";
  if ((MIR_INFRA_PAGE_SLUGS as readonly string[]).includes(slug)) return "infra";
  if ((MIR_MC_PAGE_SLUGS as readonly string[]).includes(slug)) return "mc";
  return null;
}

export function isMirSolutionProductSlug(slug: string): slug is MirSolutionProductSlug {
  return (ALL_MIR_SOLUTION_PRODUCT_SLUGS as readonly string[]).includes(slug);
}

export function mirSolutionProductPath(
  slug: MirSolutionProductSlug,
  locale: Locale = "es",
): string {
  return locale === "en" ? `/en/productos/${slug}` : `/productos/${slug}`;
}

/** Hubs informativos bajo `/soluciones/[slug]`. */
export const SOLUCION_HUB_SLUGS = [
  "mobile-cobots",
  "pallet-lift",
  "pick-and-place",
] as const;

export type SolucionHubSlug = (typeof SOLUCION_HUB_SLUGS)[number];

export function isSolucionHubSlug(slug: string): slug is SolucionHubSlug {
  return (SOLUCION_HUB_SLUGS as readonly string[]).includes(slug);
}

export function solucionHubPath(slug: SolucionHubSlug, locale: Locale = "es"): string {
  return locale === "en" ? `/en/soluciones/${slug}` : `/soluciones/${slug}`;
}
