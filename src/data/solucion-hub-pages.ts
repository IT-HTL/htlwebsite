/**
 * Hubs informativos de soluciones (`/soluciones/[slug]`).
 */

import type { Locale } from "@/data/navigation";
import type { BentoCell } from "@/data/training-center-content";
import { mirExtensionFleet } from "@/data/robots";
import type { ShowcaseRobot } from "@/data/robots";
import { MC_FAMILY_LANDING, MC_LANDING_SLUGS } from "@/data/mc-landing-content";
import { getMirSolutionShowcaseRobot } from "@/data/mir-solution-pages";
import {
  MIR_PALLET_LIFT_PAGE_SLUGS,
  type MirSolutionProductSlug,
  type SolucionHubSlug,
} from "@/lib/mir-solution-routes";

export type SolucionHubPageContent = {
  slug: SolucionHubSlug;
  seo: {
    title: Record<Locale, string>;
    description: Record<Locale, string>;
  };
  headline: Record<Locale, string>;
  subhead: Record<Locale, string>;
  intro: Record<Locale, string>;
  heroHighlights: Record<Locale, string>[];
  cells: BentoCell[];
  preAnchors: { id: string; label: Record<Locale, string> }[];
  postAnchors: { id: string; label: Record<Locale, string> }[];
  /** Slugs de productos en el catálogo embebido. */
  catalogSlugs: readonly MirSolutionProductSlug[];
  /** Producto destacado opcional (p. ej. MiR1200 en paletizado). */
  featuredProduct?: {
    slug: string;
    title: Record<Locale, string>;
    description: Record<Locale, string>;
  };
  /** Si true, muestra el cuerpo blanco validado de familia Mobile Cobots. */
  validatedMcFamily?: boolean;
  /** Si true, muestra mensaje de “en desarrollo” en lugar del grid bento completo. */
  comingSoon?: boolean;
};

const hubs: SolucionHubPageContent[] = [
  {
    slug: "mobile-cobots",
    seo: {
      title: MC_FAMILY_LANDING.seoTitle,
      description: MC_FAMILY_LANDING.seoDescription,
    },
    headline: MC_FAMILY_LANDING.headline,
    subhead: MC_FAMILY_LANDING.subhead,
    intro: MC_FAMILY_LANDING.intro,
    heroHighlights: [...MC_FAMILY_LANDING.heroHighlights],
    preAnchors: [
      { id: "mc-lineup", label: { es: "Selección", en: "Selection" } },
    ],
    postAnchors: [
      {
        id: "solucion-catalog",
        label: { es: "Modelos", en: "Models" },
      },
      {
        id: "mc-integration",
        label: { es: "Integración", en: "Integration" },
      },
    ],
    catalogSlugs: MC_LANDING_SLUGS,
    cells: [],
    validatedMcFamily: true,
  },
  {
    slug: "pallet-lift",
    seo: {
      title: {
        es: "Pallet Lift MiR — Transporte autónomo de palés | HTL Electronics",
        en: "MiR Pallet Lift — Autonomous pallet transport | HTL Electronics",
      },
      description: {
        es: "Soluciones Pallet Lift y Shelf Lift para MiR600 y MiR1350. Elevación autónoma de palés EU y americanos. Catálogo, especificaciones e implementación HTL.",
        en: "Pallet Lift and Shelf Lift solutions for MiR600 and MiR1350. Autonomous EU and standard pallet handling. Catalog, specs and HTL deployment.",
      },
    },
    headline: { es: "Pallet Lift", en: "Pallet Lift" },
    subhead: {
      es: "MiR600 · MiR1350 · Palés EU y estantería",
      en: "MiR600 · MiR1350 · EU and rack pallets",
    },
    intro: {
      es: "Las soluciones Pallet Lift de MiR transforman un AMR en un sistema capaz de elevar, transportar y posicionar palés de forma completamente autónoma — sustituyendo montacargas manuales en flujos repetitivos y reduciendo riesgos de seguridad. Compatible con MiR600 (hasta 600 kg) y MiR1350 (hasta 1250 kg), incluye variantes Pallet Lift, EU Pallet Lift y Shelf Lift para distintos tipos de carga y estantería. HTL analiza layout, tipo de palé y throughput para dimensionar la solución ideal.",
      en: "MiR Pallet Lift solutions turn an AMR into a system that lifts, transports and positions pallets fully autonomously—replacing manual forklifts in repetitive flows and reducing safety risks. Compatible with MiR600 (up to 600 kg) and MiR1350 (up to 1250 kg), including Pallet Lift, EU Pallet Lift and Shelf Lift variants for different load types and racking. HTL analyzes layout, pallet type and throughput to size the ideal solution.",
    },
    heroHighlights: [
      { es: "Hasta 1250 kg con MiR1350 Pallet Lift", en: "Up to 1250 kg with MiR1350 Pallet Lift" },
      { es: "Palés EU y americanos (40″ × 48″)", en: "EU and standard pallets (40″ × 48″)" },
      { es: "Sin modificar instalaciones", en: "No facility modifications required" },
    ],
    preAnchors: [
      { id: "solucion-catalog", label: { es: "Catálogo", en: "Catalog" } },
    ],
    postAnchors: [
      { id: "solucion-benefits", label: { es: "Ventajas", en: "Benefits" } },
    ],
    catalogSlugs: MIR_PALLET_LIFT_PAGE_SLUGS,
    cells: [
      {
        id: "pl-autonomous",
        gridClass: "md:col-span-2 md:row-span-2",
        icon: "packageOpen",
        variant: "accent",
        title: {
          es: "Elevación y transporte autónomo",
          en: "Autonomous lift and transport",
        },
        description: {
          es: "Recoge palés desde estantería o suelo, los transporta entre áreas y los entrega sin operador — integrado con MiR Fleet para orquestación centralizada.",
          en: "Picks pallets from rack or floor, transports between areas and delivers without an operator—integrated with MiR Fleet for centralized orchestration.",
        },
      },
      {
        id: "pl-mir600",
        gridClass: "md:col-span-2",
        icon: "layers",
        variant: "default",
        title: { es: "Línea MiR600", en: "MiR600 line" },
        description: {
          es: "Pallet Lift, EU Pallet Lift y Shelf Lift para cargas de hasta 600 kg en plantas medianas.",
          en: "Pallet Lift, EU Pallet Lift and Shelf Lift for loads up to 600 kg in mid-size facilities.",
        },
      },
      {
        id: "pl-mir1350",
        gridClass: "md:col-span-2",
        icon: "boxes",
        variant: "default",
        title: { es: "Línea MiR1350", en: "MiR1350 line" },
        description: {
          es: "Mayor capacidad hasta 1250 kg para palés industriales y estantería MiR Pallet Rack.",
          en: "Higher capacity up to 1250 kg for industrial pallets and MiR Pallet Rack.",
        },
      },
      {
        id: "pl-safety",
        gridClass: "md:col-span-2",
        icon: "wrench",
        variant: "ember",
        title: { es: "Seguridad y estabilidad", en: "Safety and stability" },
        description: {
          es: "Manipulación estable con percepción 3D del AMR base y operación segura en entornos dinámicos.",
          en: "Stable handling with base AMR 3D perception and safe operation in dynamic environments.",
        },
      },
    ],
  },
  {
    slug: "pick-and-place",
    seo: {
      title: {
        es: "Pick & Place (P&P) — Próximamente | HTL Electronics",
        en: "Pick & Place (P&P) — Coming soon | HTL Electronics",
      },
      description: {
        es: "Solución Pick & Place en desarrollo. HTL Electronics — automatización colaborativa e industrial.",
        en: "Pick & Place solution in development. HTL Electronics — collaborative and industrial automation.",
      },
    },
    headline: { es: "P&P (Pick and Place)", en: "P&P (Pick and Place)" },
    subhead: { es: "En desarrollo", en: "In development" },
    intro: {
      es: "Estamos definiendo el contenido y las capacidades de nuestra solución Pick & Place. Mientras tanto, explore nuestras estaciones colaborativas, mobile cobots y catálogo Universal Robots, o contáctenos para evaluar su aplicación específica.",
      en: "We are defining the content and capabilities of our Pick & Place solution. In the meantime, explore our collaborative stations, mobile cobots and Universal Robots catalog, or contact us to assess your specific application.",
    },
    heroHighlights: [
      { es: "Contenido en preparación", en: "Content in preparation" },
      { es: "Consulte otras soluciones HTL", en: "Explore other HTL solutions" },
    ],
    preAnchors: [],
    postAnchors: [],
    catalogSlugs: [],
    comingSoon: true,
    cells: [],
  },
];

export function getSolucionHubPage(slug: string): SolucionHubPageContent | null {
  return hubs.find((h) => h.slug === slug) ?? null;
}

export function getAllSolucionHubPages(): readonly SolucionHubPageContent[] {
  return hubs;
}

export function getSolucionHubCatalogRobots(
  slugs: readonly MirSolutionProductSlug[],
): ShowcaseRobot[] {
  return slugs
    .map(
      (slug) =>
        getMirSolutionShowcaseRobot(slug) ??
        mirExtensionFleet.find((r) => r.slug === slug) ??
        null,
    )
    .filter((r): r is ShowcaseRobot => r != null);
}
