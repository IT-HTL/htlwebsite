import type { Locale } from "@/data/navigation";
import { PARTNER_MIR_HREF, PARTNER_UR_HREF } from "@/data/navigation";
import { partnerPath } from "@/data/partner-showcase";
import {
  resolveTmeManufacturerPageByBrand,
  tmeManufacturerHref,
} from "@/data/tme-manufacturer-pages";

export type ShopBrandLanding = {
  href: string;
  label: Record<Locale, string>;
};

type PartnerBrandLanding = {
  href: string;
  displayName: string;
  brandAliases: readonly string[];
};

const partnerBrandLandings: readonly PartnerBrandLanding[] = [
  {
    href: PARTNER_UR_HREF,
    displayName: "Universal Robots",
    brandAliases: ["universal robots", "ur"],
  },
  {
    href: PARTNER_MIR_HREF,
    displayName: "MiR",
    brandAliases: ["mir", "mobile industrial robots"],
  },
];

function normalizeBrandKey(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * Resuelve la landing de marca para fichas de tienda:
 * TME (p. ej. Semikron) o partners HTL (UR / MiR).
 */
export function resolveShopBrandLanding(
  brand: string,
  locale: Locale = "es",
): ShopBrandLanding | undefined {
  const tmePage = resolveTmeManufacturerPageByBrand(brand);
  if (tmePage) {
    return {
      href: tmeManufacturerHref(tmePage.slug),
      label: tmePage.viewProducts,
    };
  }

  const key = normalizeBrandKey(brand);
  if (!key) return undefined;

  const partner = partnerBrandLandings.find((page) =>
    page.brandAliases.some((alias) => normalizeBrandKey(alias) === key),
  );
  if (!partner) return undefined;

  return {
    href: partnerPath(partner.href, locale),
    label: {
      es: `Ver productos de ${partner.displayName}`,
      en: `View ${partner.displayName} products`,
    },
  };
}
