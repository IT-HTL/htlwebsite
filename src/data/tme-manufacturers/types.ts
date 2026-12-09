import type { Locale } from "@/data/navigation";

export const tmeManufacturerBasePath =
  "/electronic-components/tme/manufacturers" as const;

/**
 * Contenido editorial de una landing de fabricante TME.
 * Un archivo por manufacturer en `src/data/tme-manufacturers/`.
 */
export type TmeManufacturerPageContent<S extends string = string> = {
  slug: S;
  /** Nombre canónico para resolver el fabricante en la API TME. */
  tmeSearchName: string;
  /** Alias normalizados (lowercase) para enlazar desde `product.brand`. */
  brandAliases: readonly string[];
  displayName: string;
  logoSrc: string;
  /** Acento de marca para el hero (hex), alineado a `TmeHeroVisual`. */
  heroAccent?: string;
  website?: string;
  seo: {
    title: Record<Locale, string>;
    description: Record<Locale, string>;
  };
  eyebrow: Record<Locale, string>;
  headline: Record<Locale, string>;
  subhead: Record<Locale, string>;
  intro: Record<Locale, string>;
  highlights: readonly Record<Locale, string>[];
  aboutTitle: Record<Locale, string>;
  aboutBody: Record<Locale, string>;
  strengthsTitle: Record<Locale, string>;
  strengths: readonly {
    title: Record<Locale, string>;
    body: Record<Locale, string>;
  }[];
  categoriesTitle: Record<Locale, string>;
  categoriesLead: Record<Locale, string>;
  popularTitle: Record<Locale, string>;
  popularLead: Record<Locale, string>;
  browseCategoryCta: Record<Locale, string>;
  viewAllCatalogCta: Record<Locale, string>;
  catalogTitle: Record<Locale, string>;
  catalogLead: Record<Locale, string>;
  loadCatalogCta: Record<Locale, string>;
  searchPlaceholder: Record<Locale, string>;
  backCatalog: Record<Locale, string>;
  viewProducts: Record<Locale, string>;
};
