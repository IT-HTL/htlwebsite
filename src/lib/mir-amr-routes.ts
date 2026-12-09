import type { Locale } from "@/data/navigation";

export const MIR_AMR_PAGE_SLUGS = [
  "mir-250",
  "mir-600",
  "mir-1350",
  "mir-1200-palletjack",
] as const;

export type MirAmrPageSlug = (typeof MIR_AMR_PAGE_SLUGS)[number];

export function mirAmrProductPath(
  slug: MirAmrPageSlug,
  locale: Locale = "es",
): string {
  return locale === "en" ? `/en/productos/${slug}` : `/productos/${slug}`;
}

export function isMirAmrPageSlug(slug: string): slug is MirAmrPageSlug {
  return (MIR_AMR_PAGE_SLUGS as readonly string[]).includes(slug);
}
