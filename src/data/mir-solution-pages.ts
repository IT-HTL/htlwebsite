/**
 * Páginas dedicadas de soluciones MiR (`/productos/[slug]`).
 */

import { ecMirShopCatalog } from "@/data/ec-shop-mir-catalog";
import type { EcShopProduct } from "@/data/ec-shop-types";
import type { Locale } from "@/data/navigation";
import { PARTNER_MIR_HREF } from "@/data/navigation";
import { mirExtensionFleet } from "@/data/robots";
import type { ShowcaseRobot } from "@/data/robots";
import type { BentoCell, BentoIconId } from "@/data/training-center-content";
import {
  ALL_MIR_SOLUTION_PRODUCT_SLUGS,
  getMirSolutionFamily,
  MIR_ACCESSORY_PAGE_SLUGS,
  MIR_INFRA_PAGE_SLUGS,
  MIR_MC_PAGE_SLUGS,
  MIR_PALLET_LIFT_PAGE_SLUGS,
  type MirSolutionFamily,
  type MirSolutionProductSlug,
} from "@/lib/mir-solution-routes";
import {
  getMcLanding,
  mcLandingPageFields,
  variantToMcShowcaseRobot,
} from "@/data/mc-landing-content";
import {
  getMirLanding,
  mirLandingPageFields,
  variantToMirShowcaseRobot,
} from "@/data/mir-landing-content";

export {
  ALL_MIR_SOLUTION_PRODUCT_SLUGS,
  MIR_ACCESSORY_PAGE_SLUGS,
  MIR_INFRA_PAGE_SLUGS,
  MIR_MC_PAGE_SLUGS,
  MIR_PALLET_LIFT_PAGE_SLUGS,
  type MirSolutionProductSlug,
} from "@/lib/mir-solution-routes";
export {
  getMirSolutionFamily,
  isMirSolutionProductSlug,
  mirSolutionProductPath,
} from "@/lib/mir-solution-routes";

export type MirSolutionPageContent = {
  slug: MirSolutionProductSlug;
  family: MirSolutionFamily;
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
};

const ANCHORS = {
  pre: [{ id: "product-hero", label: { es: "Visión general", en: "Overview" } }],
  post: [
    { id: "product-specs", label: { es: "Especificaciones", en: "Specifications" } },
    { id: "product-related", label: { es: "Modelos relacionados", en: "Related models" } },
  ],
} as const;

const INTRO_TEMPLATES: Record<MirSolutionFamily, Record<Locale, string>> = {
  accessory: {
    es: " es un módulo oficial MiR que amplía las capacidades del AMR base con transporte autónomo especializado. HTL evalúa layout, flujos y seguridad para integrarlo en su operación con soporte de punta a punta en México.",
    en: " is an official MiR module that extends the base AMR with specialized autonomous transport. HTL assesses layout, flows and safety to integrate it into your operation with end-to-end support in Mexico.",
  },
  "pallet-lift": {
    es: " capacita al AMR MiR para elevar, transportar y posicionar cargas de forma autónoma — sin montacargas manual ni infraestructura fija. HTL dimensiona la solución según su layout, tipo de palé y flujos de producción.",
    en: " enables the MiR AMR to lift, transport and position loads autonomously—without manual forklifts or fixed infrastructure. HTL sizes the solution for your layout, pallet types and production flows.",
  },
  mc: {
    es: " combina la movilidad autónoma de MiR con la flexibilidad de un brazo Universal Robots: manipulación en múltiples estaciones desde una sola plataforma móvil. HTL diseña rutas, seguridad colaborativa e integración con su línea.",
    en: " combines MiR autonomous mobility with a Universal Robots arm—handling at multiple stations from one mobile platform. HTL designs routes, collaborative safety and integration with your line.",
  },
  infra: {
    es: " forma parte de la arquitectura de flota MiR: carga automática y coordinación centralizada, dimensionadas por HTL según layout y throughput.",
    en: " is part of the MiR fleet architecture: automatic charging and centralized coordination, sized by HTL according to layout and throughput.",
  },
};

function productById(id: MirSolutionProductSlug): EcShopProduct {
  const p = ecMirShopCatalog.find((x) => x.id === id);
  if (!p) throw new Error(`Missing MiR catalog product: ${id}`);
  return p;
}

function iconForFamily(family: MirSolutionFamily): BentoIconId {
  if (family === "mc") return "scan";
  if (family === "pallet-lift") return "packageOpen";
  return "layers";
}

function buildBentoCells(
  product: EcShopProduct,
  robot: ShowcaseRobot,
  family: MirSolutionFamily,
): BentoCell[] {
  const advantages = product.advantages;
  const cells: BentoCell[] = [];

  if (advantages) {
    advantages.es.slice(0, 4).forEach((advEs, i) => {
      const advEn = advantages.en[i] ?? advEs;
      cells.push({
        id: `${product.id}-adv-${i}`,
        gridClass: i === 0 ? "md:col-span-2 md:row-span-2" : "md:col-span-2",
        icon: i === 0 ? iconForFamily(family) : "wrench",
        variant: i === 0 ? "accent" : "default",
        title: { es: advEs.split(":")[0] ?? advEs, en: advEn.split(":")[0] ?? advEn },
        description: {
          es: advEs.includes(":") ? advEs.split(":").slice(1).join(":").trim() : advEs,
          en: advEn.includes(":") ? advEn.split(":").slice(1).join(":").trim() : advEn,
        },
      });
    });
  }

  if (product.applications && family === "mc") {
    cells.push({
      id: `${product.id}-apps`,
      gridClass: "md:col-span-2",
      icon: "boxes",
      variant: "violet",
      title: { es: "Aplicaciones", en: "Applications" },
      description: {
        es: "Manipulación móvil en producción, logística y mantenimiento de máquinas.",
        en: "Mobile handling in production, logistics and machine tending.",
      },
      bullets: {
        es: [...product.applications.es],
        en: [...product.applications.en],
      },
    });
  }

  cells.push({
    id: `${product.id}-htl`,
    gridClass: "md:col-span-4",
    icon: "users",
    variant: "accent",
    isCta: true,
    title: {
      es: `Implementación ${robot.name} con HTL`,
      en: `${robot.name} deployment with HTL`,
    },
    description: {
      es: "Evaluación de layout, simulación, integración MiR Fleet y puesta en marcha con soporte post-arranque.",
      en: "Layout assessment, simulation, MiR Fleet integration and commissioning with post-startup support.",
    },
    ctaLinks: [
      { href: PARTNER_MIR_HREF, label: { es: "Catálogo MiR", en: "MiR catalog" } },
    ],
  });

  return cells;
}

function buildHighlights(
  product: EcShopProduct,
  robot: ShowcaseRobot,
): Record<Locale, string>[] {
  const highlights: Record<Locale, string>[] = [];
  for (const bar of robot.bars.slice(0, 2)) {
    highlights.push({
      es: `${bar.label.es}: ${bar.value}${bar.unit}`,
      en: `${bar.label.en}: ${bar.value}${bar.unit}`,
    });
  }
  if (product.mirMcFamily === "er-flex") {
    highlights.push({
      es: "Base MiR250 · brazo Universal Robots",
      en: "MiR250 base · Universal Robots arm",
    });
  }
  if (product.mirMcFamily === "er-max") {
    highlights.push({
      es: "Base MiR600 · brazo UR20/UR30",
      en: "MiR600 base · UR20/UR30 arm",
    });
  }
  if (highlights.length < 3 && product.advantages) {
    const extra = product.advantages.es[0];
    if (extra) {
      highlights.push({
        es: extra.split(":")[0] ?? extra,
        en: product.advantages.en[0]?.split(":")[0] ?? extra,
      });
    }
  }
  return highlights.slice(0, 3);
}

function buildPage(slug: MirSolutionProductSlug): MirSolutionPageContent {
  const family = getMirSolutionFamily(slug)!;
  const mirLanding = getMirLanding(slug);
  const mcLanding = getMcLanding(slug);
  const landing = mirLanding ?? mcLanding;
  if (landing) {
    const fields = mirLanding
      ? mirLandingPageFields(landing)
      : mcLandingPageFields(landing);
    return {
      slug,
      family,
      seo: fields.seo,
      headline: fields.headline,
      subhead: fields.subhead,
      intro: fields.intro,
      heroHighlights: [...fields.heroHighlights],
      preAnchors: [...ANCHORS.pre],
      postAnchors: [...fields.postAnchors],
      cells: [],
    };
  }

  const product = productById(slug);
  const robot = mirExtensionFleet.find((r) => r.slug === slug);
  if (!robot) throw new Error(`Missing showcase robot: ${slug}`);

  const name = robot.name;

  return {
    slug,
    family,
    seo: {
      title: {
        es: `${name} — Solución MiR | HTL Electronics`,
        en: `${name} — MiR Solution | HTL Electronics`,
      },
      description: {
        es: `${robot.overview.es}${INTRO_TEMPLATES[family].es}`.slice(0, 160),
        en: `${robot.overview.en}${INTRO_TEMPLATES[family].en}`.slice(0, 160),
      },
    },
    headline: { es: name, en: name },
    subhead: robot.tagline,
    intro: {
      es:
        family === "mc"
          ? `${robot.overview.es}${INTRO_TEMPLATES[family].es}`
          : `${robot.overview.es} ${name}${INTRO_TEMPLATES[family].es}`,
      en:
        family === "mc"
          ? `${robot.overview.en}${INTRO_TEMPLATES[family].en}`
          : `${robot.overview.en} ${name}${INTRO_TEMPLATES[family].en}`,
    },
    heroHighlights: buildHighlights(product, robot),
    preAnchors: [...ANCHORS.pre],
    postAnchors: [...ANCHORS.post],
    cells: buildBentoCells(product, robot, family),
  };
}

const pages: MirSolutionPageContent[] = ALL_MIR_SOLUTION_PRODUCT_SLUGS.map(buildPage);

export function getMirSolutionPage(slug: string): MirSolutionPageContent | null {
  return pages.find((p) => p.slug === slug) ?? null;
}

export function getMirSolutionShowcaseRobot(slug: string): ShowcaseRobot | null {
  const mirLanding = getMirLanding(slug);
  if (mirLanding) return variantToMirShowcaseRobot(mirLanding, slug, "solution");
  const mcLanding = getMcLanding(slug);
  if (mcLanding) return variantToMcShowcaseRobot(mcLanding, slug);
  return mirExtensionFleet.find((r) => r.slug === slug) ?? null;
}

export function getAllMirSolutionPages(): readonly MirSolutionPageContent[] {
  return pages;
}

export function getRelatedMirSolutionRobots(
  currentSlug: string,
  family: MirSolutionFamily,
): ShowcaseRobot[] {
  const slugs =
    family === "accessory"
      ? MIR_ACCESSORY_PAGE_SLUGS
      : family === "pallet-lift"
        ? MIR_PALLET_LIFT_PAGE_SLUGS
        : family === "infra"
          ? MIR_INFRA_PAGE_SLUGS
          : MIR_MC_PAGE_SLUGS;
  return (slugs as readonly string[])
    .filter((slug) => slug !== currentSlug)
    .map((slug) => getMirSolutionShowcaseRobot(slug))
    .filter((robot): robot is ShowcaseRobot => Boolean(robot));
}
