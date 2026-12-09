import type { Locale } from "@/data/navigation";

export const UR_PAGE_SLUGS = [
  "ur-ur3e",
  "ur-ur7e",
  "ur-ur12e",
  "ur-ur16e",
  "ur-ur8-long",
  "ur-ur15",
  "ur-ur18",
  "ur-ur20",
  "ur-ur30",
  "ur-ur10g-1750",
  "ur-ur17g-1300",
  "ur-ur18g-950",
] as const;

export type UrPageSlug = (typeof UR_PAGE_SLUGS)[number];

export function urProductPath(slug: UrPageSlug, locale: Locale = "es"): string {
  return locale === "en" ? `/en/productos/${slug}` : `/productos/${slug}`;
}

export function isUrPageSlug(slug: string): slug is UrPageSlug {
  return (UR_PAGE_SLUGS as readonly string[]).includes(slug);
}
