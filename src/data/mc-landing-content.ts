/**
 * Contenido maestro de landings Mobile Cobots (MC250 / MC600).
 *
 * Fuente: HTL_Landing_Pages_Portafolio_Colaborativo.md §3
 * Incluye familia (§3.1) y modelos. MC250-8 Long no está en el maestro.
 */

import { mirImage } from "@/data/ec-shop-mir-extensions";
import type { Locale } from "@/data/navigation";
import type { RobotBarMetric, ShowcaseRobot } from "@/data/robots";
import {
  eSeriesPageFields,
  spec,
  type UrESeriesVariantContent,
} from "@/data/ur-e-series-content";
import { SITE_URL } from "@/lib/constants";
import {
  mirSolutionProductPath,
  type MirSolutionProductSlug,
} from "@/lib/mir-solution-routes";

export type McLandingVariant = Omit<UrESeriesVariantContent, "id"> & {
  id: string;
};

/** Slugs de producto con landing validada (§3). `mc250-8-long` queda fuera. */
export const MC_LANDING_SLUGS = [
  "mc250-7e",
  "mc250-12e",
  "mc250-16e",
  "mc250-15",
  "mc600-20",
  "mc600-30",
] as const;

export type McLandingSlug = (typeof MC_LANDING_SLUGS)[number];

const BAR_MAX = { payload: 35, reach: 1750 } as const;

const PLATFORM_CAPACITY_NOTE = {
  es: "La capacidad final de la plataforma debe considerar masa del brazo, pedestal, gabinete, herramienta, accesorios y estabilidad dinámica; no equivale a la carga nominal libre del AMR.",
  en: "Final platform capacity must account for arm mass, pedestal, cabinet, tool, accessories and dynamic stability; it is not equivalent to the AMR's free nominal payload.",
} as const;

const HTL_MC_INTEGRATION = {
  es: "Como Global System Integrator de Teradyne Robotics, HTL integra navegación, acoplamiento, herramienta, seguridad, comunicaciones, programa y estaciones de trabajo.",
  en: "As a Teradyne Robotics Global System Integrator, HTL integrates navigation, docking, tooling, safety, communications, program and workstations.",
} as const;

function armPayloadBar(value: number): RobotBarMetric {
  return {
    id: "payload",
    label: { es: "Carga del brazo", en: "Arm payload" },
    value,
    max: BAR_MAX.payload,
    unit: " kg",
    decimals: Number.isInteger(value) ? 0 : 1,
  };
}

function armReachBar(value: number): RobotBarMetric {
  return {
    id: "reach",
    label: { es: "Alcance del brazo", en: "Arm reach" },
    value,
    max: BAR_MAX.reach,
    unit: " mm",
  };
}

export function mcQuoteHref(locale: Locale): string {
  return locale === "es"
    ? "/contacto?interest=cobots"
    : "/en/contact?interest=cobots";
}

export function mcLandingPageFields(variant: McLandingVariant) {
  return eSeriesPageFields(variant);
}

export function variantToMcShowcaseRobot(
  variant: McLandingVariant,
  slug: string,
): ShowcaseRobot {
  return {
    slug,
    name: variant.name,
    tagline: variant.subhead,
    overview: variant.intro,
    imageSrc: variant.imageSrc,
    mirKind: "mc",
    bars: variant.bars,
    badges: variant.badges,
  };
}

export function mcLandingCtaCopy(variant: McLandingVariant) {
  return {
    title: variant.ctaLabel,
    description: {
      es: "HTL integra navegación, acoplamiento, herramienta, seguridad, comunicaciones, programa y estaciones. Sin precios de lista: cada cotización valida estabilidad, carga y aplicación.",
      en: "HTL integrates navigation, docking, tooling, safety, communications, program and stations. No list prices: each quote validates stability, payload and application.",
    },
    href: {
      es: mcQuoteHref("es"),
      en: mcQuoteHref("en"),
    },
  };
}

function mcBase(
  opts: {
    id: McLandingSlug;
    name: string;
    partNumber: string;
    base: "MiR250" | "MiR600";
    arm: string;
    armPayload: string;
    armPayloadNum: number;
    armReach: string;
    armReachNum: number;
    imageFile: string;
    seoTitle: Record<Locale, string>;
    seoDescription: Record<Locale, string>;
    headline: Record<Locale, string>;
    subhead: Record<Locale, string>;
    intro: Record<Locale, string>;
    decisiveData: Record<Locale, string>;
    ctaLabel: Record<Locale, string>;
    whenToSelect: Record<Locale, string[]>;
    applications: Record<Locale, string>;
    extraSpecs?: ReturnType<typeof spec>[];
    badges: Record<Locale, string[]>;
  },
): McLandingVariant {
  return {
    id: opts.id,
    name: opts.name,
    partNumber: opts.partNumber,
    standardConfig: {
      es: `${opts.name} · P/N ${opts.partNumber}`,
      en: `${opts.name} · P/N ${opts.partNumber}`,
    },
    seoTitle: opts.seoTitle,
    seoDescription: opts.seoDescription,
    headline: opts.headline,
    subhead: opts.subhead,
    intro: opts.intro,
    decisiveData: opts.decisiveData,
    ctaLabel: opts.ctaLabel,
    whenToSelect: opts.whenToSelect,
    applications: opts.applications,
    specs: [
      spec("Base móvil", "Mobile base", opts.base),
      spec("Brazo", "Arm", opts.arm),
      spec(
        "Carga nominal del brazo",
        "Arm nominal payload",
        opts.armPayload,
      ),
      ...(opts.extraSpecs ?? []),
      spec("Alcance del brazo", "Arm reach", opts.armReach),
      spec("Número de parte estándar", "Standard part number", opts.partNumber),
    ],
    joints: [],
    availabilityNote: PLATFORM_CAPACITY_NOTE,
    htlIntegration: HTL_MC_INTEGRATION,
    imageSrc: mirImage(opts.imageFile),
    bars: [armPayloadBar(opts.armPayloadNum), armReachBar(opts.armReachNum)],
    badges: opts.badges,
  };
}

const MC250_7: McLandingVariant = mcBase({
  id: "mc250-7e",
  name: "MC250-7",
  partNumber: "121010",
  base: "MiR250",
  arm: "UR7e",
  armPayload: "7.5 kg",
  armPayloadNum: 7.5,
  armReach: "850 mm",
  armReachNum: 850,
  imageFile: "mc250 7e.png",
  seoTitle: {
    es: "MC250-7 México | Mobile Cobot MiR250 + UR7e",
    en: "MC250-7 Mexico | Mobile Cobot MiR250 + UR7e",
  },
  seoDescription: {
    es: "MC250-7 estándar P/N 121010. Mobile Cobot con base MiR250 y brazo UR7e de 7.5 kg y 850 mm, integrado por HTL.",
    en: "Standard MC250-7 P/N 121010. Mobile Cobot with MiR250 base and UR7e arm at 7.5 kg and 850 mm, integrated by HTL.",
  },
  headline: {
    es: "MC250-7: manipulación móvil compacta y precisa",
    en: "MC250-7: compact, precise mobile handling",
  },
  subhead: {
    es: "Mobile Cobot · MiR250 · UR7e · 7.5 kg",
    en: "Mobile Cobot · MiR250 · UR7e · 7.5 kg",
  },
  intro: {
    es: "Combina la agilidad del MiR250 con el UR7e de 7.5 kg y 850 mm. Es una opción compacta para inspección, alimentación de estaciones, manipulación de componentes y aplicaciones multipunto.",
    en: "It combines MiR250 agility with the UR7e at 7.5 kg and 850 mm. It is a compact option for inspection, station feeding, component handling and multipoint applications.",
  },
  decisiveData: {
    es: "MiR250 · UR7e · 7.5 kg · 850 mm",
    en: "MiR250 · UR7e · 7.5 kg · 850 mm",
  },
  ctaLabel: { es: "Evaluar MC250-7", en: "Evaluate MC250-7" },
  whenToSelect: {
    es: [
      "Se requiere una plataforma compacta sobre base MiR250.",
      "La carga nominal del brazo es 7.5 kg con 850 mm de alcance.",
      "La aplicación es inspección, alimentación de estaciones, manipulación de componentes o multipunto.",
    ],
    en: [
      "A compact platform on a MiR250 base is required.",
      "Arm nominal payload is 7.5 kg with 850 mm reach.",
      "The application is inspection, station feeding, component handling or multipoint work.",
    ],
  },
  applications: {
    es: "Electrónica, inspección, pruebas, kitting y ensamble ligero.",
    en: "Electronics, inspection, testing, kitting and light assembly.",
  },
  badges: { es: ["MC250", "UR7e"], en: ["MC250", "UR7e"] },
});

const MC250_12: McLandingVariant = mcBase({
  id: "mc250-12e",
  name: "MC250-12",
  partNumber: "121012",
  base: "MiR250",
  arm: "UR12e",
  armPayload: "12.5 kg",
  armPayloadNum: 12.5,
  armReach: "1,300 mm",
  armReachNum: 1300,
  imageFile: "mc250 12e.png",
  seoTitle: {
    es: "MC250-12 México | Mobile Cobot MiR250 + UR12e",
    en: "MC250-12 Mexico | Mobile Cobot MiR250 + UR12e",
  },
  seoDescription: {
    es: "MC250-12 estándar P/N 121012. Mobile Cobot con MiR250 y UR12e de 12.5 kg y 1,300 mm, integrado por HTL.",
    en: "Standard MC250-12 P/N 121012. Mobile Cobot with MiR250 and UR12e at 12.5 kg and 1,300 mm, integrated by HTL.",
  },
  headline: {
    es: "MC250-12: plataforma móvil multipropósito",
    en: "MC250-12: multipurpose mobile platform",
  },
  subhead: {
    es: "Mobile Cobot · MiR250 · UR12e · 12.5 kg",
    en: "Mobile Cobot · MiR250 · UR12e · 12.5 kg",
  },
  intro: {
    es: "Integra MiR250 y UR12e para combinar movilidad autónoma con 12.5 kg de carga y 1,300 mm de alcance del brazo. Es adecuada para atender varias estaciones con una arquitectura común.",
    en: "It integrates MiR250 and UR12e to combine autonomous mobility with 12.5 kg payload and 1,300 mm arm reach. It suits serving several stations with a common architecture.",
  },
  decisiveData: {
    es: "MiR250 · UR12e · 12.5 kg · 1,300 mm",
    en: "MiR250 · UR12e · 12.5 kg · 1,300 mm",
  },
  ctaLabel: { es: "Evaluar MC250-12", en: "Evaluate MC250-12" },
  whenToSelect: {
    es: [
      "Se requiere movilidad autónoma con 12.5 kg de carga y 1,300 mm de alcance.",
      "Varias estaciones deben atenderse con una arquitectura común sobre MiR250.",
      "La aplicación es machine tending, pick & place, transferencia de WIP o inspección.",
    ],
    en: [
      "Autonomous mobility with 12.5 kg payload and 1,300 mm reach is required.",
      "Several stations must be served with a common architecture on MiR250.",
      "The application is machine tending, pick & place, WIP transfer or inspection.",
    ],
  },
  applications: {
    es: "Machine tending, pick & place, transferencia de WIP e inspección.",
    en: "Machine tending, pick & place, WIP transfer and inspection.",
  },
  badges: { es: ["MC250", "UR12e"], en: ["MC250", "UR12e"] },
});

const MC250_16: McLandingVariant = mcBase({
  id: "mc250-16e",
  name: "MC250-16",
  partNumber: "110067",
  base: "MiR250",
  arm: "UR16e",
  armPayload: "16 kg",
  armPayloadNum: 16,
  armReach: "900 mm",
  armReachNum: 900,
  imageFile: "mc250 16e.png",
  seoTitle: {
    es: "MC250-16 México | Mobile Cobot MiR250 + UR16e",
    en: "MC250-16 Mexico | Mobile Cobot MiR250 + UR16e",
  },
  seoDescription: {
    es: "MC250-16 estándar P/N 110067. Mobile Cobot con MiR250 y UR16e de 16 kg y 900 mm, integrado por HTL.",
    en: "Standard MC250-16 P/N 110067. Mobile Cobot with MiR250 and UR16e at 16 kg and 900 mm, integrated by HTL.",
  },
  headline: {
    es: "MC250-16: mayor carga en una plataforma móvil compacta",
    en: "MC250-16: higher payload on a compact mobile platform",
  },
  subhead: {
    es: "Mobile Cobot · MiR250 · UR16e · 16 kg",
    en: "Mobile Cobot · MiR250 · UR16e · 16 kg",
  },
  intro: {
    es: "Combina MiR250 con UR16e para aplicaciones donde la carga de herramienta y pieza es prioritaria y el alcance requerido es moderado.",
    en: "It combines MiR250 with UR16e for applications where tool and part mass take priority and required reach stays moderate.",
  },
  decisiveData: {
    es: "MiR250 · UR16e · 16 kg · 900 mm",
    en: "MiR250 · UR16e · 16 kg · 900 mm",
  },
  ctaLabel: { es: "Evaluar MC250-16", en: "Evaluate MC250-16" },
  whenToSelect: {
    es: [
      "La carga de herramienta y pieza es prioritaria sobre el alcance.",
      "Se requiere 16 kg de carga nominal del brazo con 900 mm de alcance.",
      "La aplicación es transferencia de piezas pesadas, atención de máquinas o manipulación multipunto.",
    ],
    en: [
      "Tool and part mass matter more than reach.",
      "16 kg arm nominal payload with 900 mm reach is required.",
      "The application is heavy-part transfer, machine tending or multipoint handling.",
    ],
  },
  applications: {
    es: "Transferencia de piezas pesadas, atención de máquinas y manipulación multipunto.",
    en: "Heavy-part transfer, machine tending and multipoint handling.",
  },
  badges: { es: ["MC250", "UR16e"], en: ["MC250", "UR16e"] },
});

const MC250_15: McLandingVariant = mcBase({
  id: "mc250-15",
  name: "MC250-15",
  partNumber: "110300",
  base: "MiR250",
  arm: "UR15",
  armPayload: "15 kg",
  armPayloadNum: 15,
  armReach: "1,300 mm",
  armReachNum: 1300,
  imageFile: "mc250 15.png",
  seoTitle: {
    es: "MC250-15 México | Mobile Cobot MiR250 + UR15",
    en: "MC250-15 Mexico | Mobile Cobot MiR250 + UR15",
  },
  seoDescription: {
    es: "MC250-15 estándar P/N 110300. Mobile Cobot con MiR250 y UR15 de 15 kg y 1,300 mm, integrado por HTL.",
    en: "Standard MC250-15 P/N 110300. Mobile Cobot with MiR250 and UR15 at 15 kg and 1,300 mm, integrated by HTL.",
  },
  headline: {
    es: "MC250-15: velocidad y capacidad para ciclos móviles exigentes",
    en: "MC250-15: speed and capacity for demanding mobile cycles",
  },
  subhead: {
    es: "Mobile Cobot · MiR250 · UR15 · 15 kg",
    en: "Mobile Cobot · MiR250 · UR15 · 15 kg",
  },
  intro: {
    es: "Integra la base MiR250 con el UR15 de nueva generación, ofreciendo 15 kg nominales, 1,300 mm y alto desempeño del brazo para aplicaciones corporativas flexibles.",
    en: "It integrates the MiR250 base with the newer-generation UR15, offering 15 kg nominal payload, 1,300 mm reach and high arm performance for flexible corporate applications.",
  },
  decisiveData: {
    es: "MiR250 · UR15 · 15 kg · 1,300 mm",
    en: "MiR250 · UR15 · 15 kg · 1,300 mm",
  },
  ctaLabel: {
    es: "Comparar MC250-15 y MC250-12",
    en: "Compare MC250-15 and MC250-12",
  },
  whenToSelect: {
    es: [
      "Se requiere el UR15 de nueva generación sobre base MiR250.",
      "La carga nominal es 15 kg con 1,300 mm de alcance.",
      "Las aplicaciones corporativas necesitan alto desempeño del brazo en ciclos móviles.",
      "Para comparar con e-Series de alcance similar, evalúe MC250-12.",
    ],
    en: [
      "The newer-generation UR15 on a MiR250 base is required.",
      "Nominal payload is 15 kg with 1,300 mm reach.",
      "Corporate applications need high arm performance in mobile cycles.",
      "To compare with a similar-reach e-Series option, evaluate MC250-12.",
    ],
  },
  applications: {
    es: "Aplicaciones corporativas flexibles con alto desempeño del brazo.",
    en: "Flexible corporate applications with high arm performance.",
  },
  badges: { es: ["MC250", "UR15"], en: ["MC250", "UR15"] },
});

const MC600_20: McLandingVariant = mcBase({
  id: "mc600-20",
  name: "MC600-20",
  partNumber: "110092",
  base: "MiR600",
  arm: "UR20",
  armPayload: "20 kg",
  armPayloadNum: 20,
  armReach: "1,750 mm",
  armReachNum: 1750,
  imageFile: "mc600 20.png",
  extraSpecs: [
    spec(
      "Capacidad extendida del brazo",
      "Extended arm capacity",
      "Hasta 25 kg bajo condiciones definidas",
      "Up to 25 kg under defined conditions",
    ),
  ],
  seoTitle: {
    es: "MC600-20 México | Mobile Cobot MiR600 + UR20",
    en: "MC600-20 Mexico | Mobile Cobot MiR600 + UR20",
  },
  seoDescription: {
    es: "MC600-20 estándar P/N 110092. Mobile Cobot con MiR600 y UR20 de 20 kg (hasta 25 kg) y 1,750 mm, integrado por HTL.",
    en: "Standard MC600-20 P/N 110092. Mobile Cobot with MiR600 and UR20 at 20 kg (up to 25 kg) and 1,750 mm, integrated by HTL.",
  },
  headline: {
    es: "MC600-20: manipulación móvil de largo alcance",
    en: "MC600-20: long-reach mobile handling",
  },
  subhead: {
    es: "Mobile Cobot · MiR600 · UR20 · 20 kg",
    en: "Mobile Cobot · MiR600 · UR20 · 20 kg",
  },
  intro: {
    es: "Integra MiR600 y UR20 para aplicaciones de mayor carga y alcance. La plataforma está orientada a manipulación de piezas, atención de máquinas y procesos distribuidos que requieren una base de mayor capacidad.",
    en: "It integrates MiR600 and UR20 for higher payload and reach applications. The platform targets part handling, machine tending and distributed processes that need a higher-capacity base.",
  },
  decisiveData: {
    es: "MiR600 · UR20 · 20 kg · hasta 25 kg · 1,750 mm",
    en: "MiR600 · UR20 · 20 kg · up to 25 kg · 1,750 mm",
  },
  ctaLabel: { es: "Evaluar MC600-20", en: "Evaluate MC600-20" },
  whenToSelect: {
    es: [
      "Se requiere mayor carga y alcance sobre base MiR600.",
      "El brazo UR20 ofrece 20 kg nominales, hasta 25 kg bajo condiciones definidas, y 1,750 mm.",
      "La aplicación es manipulación de piezas, atención de máquinas o procesos distribuidos.",
    ],
    en: [
      "Higher payload and reach on a MiR600 base are required.",
      "The UR20 arm offers 20 kg nominal, up to 25 kg under defined conditions, and 1,750 mm.",
      "The application is part handling, machine tending or distributed processes.",
    ],
  },
  applications: {
    es: "Manipulación de piezas, atención de máquinas y procesos distribuidos de mayor capacidad.",
    en: "Part handling, machine tending and higher-capacity distributed processes.",
  },
  badges: { es: ["MC600", "UR20"], en: ["MC600", "UR20"] },
});

const MC600_30: McLandingVariant = mcBase({
  id: "mc600-30",
  name: "MC600-30",
  partNumber: "110094",
  base: "MiR600",
  arm: "UR30",
  armPayload: "30 kg",
  armPayloadNum: 30,
  armReach: "1,300 mm",
  armReachNum: 1300,
  imageFile: "mc600 30.png",
  extraSpecs: [
    spec(
      "Capacidad extendida del brazo",
      "Extended arm capacity",
      "Hasta 35 kg bajo condiciones definidas",
      "Up to 35 kg under defined conditions",
    ),
  ],
  seoTitle: {
    es: "MC600-30 México | Mobile Cobot MiR600 + UR30",
    en: "MC600-30 Mexico | Mobile Cobot MiR600 + UR30",
  },
  seoDescription: {
    es: "MC600-30 estándar P/N 110094. Mobile Cobot con MiR600 y UR30 de 30 kg (hasta 35 kg) y 1,300 mm, integrado por HTL.",
    en: "Standard MC600-30 P/N 110094. Mobile Cobot with MiR600 and UR30 at 30 kg (up to 35 kg) and 1,300 mm, integrated by HTL.",
  },
  headline: {
    es: "MC600-30: manipulación móvil para cargas pesadas",
    en: "MC600-30: mobile handling for heavy loads",
  },
  subhead: {
    es: "Mobile Cobot · MiR600 · UR30 · 30 kg",
    en: "Mobile Cobot · MiR600 · UR30 · 30 kg",
  },
  intro: {
    es: "Combina la plataforma MiR600 con UR30 para llevar una capacidad de manipulación superior a diferentes estaciones. Cada proyecto requiere validación detallada de estabilidad, herramienta, carga y acoplamiento.",
    en: "It combines the MiR600 platform with UR30 to bring higher handling capacity to different stations. Every project requires detailed validation of stability, tooling, payload and docking.",
  },
  decisiveData: {
    es: "MiR600 · UR30 · 30 kg · hasta 35 kg · 1,300 mm",
    en: "MiR600 · UR30 · 30 kg · up to 35 kg · 1,300 mm",
  },
  ctaLabel: { es: "Evaluar MC600-30", en: "Evaluate MC600-30" },
  whenToSelect: {
    es: [
      "Se requiere llevar una capacidad de manipulación superior a distintas estaciones.",
      "El brazo UR30 ofrece 30 kg nominales, hasta 35 kg bajo condiciones definidas, y 1,300 mm.",
      "El proyecto exige validación detallada de estabilidad, herramienta, carga y acoplamiento.",
    ],
    en: [
      "Higher handling capacity must be brought to different stations.",
      "The UR30 arm offers 30 kg nominal, up to 35 kg under defined conditions, and 1,300 mm.",
      "The project requires detailed validation of stability, tooling, payload and docking.",
    ],
  },
  applications: {
    es: "Manipulación móvil de cargas pesadas entre estaciones, sujeta a validación de estabilidad y acoplamiento.",
    en: "Mobile heavy-load handling between stations, subject to stability and docking validation.",
  },
  badges: { es: ["MC600", "UR30"], en: ["MC600", "UR30"] },
});

export const MC_LANDINGS: Record<McLandingSlug, McLandingVariant> = {
  "mc250-7e": MC250_7,
  "mc250-12e": MC250_12,
  "mc250-16e": MC250_16,
  "mc250-15": MC250_15,
  "mc600-20": MC600_20,
  "mc600-30": MC600_30,
};

export function isMcLandingSlug(slug: string): slug is McLandingSlug {
  return (MC_LANDING_SLUGS as readonly string[]).includes(slug);
}

export function getMcLanding(slug: string): McLandingVariant | null {
  if (!isMcLandingSlug(slug)) return null;
  return MC_LANDINGS[slug];
}

export type McFamilyLineupRow = {
  slug: McLandingSlug;
  name: string;
  partNumber: string;
  base: string;
  arm: string;
  armPayload: string;
  armReach: string;
};

/** Tabla de selección rápida de la landing de familia (§3.1). */
export const MC_FAMILY_LINEUP: readonly McFamilyLineupRow[] = [
  {
    slug: "mc250-7e",
    name: "MC250-7",
    partNumber: "121010",
    base: "MiR250",
    arm: "UR7e",
    armPayload: "7.5 kg",
    armReach: "850 mm",
  },
  {
    slug: "mc250-12e",
    name: "MC250-12",
    partNumber: "121012",
    base: "MiR250",
    arm: "UR12e",
    armPayload: "12.5 kg",
    armReach: "1,300 mm",
  },
  {
    slug: "mc250-15",
    name: "MC250-15",
    partNumber: "110300",
    base: "MiR250",
    arm: "UR15",
    armPayload: "15 kg",
    armReach: "1,300 mm",
  },
  {
    slug: "mc250-16e",
    name: "MC250-16",
    partNumber: "110067",
    base: "MiR250",
    arm: "UR16e",
    armPayload: "16 kg",
    armReach: "900 mm",
  },
  {
    slug: "mc600-20",
    name: "MC600-20",
    partNumber: "110092",
    base: "MiR600",
    arm: "UR20",
    armPayload: "20 kg",
    armReach: "1,750 mm",
  },
  {
    slug: "mc600-30",
    name: "MC600-30",
    partNumber: "110094",
    base: "MiR600",
    arm: "UR30",
    armPayload: "30 kg",
    armReach: "1,300 mm",
  },
];

export const MC_FAMILY_LANDING = {
  seoTitle: {
    es: "Mobile Cobots México | Convergencia Universal Robots y MiR",
    en: "Mobile Cobots Mexico | Universal Robots and MiR convergence",
  },
  seoDescription: {
    es: "Mobile Cobots: manipulación colaborativa UR y movilidad MiR en una plataforma. HTL integra navegación, acoplamiento, herramienta y estaciones como GSI de Teradyne Robotics.",
    en: "Mobile Cobots: UR collaborative handling and MiR mobility on one platform. HTL integrates navigation, docking, tooling and stations as a Teradyne Robotics GSI.",
  },
  headline: {
    es: "Mobile Cobots: la convergencia de Universal Robots y MiR",
    en: "Mobile Cobots: the convergence of Universal Robots and MiR",
  },
  subhead: {
    es: "Teradyne Robotics · MiR + Universal Robots",
    en: "Teradyne Robotics · MiR + Universal Robots",
  },
  intro: {
    es: "Los Mobile Cobots reúnen las dos marcas que conforman Teradyne Robotics: la manipulación colaborativa de Universal Robots y la movilidad autónoma de MiR. El resultado es una plataforma capaz de viajar entre estaciones y ejecutar diferentes tareas con un mismo sistema.",
    en: "Mobile Cobots bring together the two brands that make up Teradyne Robotics: Universal Robots collaborative handling and MiR autonomous mobility. The result is a platform that can travel between stations and execute different tasks with one system.",
  },
  gsiNote: HTL_MC_INTEGRATION,
  capacityNote: PLATFORM_CAPACITY_NOTE,
  ctaLabel: {
    es: "Evaluar una aplicación Mobile Cobot",
    en: "Evaluate a Mobile Cobot application",
  },
  imageSrc: mirImage("mc250.png"),
  heroHighlights: [
    {
      es: "Manipulación colaborativa UR + movilidad MiR",
      en: "UR collaborative handling + MiR mobility",
    },
    {
      es: "Una plataforma entre múltiples estaciones",
      en: "One platform across multiple stations",
    },
    {
      es: "Integración GSI Teradyne Robotics por HTL",
      en: "Teradyne Robotics GSI integration by HTL",
    },
  ],
} as const;

export function mcFamilySearchKeywords(): string[] {
  const keywords = [
    "Mobile Cobots",
    "mobile cobot",
    "mobile cobots",
    "MC250",
    "MC600",
    "Teradyne Robotics",
    "evaluar una aplicación Mobile Cobot",
  ];
  for (const row of MC_FAMILY_LINEUP) {
    keywords.push(
      row.name,
      row.partNumber,
      `P/N ${row.partNumber}`,
      `${row.name} ${row.partNumber}`,
    );
  }
  return keywords;
}

export function mcLandingSearchKeywords(slug: string): string[] {
  const variant = getMcLanding(slug);
  if (!variant) return [];
  return [
    variant.name,
    variant.partNumber,
    `P/N ${variant.partNumber}`,
    `PN ${variant.partNumber}`,
    `número de parte ${variant.partNumber}`,
    `part number ${variant.partNumber}`,
    `comprar ${variant.name} México`,
    `buy ${variant.name} Mexico`,
    `${variant.name} ${variant.partNumber}`,
    "mobile cobot",
    "mobile cobots",
    "MC250",
    "MC600",
  ];
}

export function mcLandingJsonLdGraph(
  slug: string,
  locale: Locale,
): Record<string, unknown>[] {
  const variant = getMcLanding(slug);
  if (!variant || !isMcLandingSlug(slug)) return [];
  const url = `${SITE_URL.replace(/\/$/, "")}${mirSolutionProductPath(
    slug as MirSolutionProductSlug,
    locale,
  )}`;
  return [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: variant.name,
      description: variant.seoDescription[locale],
      brand: { "@type": "Brand", name: "Teradyne Robotics" },
      model: variant.name,
      sku: variant.partNumber,
      mpn: variant.partNumber,
      image: variant.imageSrc.startsWith("http")
        ? variant.imageSrc
        : `${SITE_URL.replace(/\/$/, "")}${variant.imageSrc}`,
      url,
    },
  ];
}
