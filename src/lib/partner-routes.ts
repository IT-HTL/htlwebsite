/** Slugs de partners con landing informativa (`PartnerBrandPage`). */
export const PARTNER_BRAND_SLUGS = [
  "teradyne-robotics",
  "robotiq",
  "wheel-me",
] as const;

/** Marcas retiradas del portafolio — responden 410 Gone (no 301 a inicio). */
export const GONE_PARTNER_SLUGS = ["inbolt"] as const;

export const GONE_PARTNER_PATHS = [
  ...GONE_PARTNER_SLUGS.flatMap((slug) => [
    `/partners/${slug}`,
    `/en/partners/${slug}`,
  ]),
] as const;

export function isGonePartnerSlug(slug: string): boolean {
  return (GONE_PARTNER_SLUGS as readonly string[]).includes(slug);
}

export type PartnerBrandSlug = (typeof PARTNER_BRAND_SLUGS)[number];

/** Slugs con catálogo de robots (`RobotShowcase`). */
export const PARTNER_CATALOG_SLUGS = ["mir", "universal-robots"] as const;

export type PartnerCatalogSlug = (typeof PARTNER_CATALOG_SLUGS)[number];

export const ALL_PARTNER_SLUGS = [
  ...PARTNER_BRAND_SLUGS,
  ...PARTNER_CATALOG_SLUGS,
] as const;

export function isPartnerBrandSlug(slug: string): slug is PartnerBrandSlug {
  return (PARTNER_BRAND_SLUGS as readonly string[]).includes(slug);
}

export function isPartnerCatalogSlug(slug: string): slug is PartnerCatalogSlug {
  return (PARTNER_CATALOG_SLUGS as readonly string[]).includes(slug);
}
