/**
 * Registry de landings TME por fabricante.
 *
 * Cómo agregar un manufacturer nuevo:
 * 1. Crear `src/data/tme-manufacturers/<slug>.ts` (copiar ABB o Semikron).
 * 2. Importarlo y añadirlo a `tmeManufacturerPages` (orden alfabético por slug).
 * 3. Registrar el logo en `src/lib/brand-logo.ts` → `BRAND_LOCAL_LOGOS`.
 * 4. Actualizar `docs/Manufacturers_Landings.md` (hechas / por hacer + documentación).
 *
 * UI compartida: `TmeManufacturerPageClient` + ruta
 * `/electronic-components/tme/manufacturers/[slug]`.
 */

import { abbManufacturerPage } from "@/data/tme-manufacturers/abb";
import { amassManufacturerPage } from "@/data/tme-manufacturers/amass";
import { baumerManufacturerPage } from "@/data/tme-manufacturers/baumer";
import { binderManufacturerPage } from "@/data/tme-manufacturers/binder";
import { bossardManufacturerPage } from "@/data/tme-manufacturers/bossard";
import { capXxManufacturerPage } from "@/data/tme-manufacturers/cap-xx";
import { connflyManufacturerPage } from "@/data/tme-manufacturers/connfly";
import { corningManufacturerPage } from "@/data/tme-manufacturers/corning";
import { crouzetManufacturerPage } from "@/data/tme-manufacturers/crouzet";
import { eatonManufacturerPage } from "@/data/tme-manufacturers/eaton";
import { elesaGanterManufacturerPage } from "@/data/tme-manufacturers/elesa-ganter";
import { eliteManufacturerPage } from "@/data/tme-manufacturers/elite";
import { etiPolamManufacturerPage } from "@/data/tme-manufacturers/eti-polam";
import { finderManufacturerPage } from "@/data/tme-manufacturers/finder";
import { fischerManufacturerPage } from "@/data/tme-manufacturers/fischer";
import { goobayManufacturerPage } from "@/data/tme-manufacturers/goobay";
import { hartingManufacturerPage } from "@/data/tme-manufacturers/harting";
import { hopeManufacturerPage } from "@/data/tme-manufacturers/hope";
import { hummelManufacturerPage } from "@/data/tme-manufacturers/hummel";
import { ilmeManufacturerPage } from "@/data/tme-manufacturers/ilme";
import { ingunManufacturerPage } from "@/data/tme-manufacturers/ingun";
import { jbCapacitorsManufacturerPage } from "@/data/tme-manufacturers/jb-capacitors";
import { jbcManufacturerPage } from "@/data/tme-manufacturers/jbc";
import { lappManufacturerPage } from "@/data/tme-manufacturers/lapp";
import { lovatoManufacturerPage } from "@/data/tme-manufacturers/lovato";
import { luckylightManufacturerPage } from "@/data/tme-manufacturers/luckylight";
import { mederManufacturerPage } from "@/data/tme-manufacturers/meder";
import { murrManufacturerPage } from "@/data/tme-manufacturers/murr";
import { omronManufacturerPage } from "@/data/tme-manufacturers/omron";
import { optosupplyManufacturerPage } from "@/data/tme-manufacturers/optosupply";
import { pceManufacturerPage } from "@/data/tme-manufacturers/pce";
import { phoenixContactManufacturerPage } from "@/data/tme-manufacturers/phoenix-contact";
import { pilzManufacturerPage } from "@/data/tme-manufacturers/pilz";
import { pizzatoManufacturerPage } from "@/data/tme-manufacturers/pizzato";
import { relpolManufacturerPage } from "@/data/tme-manufacturers/relpol";
import { royalohmManufacturerPage } from "@/data/tme-manufacturers/royalohm";
import { samwhaManufacturerPage } from "@/data/tme-manufacturers/samwha";
import { schmersalManufacturerPage } from "@/data/tme-manufacturers/schmersal";
import { schneiderElectricManufacturerPage } from "@/data/tme-manufacturers/schneider-electric";
import { schurterManufacturerPage } from "@/data/tme-manufacturers/schurter";
import { semikronDanfossManufacturerPage } from "@/data/tme-manufacturers/semikron-danfoss";
import { shindengenManufacturerPage } from "@/data/tme-manufacturers/shindengen";
import { siemensManufacturerPage } from "@/data/tme-manufacturers/siemens";
import { technoManufacturerPage } from "@/data/tme-manufacturers/techno";
import { telegartnerManufacturerPage } from "@/data/tme-manufacturers/telegartner";
import { telemecaniqueManufacturerPage } from "@/data/tme-manufacturers/telemecanique";
import { tocosManufacturerPage } from "@/data/tme-manufacturers/tocos";
import { vikingManufacturerPage } from "@/data/tme-manufacturers/viking";
import { weipuManufacturerPage } from "@/data/tme-manufacturers/weipu";
import { winsenManufacturerPage } from "@/data/tme-manufacturers/winsen";
import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

export {
  tmeManufacturerBasePath,
  type TmeManufacturerPageContent,
} from "@/data/tme-manufacturers/types";

/** Orden: alfabético por slug. */
export const tmeManufacturerPages = [
  abbManufacturerPage,
  amassManufacturerPage,
  baumerManufacturerPage,
  binderManufacturerPage,
  bossardManufacturerPage,
  capXxManufacturerPage,
  connflyManufacturerPage,
  corningManufacturerPage,
  crouzetManufacturerPage,
  eatonManufacturerPage,
  elesaGanterManufacturerPage,
  eliteManufacturerPage,
  etiPolamManufacturerPage,
  finderManufacturerPage,
  fischerManufacturerPage,
  goobayManufacturerPage,
  hartingManufacturerPage,
  hopeManufacturerPage,
  hummelManufacturerPage,
  ilmeManufacturerPage,
  ingunManufacturerPage,
  jbCapacitorsManufacturerPage,
  jbcManufacturerPage,
  lappManufacturerPage,
  lovatoManufacturerPage,
  luckylightManufacturerPage,
  mederManufacturerPage,
  murrManufacturerPage,
  omronManufacturerPage,
  optosupplyManufacturerPage,
  pceManufacturerPage,
  phoenixContactManufacturerPage,
  pilzManufacturerPage,
  pizzatoManufacturerPage,
  relpolManufacturerPage,
  royalohmManufacturerPage,
  samwhaManufacturerPage,
  schmersalManufacturerPage,
  schneiderElectricManufacturerPage,
  schurterManufacturerPage,
  semikronDanfossManufacturerPage,
  shindengenManufacturerPage,
  siemensManufacturerPage,
  technoManufacturerPage,
  telegartnerManufacturerPage,
  telemecaniqueManufacturerPage,
  tocosManufacturerPage,
  vikingManufacturerPage,
  weipuManufacturerPage,
  winsenManufacturerPage,
] as const;

export type TmeManufacturerPageSlug =
  (typeof tmeManufacturerPages)[number]["slug"];

const pages: readonly TmeManufacturerPageContent[] = tmeManufacturerPages;

function normalizeBrandKey(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function getAllTmeManufacturerPages(): TmeManufacturerPageContent[] {
  return [...pages];
}

export function getTmeManufacturerPage(
  slug: string,
): TmeManufacturerPageContent | undefined {
  return pages.find((page) => page.slug === slug);
}

export function isTmeManufacturerPageSlug(
  slug: string,
): slug is TmeManufacturerPageSlug {
  return pages.some((page) => page.slug === slug);
}

export function tmeManufacturerHref(slug: TmeManufacturerPageSlug | string): string {
  return `/electronic-components/tme/manufacturers/${slug}`;
}

/** Resuelve si un `brand` de producto tiene landing oficial TME en HTL. */
export function resolveTmeManufacturerPageByBrand(
  brand: string,
): TmeManufacturerPageContent | undefined {
  const key = normalizeBrandKey(brand);
  if (!key) return undefined;

  return pages.find((page) => {
    const display = normalizeBrandKey(page.displayName);
    const tmeName = normalizeBrandKey(page.tmeSearchName);
    if (display === key || tmeName === key) return true;
    if (key.startsWith(`${display} `) || key.startsWith(`${tmeName} `)) {
      return true;
    }
    return page.brandAliases.some(
      (alias) => normalizeBrandKey(alias) === key,
    );
  });
}

export const tmeManufacturerUiCopy = {
  viewProductsOf: {
    es: (brand: string) => `Ver productos de ${brand}`,
    en: (brand: string) => `View ${brand} products`,
  },
} as const;
