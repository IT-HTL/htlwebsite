/**
 * Tipos y catálogos MiR / UR para `RobotShowcase`, navbar y buscador.
 *
 * Los productos se derivan del catálogo de la tienda (`ecMirShopCatalog`, `ecUrShopCatalog`)
 * para mantener la misma información e imágenes que el marketplace.
 */

import type {
  EcMirMcFamily,
  EcMirProductKind,
  EcUrSeriesId,
} from "@/data/ec-shop-types";
import type { Locale } from "@/data/navigation";
import {
  buildMirExtensionShowcaseFleet,
  buildMirShowcaseFleet,
  buildUrShowcaseFleet,
  getMirExtensionShowcaseRobot,
} from "@/lib/shop-to-showcase";

export {
  buildMirExtensionShowcaseFleet,
  getMirExtensionShowcaseRobot,
} from "@/lib/shop-to-showcase";

/** Métrica para barras de capacidad (valor / max = % de llenado dentro del lineup). */
export type RobotBarMetric = {
  id: string;
  label: Record<Locale, string>;
  value: number;
  max: number;
  unit: string;
  decimals?: number;
};

export type RobotSpecSection = {
  title: Record<Locale, string>;
  items: Record<Locale, string[]>;
};

export type ShowcaseRobot = {
  slug: string;
  name: string;
  tagline: Record<Locale, string>;
  overview: Record<Locale, string>;
  /** Imagen del producto (misma ruta que la tienda). */
  imageSrc?: string;
  /** Variante ESD (mobile cobots MiR). */
  imageEsdSrc?: string;
  /** Filtros de catálogo (mismas variantes que la tienda). */
  mirKind?: EcMirProductKind;
  mirMcFamily?: EcMirMcFamily;
  urSeries?: EcUrSeriesId;
  showcaseVideo?: {
    src: string;
    label: Record<Locale, string>;
  };
  extraOverview?: Record<Locale, string>;
  bars: RobotBarMetric[];
  badges: Record<Locale, string[]>;
  compliance?: {
    heading: Record<Locale, string>;
    items: Record<Locale, string[]>;
  };
  specSections?: RobotSpecSection[];
  note?: Record<Locale, string>;
};

export const mirFleet: ShowcaseRobot[] = buildMirShowcaseFleet();
export const mirExtensionFleet: ShowcaseRobot[] = buildMirExtensionShowcaseFleet();
export const universalRobotsFleet: ShowcaseRobot[] = buildUrShowcaseFleet();

export type PartnerRobotCatalog = {
  partnerSlug: string;
  intro: Record<Locale, string>;
  brandStory?: Record<Locale, string>;
  robots: ShowcaseRobot[];
};

const catalogs: Record<string, PartnerRobotCatalog> = {
  mir: {
    partnerSlug: "mir",
    intro: {
      es: "Los AMR MiR automatizan el transporte interno de materiales sin depender de rutas físicas fijas. HTL analiza flujos, layout, tráfico, carga y throughput para seleccionar el robot, top module, estaciones y arquitectura de flota adecuados.",
      en: "MiR AMRs automate internal material transport without relying on fixed physical routes. HTL analyzes flows, layout, traffic, payload and throughput to select the appropriate robot, top module, stations and fleet architecture.",
    },
    robots: mirFleet,
  },
  "universal-robots": {
    partnerSlug: "universal-robots",
    intro: {
      es: "Los cobots Universal Robots combinan programación accesible, seguridad integrada y una amplia variedad de cargas y alcances. HTL selecciona, integra y respalda cada sistema en México, desde la evaluación de viabilidad hasta la capacitación, garantía, refacciones y soporte postventa.",
      en: "Universal Robots cobots combine accessible programming, integrated safety and a wide range of payloads and reaches. HTL selects, integrates and supports each system in Mexico, from feasibility evaluation to training, warranty, spare parts and post-sales support.",
    },
    robots: universalRobotsFleet,
  },
};

export function getRobotCatalogForPartner(
  partnerSlug: string,
): PartnerRobotCatalog | null {
  return catalogs[partnerSlug] ?? null;
}
