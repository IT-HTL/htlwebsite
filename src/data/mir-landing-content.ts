/**
 * Contenido maestro de landings MiR (AMR, accesorios, lifts, Charge y Fleet).
 *
 * Fuente: HTL_Landing_Pages_Portafolio_Colaborativo.md §2
 * No incluye Mobile Cobots (§3) ni la landing de familia (§2.1).
 */

import { mirImage } from "@/data/ec-shop-mir-extensions";
import type { Locale } from "@/data/navigation";
import type { RobotBarMetric, ShowcaseRobot } from "@/data/robots";
import {
  eSeriesPageFields,
  joint,
  spec,
  type UrESeriesVariantContent,
} from "@/data/ur-e-series-content";
import { SITE_URL } from "@/lib/constants";
import {
  mirAmrProductPath,
  type MirAmrPageSlug,
} from "@/lib/mir-amr-routes";
import {
  MIR_ACCESSORY_PAGE_SLUGS,
  MIR_INFRA_PAGE_SLUGS,
  MIR_PALLET_LIFT_PAGE_SLUGS,
  mirSolutionProductPath,
} from "@/lib/mir-solution-routes";

const BAR_MAX = { payload: 1350, speed: 2 } as const;

const MIR_PARTS_COL1 = { es: "Refacción", en: "Spare part" } as const;

const MIR_PARTS_DISCLAIMER = {
  es: "Refacciones principales de referencia. Confirme versión de hardware y número de serie antes de cotizar una refacción.",
  en: "Principal spare parts for reference. Confirm hardware version and serial number before quoting a spare part.",
} as const;

export type MirLandingVariant = Omit<UrESeriesVariantContent, "id"> & {
  id: string;
};

const MIR_AMR_SLUGS = [
  "mir-250",
  "mir-600",
  "mir-1350",
  "mir-1200-palletjack",
] as const;

export const MIR_LANDING_SLUGS = [
  ...MIR_AMR_SLUGS,
  ...MIR_ACCESSORY_PAGE_SLUGS,
  ...MIR_PALLET_LIFT_PAGE_SLUGS,
  ...MIR_INFRA_PAGE_SLUGS,
] as const;

export type MirLandingSlug = (typeof MIR_LANDING_SLUGS)[number];

function payloadBar(
  value: number,
  label: Record<Locale, string> = { es: "Carga útil", en: "Payload" },
): RobotBarMetric {
  return {
    id: "payload",
    label,
    value,
    max: BAR_MAX.payload,
    unit: " kg",
    decimals: Number.isInteger(value) ? 0 : 1,
  };
}

function speedBar(value: number): RobotBarMetric {
  return {
    id: "speed",
    label: { es: "Velocidad máx.", en: "Max speed" },
    value,
    max: BAR_MAX.speed,
    unit: " m/s",
    decimals: 1,
  };
}

function htlMirSupport(name: string): Record<Locale, string> {
  return {
    es: `HTL distribuye e integra el ${name} de forma local como Global System Integrator de Teradyne Robotics. Incluye simulación y dimensionamiento de flota, MiR Fleet, APIs, PLC, puertas y elevadores, puesta en marcha, capacitación, mantenimiento y refacciones.`,
    en: `HTL distributes and integrates the ${name} locally as a Teradyne Robotics Global System Integrator. This includes fleet simulation and sizing, MiR Fleet, APIs, PLCs, doors and elevators, commissioning, training, maintenance and spare parts.`,
  };
}

function mirPartsTitle(name: string): Record<Locale, string> {
  return {
    es: `Refacciones principales ${name}`,
    en: `Principal ${name} spare parts`,
  };
}

export function mirQuoteHref(locale: Locale): string {
  return locale === "es"
    ? "/contacto?interest=amr"
    : "/en/contact?interest=amr";
}

export function mirLandingPageFields(variant: MirLandingVariant) {
  return eSeriesPageFields(variant);
}

export function variantToMirShowcaseRobot(
  variant: MirLandingVariant,
  slug: string,
  kind: "amr" | "solution",
): ShowcaseRobot {
  return {
    slug,
    name: variant.name,
    tagline: variant.subhead,
    overview: variant.intro,
    imageSrc: variant.imageSrc,
    mirKind: kind,
    bars: variant.bars,
    badges: variant.badges,
  };
}

export function mirLandingCtaCopy(variant: MirLandingVariant) {
  return {
    title: variant.ctaLabel,
    description: {
      es: "HTL analiza flujos, layout, tráfico, carga y throughput para seleccionar el robot, top module, estaciones y arquitectura de flota. Sin precios de lista: cada cotización valida disponibilidad y aplicación.",
      en: "HTL analyzes flows, layout, traffic, payload and throughput to select the robot, top module, stations and fleet architecture. No list prices: each quote validates availability and application.",
    },
    href: {
      es: mirQuoteHref("es"),
      en: mirQuoteHref("en"),
    },
  };
}

const MIR250: MirLandingVariant = {
  id: "mir250",
  name: "MiR250",
  partNumber: "100151",
  standardConfig: {
    es: "MiR250 Base Robot · P/N 100151",
    en: "MiR250 Base Robot · P/N 100151",
  },
  seoTitle: {
    es: "MiR250 México | AMR compacto de 250 kg",
    en: "MiR250 Mexico | Compact 250 kg AMR",
  },
  seoDescription: {
    es: "MiR250 estándar P/N 100151. AMR compacto de 250 kg y 2.0 m/s, integrado y respaldado por HTL.",
    en: "Standard MiR250 P/N 100151. Compact 250 kg AMR at 2.0 m/s, integrated and supported by HTL.",
  },
  headline: {
    es: "MiR250: AMR compacto y rápido para logística interna",
    en: "MiR250: compact, fast AMR for internal logistics",
  },
  subhead: {
    es: "MiR · 250 kg · 2.0 m/s",
    en: "MiR · 250 kg · 2.0 m/s",
  },
  intro: {
    es: "El MiR250 transporta hasta 250 kg en una plataforma compacta de 800 × 580 mm. Su velocidad máxima de 2.0 m/s y compatibilidad con MiR Fleet lo hacen adecuado para flujos dinámicos, pasillos reducidos y despliegues escalables.",
    en: "The MiR250 transports up to 250 kg on a compact 800 × 580 mm platform. Its 2.0 m/s top speed and MiR Fleet compatibility make it suitable for dynamic flows, tight aisles and scalable deployments.",
  },
  decisiveData: {
    es: "250 kg · 2.0 m/s · 800 × 580 mm · hasta 17.5 h sin carga",
    en: "250 kg · 2.0 m/s · 800 × 580 mm · up to 17.5 h unloaded",
  },
  ctaLabel: { es: "Evaluar rutas para MiR250", en: "Evaluate MiR250 routes" },
  whenToSelect: {
    es: [
      "Se requiere transportar hasta 250 kg en una plataforma compacta de 800 × 580 mm.",
      "La velocidad máxima de 2.0 m/s aporta valor en flujos dinámicos.",
      "Los pasillos son reducidos o el despliegue debe poder escalarse con MiR Fleet.",
    ],
    en: [
      "Transport of up to 250 kg is required on a compact 800 × 580 mm platform.",
      "A 2.0 m/s top speed adds value in dynamic flows.",
      "Aisles are tight or the deployment must scale with MiR Fleet.",
    ],
  },
  applications: {
    es: "Transporte de cajas, totes, materiales, WIP, racks ligeros, carros y suministro de líneas.",
    en: "Transport of boxes, totes, materials, WIP, light racks, carts and line supply.",
  },
  specs: [
    spec("Carga útil máxima", "Maximum payload", "250 kg"),
    spec("Velocidad máxima", "Maximum speed", "2.0 m/s"),
    spec("Dimensiones", "Dimensions", "800 × 580 × 300 mm"),
    spec("Peso", "Weight", "94 kg"),
    spec(
      "Tiempo activo",
      "Runtime",
      "Hasta 13 h con carga máxima; hasta 17.5 h sin carga",
      "Up to 13 h at maximum payload; up to 17.5 h unloaded",
    ),
    spec("Protección", "Protection", "IP21"),
    spec(
      "Seguridad",
      "Safety",
      "12 funciones según ISO 13849-1; diseño orientado a ISO 3691-4",
      "12 functions per ISO 13849-1; design oriented to ISO 3691-4",
    ),
    spec("Número de parte estándar", "Standard part number", "100151"),
  ],
  joints: [
    joint("Batería MiR250/600/1350", "MiR250/600/1350 battery", "450744"),
    joint("Drive wheels, 2 piezas", "Drive wheels, 2 pcs", "450310"),
    joint("Caster wheels, 4 piezas", "Caster wheels, 4 pcs", "450491"),
    joint("Robot computer HW 2.0", "Robot computer HW 2.0", "450707"),
    joint("Cámara MiR250", "MiR250 camera", "450314"),
    joint(
      "Scanner NanoScan frontal/trasero",
      "Front/rear NanoScan scanner",
      "450324",
    ),
  ],
  relatedSolutions: {
    es: "MiR250 Shelf Carrier, MiR250 Hook, MC250 y top modules aprobados mediante MiR Go.",
    en: "MiR250 Shelf Carrier, MiR250 Hook, MC250 and top modules approved through MiR Go.",
  },
  htlIntegration: htlMirSupport("MiR250"),
  imageSrc: mirImage("mir250.png"),
  bars: [payloadBar(250), speedBar(2.0)],
  badges: { es: ["AMR", "250 kg"], en: ["AMR", "250 kg"] },
  partsTitle: mirPartsTitle("MiR250"),
  partsCol1: MIR_PARTS_COL1,
  partsDisclaimer: MIR_PARTS_DISCLAIMER,
};

const MIR600: MirLandingVariant = {
  id: "mir600",
  name: "MiR600",
  partNumber: "100154",
  standardConfig: {
    es: "MiR600 Base · P/N 100154",
    en: "MiR600 Base · P/N 100154",
  },
  seoTitle: {
    es: "MiR600 México | AMR de 600 kg",
    en: "MiR600 Mexico | 600 kg AMR",
  },
  seoDescription: {
    es: "MiR600 estándar P/N 100154. AMR de 600 kg y 2.0 m/s con protección IP52, integrado y respaldado por HTL.",
    en: "Standard MiR600 P/N 100154. 600 kg AMR at 2.0 m/s with IP52 protection, integrated and supported by HTL.",
  },
  headline: {
    es: "MiR600: transporte autónomo de cargas pesadas a alta velocidad",
    en: "MiR600: autonomous heavy-load transport at high speed",
  },
  subhead: {
    es: "MiR · 600 kg · 2.0 m/s",
    en: "MiR · 600 kg · 2.0 m/s",
  },
  intro: {
    es: "El MiR600 mueve hasta 600 kg a una velocidad máxima de 2.0 m/s. Su protección IP52 y funciones de seguridad certificadas por TÜV lo convierten en una plataforma robusta para cargas pesadas, palés, racks y top modules industriales.",
    en: "The MiR600 moves up to 600 kg at a maximum speed of 2.0 m/s. IP52 protection and TÜV-certified safety functions make it a robust platform for heavy loads, pallets, racks and industrial top modules.",
  },
  decisiveData: {
    es: "600 kg · 2.0 m/s · IP52 · 13 funciones de seguridad",
    en: "600 kg · 2.0 m/s · IP52 · 13 safety functions",
  },
  ctaLabel: {
    es: "Dimensionar una solución MiR600",
    en: "Size a MiR600 solution",
  },
  whenToSelect: {
    es: [
      "Se requiere mover hasta 600 kg a una velocidad máxima de 2.0 m/s.",
      "La aplicación necesita protección IP52 y funciones de seguridad certificadas por TÜV.",
      "Las cargas son palés, racks pesados, materiales de producción o plataformas MC600.",
    ],
    en: [
      "Moving up to 600 kg at a 2.0 m/s top speed is required.",
      "The application needs IP52 protection and TÜV-certified safety functions.",
      "Loads are pallets, heavy racks, production materials or MC600 platforms.",
    ],
  },
  applications: {
    es: "Palés, racks pesados, materiales de producción, cargas industriales y plataformas MC600.",
    en: "Pallets, heavy racks, production materials, industrial loads and MC600 platforms.",
  },
  specs: [
    spec("Carga útil máxima", "Maximum payload", "600 kg"),
    spec("Velocidad máxima", "Maximum speed", "2.0 m/s"),
    spec("Dimensiones", "Dimensions", "1,350 × 910 × 322 mm"),
    spec("Superficie de carga", "Load surface", "1,304 × 864 mm"),
    spec("Peso", "Weight", "240 kg"),
    spec(
      "Tiempo activo",
      "Runtime",
      "Hasta 8.5 h con carga máxima; hasta 11 h sin carga",
      "Up to 8.5 h at maximum payload; up to 11 h unloaded",
    ),
    spec("Protección", "Protection", "IP52"),
    spec("Número de parte estándar", "Standard part number", "100154"),
  ],
  joints: [
    joint("Batería MiR250/600/1350", "MiR250/600/1350 battery", "450744"),
    joint("Drive wheels, 2 piezas", "Drive wheels, 2 pcs", "450545"),
    joint("Motor controller", "Motor controller", "450549"),
    joint("Processing Unit", "Processing Unit", "450295"),
    joint(
      "SICK Scanner MicroScan 3 EFI-Pro",
      "SICK Scanner MicroScan 3 EFI-Pro",
      "450173",
    ),
    joint("Cámara 3D D435", "D435 3D camera", "450126"),
  ],
  htlIntegration: htlMirSupport("MiR600"),
  imageSrc: mirImage("mir600.png"),
  bars: [payloadBar(600), speedBar(2.0)],
  badges: { es: ["AMR", "600 kg"], en: ["AMR", "600 kg"] },
  partsTitle: mirPartsTitle("MiR600"),
  partsCol1: MIR_PARTS_COL1,
  partsDisclaimer: MIR_PARTS_DISCLAIMER,
};

const MIR1350: MirLandingVariant = {
  id: "mir1350",
  name: "MiR1350",
  partNumber: "100155",
  standardConfig: {
    es: "MiR1350 Base · P/N 100155",
    en: "MiR1350 Base · P/N 100155",
  },
  seoTitle: {
    es: "MiR1350 México | AMR de 1,350 kg",
    en: "MiR1350 Mexico | 1,350 kg AMR",
  },
  seoDescription: {
    es: "MiR1350 estándar P/N 100155. AMR de 1,350 kg y 1.2 m/s con protección IP52, integrado y respaldado por HTL.",
    en: "Standard MiR1350 P/N 100155. 1,350 kg AMR at 1.2 m/s with IP52 protection, integrated and supported by HTL.",
  },
  headline: {
    es: "MiR1350: capacidad autónoma para cargas de hasta 1,350 kg",
    en: "MiR1350: autonomous capacity for loads up to 1,350 kg",
  },
  subhead: {
    es: "MiR · 1,350 kg · 1.2 m/s",
    en: "MiR · 1,350 kg · 1.2 m/s",
  },
  intro: {
    es: "El MiR1350 es la plataforma de mayor capacidad de MiR para transporte interno. Mueve hasta 1,350 kg y está diseñado para automatizar cargas pesadas que normalmente requieren montacargas o equipo manual especializado.",
    en: "The MiR1350 is MiR's highest-capacity platform for internal transport. It moves up to 1,350 kg and is designed to automate heavy loads that normally require forklifts or specialized manual equipment.",
  },
  decisiveData: {
    es: "1,350 kg · 1.2 m/s · IP52 · 13 funciones de seguridad",
    en: "1,350 kg · 1.2 m/s · IP52 · 13 safety functions",
  },
  ctaLabel: {
    es: "Evaluar transporte pesado",
    en: "Evaluate heavy transport",
  },
  whenToSelect: {
    es: [
      "Se requiere la plataforma de mayor capacidad de MiR para transporte interno.",
      "Las cargas llegan hasta 1,350 kg.",
      "Hoy esas cargas se mueven con montacargas o equipo manual especializado.",
    ],
    en: [
      "MiR's highest-capacity internal transport platform is required.",
      "Loads reach up to 1,350 kg.",
      "Those loads are currently moved with forklifts or specialized manual equipment.",
    ],
  },
  applications: {
    es: "Transporte de cargas industriales, racks pesados, palés, estaciones de almacenamiento y materiales de gran volumen.",
    en: "Transport of industrial loads, heavy racks, pallets, storage stations and high-volume materials.",
  },
  specs: [
    spec("Carga útil máxima", "Maximum payload", "1,350 kg"),
    spec("Velocidad máxima", "Maximum speed", "1.2 m/s"),
    spec("Dimensiones", "Dimensions", "1,350 × 910 × 322 mm"),
    spec("Superficie de carga", "Load surface", "1,304 × 864 mm"),
    spec("Peso", "Weight", "244 kg"),
    spec(
      "Tiempo activo",
      "Runtime",
      "6 h 45 min con carga máxima; hasta 9 h 50 min sin carga",
      "6 h 45 min at maximum payload; up to 9 h 50 min unloaded",
    ),
    spec("Protección", "Protection", "IP52"),
    spec("Número de parte estándar", "Standard part number", "100155"),
  ],
  joints: [
    joint("Batería MiR250/600/1350", "MiR250/600/1350 battery", "450744"),
    joint("Drive wheels, 2 piezas", "Drive wheels, 2 pcs", "450545"),
    joint("Motor controller", "Motor controller", "450549"),
    joint("Processing Unit", "Processing Unit", "450295"),
    joint(
      "SICK Scanner MicroScan 3 EFI-Pro",
      "SICK Scanner MicroScan 3 EFI-Pro",
      "450173",
    ),
    joint("Cámara 3D D435", "D435 3D camera", "450126"),
  ],
  htlIntegration: htlMirSupport("MiR1350"),
  imageSrc: mirImage("mir1350.png"),
  bars: [payloadBar(1350), speedBar(1.2)],
  badges: { es: ["AMR", "1,350 kg"], en: ["AMR", "1,350 kg"] },
  partsTitle: mirPartsTitle("MiR1350"),
  partsCol1: MIR_PARTS_COL1,
  partsDisclaimer: MIR_PARTS_DISCLAIMER,
};

const MIR1200_PALLET_JACK: MirLandingVariant = {
  id: "mir1200-palletjack",
  name: "MiR1200 Pallet Jack",
  partNumber: "100101",
  standardConfig: {
    es: "MiR1200 Pallet Jack EU · P/N 100101",
    en: "MiR1200 Pallet Jack EU · P/N 100101",
  },
  seoTitle: {
    es: "MiR1200 Pallet Jack México | AMR de 1,200 kg",
    en: "MiR1200 Pallet Jack Mexico | 1,200 kg AMR",
  },
  seoDescription: {
    es: "MiR1200 Pallet Jack EU estándar P/N 100101. Movimiento autónomo de palés de hasta 1,200 kg, integrado por HTL.",
    en: "Standard MiR1200 Pallet Jack EU P/N 100101. Autonomous pallet movement up to 1,200 kg, integrated by HTL.",
  },
  headline: {
    es: "MiR1200 Pallet Jack: movimiento autónomo de palés sin top module externo",
    en: "MiR1200 Pallet Jack: autonomous pallet movement without an external top module",
  },
  subhead: {
    es: "MiR · hasta 1,200 kg",
    en: "MiR · up to 1,200 kg",
  },
  intro: {
    es: "El MiR1200 Pallet Jack está diseñado específicamente para detectar, recoger y transportar palés de hasta 1,200 kg. Su arquitectura integra la función de pallet jack dentro de la plataforma móvil y está orientada a flujos de almacén y manufactura.",
    en: "The MiR1200 Pallet Jack is designed specifically to detect, pick and transport pallets up to 1,200 kg. Its architecture integrates the pallet-jack function into the mobile platform and is oriented to warehouse and manufacturing flows.",
  },
  decisiveData: {
    es: "hasta 1,200 kg",
    en: "up to 1,200 kg",
  },
  ctaLabel: {
    es: "Evaluar manejo autónomo de palés",
    en: "Evaluate autonomous pallet handling",
  },
  whenToSelect: {
    es: [
      "Se requiere detectar, recoger y transportar palés de hasta 1,200 kg.",
      "La función de pallet jack debe ir integrada en la plataforma, sin top module externo.",
      "Los flujos son de almacén y manufactura.",
    ],
    en: [
      "Detecting, picking and transporting pallets up to 1,200 kg is required.",
      "The pallet-jack function must be integrated in the platform, without an external top module.",
      "Flows are warehouse and manufacturing.",
    ],
  },
  applications: {
    es: "Movimiento de palés entre almacén y producción, suministro de línea, transferencia entre áreas, staging y transporte repetitivo de cargas paletizadas.",
    en: "Pallet movement between warehouse and production, line supply, transfer between areas, staging and repetitive palletized-load transport.",
  },
  specs: [
    spec("Carga útil máxima", "Maximum payload", "1,200 kg"),
    spec(
      "Velocidad máxima",
      "Maximum speed",
      "Según configuración oficial vigente",
      "Per the current official configuration",
    ),
    spec("Número de parte estándar", "Standard part number", "100101"),
  ],
  joints: [],
  htlIntegration: {
    es: "HTL valida tipo y condición del palé, orientación de entrada, carga, estabilidad, envoltura, superficie del piso, pasillos, estaciones de entrega, tráfico y throughput.",
    en: "HTL validates pallet type and condition, entry orientation, load, stability, wrapping, floor surface, aisles, delivery stations, traffic and throughput.",
  },
  imageSrc: mirImage("mir1200palletjack.png"),
  bars: [payloadBar(1200)],
  badges: { es: ["Pallet Jack", "1,200 kg"], en: ["Pallet Jack", "1,200 kg"] },
};

const MIR250_SHELF_CARRIER: MirLandingVariant = {
  id: "mir-250-shelf-carrier",
  name: "MiR250 Shelf Carrier",
  partNumber: "110018",
  standardConfig: {
    es: "MiR250 Shelf Carrier · P/N 110018",
    en: "MiR250 Shelf Carrier · P/N 110018",
  },
  seoTitle: {
    es: "MiR250 Shelf Carrier México | Racks de hasta 300 kg",
    en: "MiR250 Shelf Carrier Mexico | Racks up to 300 kg",
  },
  seoDescription: {
    es: "MiR250 Shelf Carrier estándar P/N 110018. Transporte autónomo de racks y estanterías de hasta 300 kg, integrado por HTL.",
    en: "Standard MiR250 Shelf Carrier P/N 110018. Autonomous rack and shelf transport up to 300 kg, integrated by HTL.",
  },
  headline: {
    es: "MiR250 Shelf Carrier: transporte autónomo de racks y estanterías",
    en: "MiR250 Shelf Carrier: autonomous rack and shelf transport",
  },
  subhead: {
    es: "MiR · 300 kg · 1.2 m/s",
    en: "MiR · 300 kg · 1.2 m/s",
  },
  intro: {
    es: "MiR250 Shelf Carrier recoge y entrega racks, cajas, estanterías o carros de hasta 300 kg. Permite que un mismo MiR250 atienda múltiples estructuras móviles en lugar de mantener una carga fija sobre el robot.",
    en: "The MiR250 Shelf Carrier picks and delivers racks, boxes, shelves or carts up to 300 kg. It lets one MiR250 serve multiple mobile structures instead of keeping a fixed load on the robot.",
  },
  decisiveData: {
    es: "300 kg · 1.2 m/s · hasta 10 h",
    en: "300 kg · 1.2 m/s · up to 10 h",
  },
  ctaLabel: {
    es: "Evaluar racks para Shelf Carrier",
    en: "Evaluate racks for Shelf Carrier",
  },
  whenToSelect: {
    es: [
      "Se requiere recoger y entregar racks, cajas, estanterías o carros de hasta 300 kg.",
      "Un mismo MiR250 debe atender múltiples estructuras móviles.",
      "No conviene mantener una carga fija sobre el robot.",
    ],
    en: [
      "Picking and delivering racks, boxes, shelves or carts up to 300 kg is required.",
      "One MiR250 must serve multiple mobile structures.",
      "Keeping a fixed load on the robot is not suitable.",
    ],
  },
  applications: {
    es: "Movimiento de racks, WIP, kitting, totes, estanterías y suministro de líneas.",
    en: "Movement of racks, WIP, kitting, totes, shelves and line supply.",
  },
  specs: [
    spec("Carga útil máxima", "Maximum payload", "300 kg"),
    spec("Velocidad máxima", "Maximum speed", "1.2 m/s"),
    spec("Tiempo activo", "Runtime", "Hasta 10 h", "Up to 10 h"),
    spec("Número de parte estándar", "Standard part number", "110018"),
  ],
  joints: [],
  htlIntegration: {
    es: "Diseño o validación del rack, puntos de recolección, rutas, MiR Fleet, seguridad, estaciones, pruebas y capacitación.",
    en: "Rack design or validation, pickup points, routes, MiR Fleet, safety, stations, testing and training.",
  },
  imageSrc: mirImage("mir250 shelf carrier.png"),
  bars: [payloadBar(300), speedBar(1.2)],
  badges: { es: ["Shelf Carrier", "300 kg"], en: ["Shelf Carrier", "300 kg"] },
};

const MIR250_HOOK: MirLandingVariant = {
  id: "mir-250-hook",
  name: "MiR250 Hook",
  partNumber: "110043",
  standardConfig: {
    es: "MiR250 Hook · P/N 110043",
    en: "MiR250 Hook · P/N 110043",
  },
  seoTitle: {
    es: "MiR250 Hook México | Remolque de hasta 500 kg",
    en: "MiR250 Hook Mexico | Towing up to 500 kg",
  },
  seoDescription: {
    es: "MiR250 Hook estándar P/N 110043. Remolque autónomo de carros existentes de hasta 500 kg, integrado por HTL.",
    en: "Standard MiR250 Hook P/N 110043. Autonomous towing of existing carts up to 500 kg, integrated by HTL.",
  },
  headline: {
    es: "MiR250 Hook: automatice el transporte de carros existentes",
    en: "MiR250 Hook: automate transport of existing carts",
  },
  subhead: {
    es: "MiR · hasta 500 kg remolcados",
    en: "MiR · up to 500 kg towed",
  },
  intro: {
    es: "MiR250 Hook identifica, recoge y remolca carros de diferentes alturas mediante marcadores. Puede manejar cargas remolcadas de hasta 500 kg y permite automatizar flujos sin sustituir todos los carros existentes.",
    en: "The MiR250 Hook identifies, picks and tows carts of different heights using markers. It can handle towed loads up to 500 kg and automates flows without replacing every existing cart.",
  },
  decisiveData: {
    es: "hasta 500 kg remolcados",
    en: "up to 500 kg towed",
  },
  ctaLabel: {
    es: "Validar carros para MiR Hook",
    en: "Validate carts for MiR Hook",
  },
  whenToSelect: {
    es: [
      "Se requiere identificar, recoger y remolcar carros de diferentes alturas.",
      "Las cargas remolcadas llegan hasta 500 kg.",
      "Conviene automatizar flujos sin sustituir todos los carros existentes.",
    ],
    en: [
      "Identifying, picking and towing carts of different heights is required.",
      "Towed loads reach up to 500 kg.",
      "Flows should be automated without replacing every existing cart.",
    ],
  },
  applications: {
    es: "Carros de materiales, trolleys, jaulas, transporte de WIP, rutas milk-run y suministro de producción.",
    en: "Material carts, trolleys, cages, WIP transport, milk-run routes and production supply.",
  },
  specs: [
    spec(
      "Carga remolcada",
      "Towed load",
      "Hasta 500 kg",
      "Up to 500 kg",
    ),
    spec("Número de parte estándar", "Standard part number", "110043"),
  ],
  joints: [],
  htlIntegration: {
    es: "HTL valida geometría del carro, punto de enganche, ruedas, resistencia al rodamiento, estabilidad, pasillos, giros y zonas de entrega.",
    en: "HTL validates cart geometry, hitch point, wheels, rolling resistance, stability, aisles, turns and delivery zones.",
  },
  imageSrc: mirImage("mir250 hook.png"),
  bars: [
    payloadBar(500, { es: "Carga remolcada", en: "Towed load" }),
  ],
  badges: { es: ["Hook", "500 kg"], en: ["Hook", "500 kg"] },
};

const MIR600_PALLET_LIFT: MirLandingVariant = {
  id: "mir-600-pallet-lift",
  name: "MiR Pallet Lift 600",
  partNumber: "110045",
  standardConfig: {
    es: "MiR600 Pallet Lift · P/N 110045",
    en: "MiR600 Pallet Lift · P/N 110045",
  },
  seoTitle: {
    es: "MiR Pallet Lift 600 México | Palés con MiR600",
    en: "MiR Pallet Lift 600 Mexico | Pallets with MiR600",
  },
  seoDescription: {
    es: "MiR600 Pallet Lift estándar P/N 110045. Transporte autónomo de palés con capacidad de 600 kg según configuración validada, integrado por HTL.",
    en: "Standard MiR600 Pallet Lift P/N 110045. Autonomous pallet transport with 600 kg capacity subject to validated configuration, integrated by HTL.",
  },
  headline: {
    es: "MiR Pallet Lift 600: transporte autónomo de palés con capacidad de 600 kg",
    en: "MiR Pallet Lift 600: autonomous pallet transport with 600 kg capacity",
  },
  subhead: {
    es: "MiR600 · hasta 600 kg",
    en: "MiR600 · up to 600 kg",
  },
  intro: {
    es: "La combinación MiR600 Pallet Lift recoge, transporta y entrega palés mediante estaciones de pallet rack, sin depender de un montacargas para cada movimiento repetitivo.",
    en: "The MiR600 Pallet Lift combination picks, transports and delivers pallets via pallet-rack stations, without depending on a forklift for every repetitive move.",
  },
  decisiveData: {
    es: "MiR600 · hasta 600 kg según configuración validada",
    en: "MiR600 · up to 600 kg subject to validated configuration",
  },
  ctaLabel: {
    es: "Dimensionar Pallet Lift 600",
    en: "Size Pallet Lift 600",
  },
  whenToSelect: {
    es: [
      "Se requiere recoger, transportar y entregar palés con una plataforma MiR600.",
      "La capacidad es de hasta 600 kg según configuración validada.",
      "Los movimientos repetitivos no deben depender de un montacargas en cada ciclo.",
    ],
    en: [
      "Picking, transporting and delivering pallets with a MiR600 platform is required.",
      "Capacity is up to 600 kg subject to validated configuration.",
      "Repetitive moves should not depend on a forklift every cycle.",
    ],
  },
  applications: {
    es: "Transferencia de palés, staging, almacén a producción, producto terminado y flujo entre procesos.",
    en: "Pallet transfer, staging, warehouse to production, finished goods and flow between processes.",
  },
  specs: [
    spec("Plataforma", "Platform", "MiR600"),
    spec(
      "Carga útil máxima",
      "Maximum payload",
      "Hasta 600 kg, según configuración validada",
      "Up to 600 kg, subject to validated configuration",
    ),
    spec("Número de parte estándar", "Standard part number", "110045"),
  ],
  joints: [],
  htlIntegration: htlMirSupport("MiR Pallet Lift 600"),
  imageSrc: mirImage("mir600 pallet lift.png"),
  bars: [payloadBar(600)],
  badges: { es: ["Pallet Lift", "600 kg"], en: ["Pallet Lift", "600 kg"] },
};

const MIR1350_PALLET_LIFT: MirLandingVariant = {
  id: "mir-1350-pallet-lift",
  name: "MiR Pallet Lift 1350",
  partNumber: "110048",
  standardConfig: {
    es: "MiR1350 Pallet Lift · P/N 110048",
    en: "MiR1350 Pallet Lift · P/N 110048",
  },
  seoTitle: {
    es: "MiR Pallet Lift 1350 México | Palés pesados con MiR1350",
    en: "MiR Pallet Lift 1350 Mexico | Heavy pallets with MiR1350",
  },
  seoDescription: {
    es: "MiR1350 Pallet Lift estándar P/N 110048. Movimiento autónomo de palés pesados en plataforma de hasta 1,350 kg, integrado por HTL.",
    en: "Standard MiR1350 Pallet Lift P/N 110048. Autonomous heavy-pallet movement on a platform up to 1,350 kg, integrated by HTL.",
  },
  headline: {
    es: "MiR Pallet Lift 1350: movimiento autónomo de palés pesados",
    en: "MiR Pallet Lift 1350: autonomous movement of heavy pallets",
  },
  subhead: {
    es: "MiR1350 · hasta 1,350 kg",
    en: "MiR1350 · up to 1,350 kg",
  },
  intro: {
    es: "La solución MiR1350 Pallet Lift automatiza el transporte de palés y cargas pesadas mediante una plataforma de hasta 1,350 kg, sujeta al tipo de módulo, palé, rack y configuración final.",
    en: "The MiR1350 Pallet Lift solution automates transport of pallets and heavy loads on a platform of up to 1,350 kg, subject to module type, pallet, rack and final configuration.",
  },
  decisiveData: {
    es: "hasta 1,350 kg, sujeta a configuración final",
    en: "up to 1,350 kg, subject to final configuration",
  },
  ctaLabel: {
    es: "Evaluar Pallet Lift 1350",
    en: "Evaluate Pallet Lift 1350",
  },
  whenToSelect: {
    es: [
      "Se requiere automatizar palés y cargas pesadas sobre plataforma MiR1350.",
      "La capacidad es de hasta 1,350 kg, sujeta al tipo de módulo, palé, rack y configuración final.",
    ],
    en: [
      "Automating pallets and heavy loads on a MiR1350 platform is required.",
      "Capacity is up to 1,350 kg, subject to module type, pallet, rack and final configuration.",
    ],
  },
  applications: {
    es: "Cargas paletizadas pesadas, almacenamiento intermedio, transferencia de materiales y logística de producto terminado.",
    en: "Heavy palletized loads, intermediate storage, material transfer and finished-goods logistics.",
  },
  specs: [
    spec("Plataforma", "Platform", "MiR1350"),
    spec(
      "Carga útil máxima",
      "Maximum payload",
      "Hasta 1,350 kg, sujeta al tipo de módulo, palé, rack y configuración final",
      "Up to 1,350 kg, subject to module type, pallet, rack and final configuration",
    ),
    spec("Número de parte estándar", "Standard part number", "110048"),
  ],
  joints: [],
  htlIntegration: htlMirSupport("MiR Pallet Lift 1350"),
  imageSrc: mirImage("mir1350 pallet lift.png"),
  bars: [payloadBar(1350)],
  badges: { es: ["Pallet Lift", "1,350 kg"], en: ["Pallet Lift", "1,350 kg"] },
};

function euPalletLift(opts: {
  id: string;
  name: string;
  partNumber: string;
  platform: "MiR600" | "MiR1350";
  imageFile: string;
}): MirLandingVariant {
  return {
    id: opts.id,
    name: opts.name,
    partNumber: opts.partNumber,
    standardConfig: {
      es: `${opts.name} · P/N ${opts.partNumber}`,
      en: `${opts.name} · P/N ${opts.partNumber}`,
    },
    seoTitle: {
      es: `${opts.name} México | Palés europeos`,
      en: `${opts.name} Mexico | European pallets`,
    },
    seoDescription: {
      es: `${opts.name} estándar P/N ${opts.partNumber}. Configuración para palés europeos en plataforma ${opts.platform}, integrada por HTL.`,
      en: `Standard ${opts.name} P/N ${opts.partNumber}. European-pallet configuration on the ${opts.platform} platform, integrated by HTL.`,
    },
    headline: {
      es: "MiR EU Pallet Lift: manipulación autónoma de palés europeos",
      en: "MiR EU Pallet Lift: autonomous handling of European pallets",
    },
    subhead: {
      es: `${opts.platform} · palés europeos`,
      en: `${opts.platform} · European pallets`,
    },
    intro: {
      es: `Configuración específica para recoger y transportar palés europeos con plataformas MiR600 o MiR1350. HTL valida dimensiones, acceso, carga, rack y puntos de entrega. Esta página corresponde a ${opts.name}.`,
      en: `Specific configuration to pick and transport European pallets with MiR600 or MiR1350 platforms. HTL validates dimensions, access, load, rack and delivery points. This page covers ${opts.name}.`,
    },
    decisiveData: {
      es: `${opts.platform} · P/N ${opts.partNumber}`,
      en: `${opts.platform} · P/N ${opts.partNumber}`,
    },
    ctaLabel: {
      es: "Validar palé y estación",
      en: "Validate pallet and station",
    },
    whenToSelect: {
      es: [
        "Se requiere recoger y transportar palés europeos.",
        `La plataforma prevista es ${opts.platform}.`,
        "HTL debe validar dimensiones, acceso, carga, rack y puntos de entrega.",
      ],
      en: [
        "Picking and transporting European pallets is required.",
        `The intended platform is ${opts.platform}.`,
        "HTL must validate dimensions, access, load, rack and delivery points.",
      ],
    },
    applications: {
      es: "Manipulación autónoma de palés europeos.",
      en: "Autonomous handling of European pallets.",
    },
    specs: [
      spec("Plataforma", "Platform", opts.platform),
      spec("Número de parte estándar", "Standard part number", opts.partNumber),
    ],
    joints: [],
    htlIntegration: {
      es: "HTL valida dimensiones, acceso, carga, rack y puntos de entrega.",
      en: "HTL validates dimensions, access, load, rack and delivery points.",
    },
    imageSrc: mirImage(opts.imageFile),
    bars: [],
    badges: {
      es: ["EU Pallet Lift", opts.platform],
      en: ["EU Pallet Lift", opts.platform],
    },
  };
}

function shelfLift(opts: {
  id: string;
  name: string;
  partNumber: string;
  platform: "MiR600" | "MiR1350";
  imageFile: string;
}): MirLandingVariant {
  return {
    id: opts.id,
    name: opts.name,
    partNumber: opts.partNumber,
    standardConfig: {
      es: `${opts.name} · P/N ${opts.partNumber}`,
      en: `${opts.name} · P/N ${opts.partNumber}`,
    },
    seoTitle: {
      es: `${opts.name} México | Carros y racks`,
      en: `${opts.name} Mexico | Carts and racks`,
    },
    seoDescription: {
      es: `${opts.name} estándar P/N ${opts.partNumber}. Recoja y transporte carros o racks con ${opts.platform} sin modificar la instalación, integrado por HTL.`,
      en: `Standard ${opts.name} P/N ${opts.partNumber}. Pick and transport carts or racks with ${opts.platform} without modifying the facility, integrated by HTL.`,
    },
    headline: {
      es: "MiR Shelf Lift: recoja y transporte carros o racks sin modificar la instalación",
      en: "MiR Shelf Lift: pick and transport carts or racks without modifying the facility",
    },
    subhead: {
      es: `${opts.platform} · Shelf Lift`,
      en: `${opts.platform} · Shelf Lift`,
    },
    intro: {
      es: `MiR Shelf Lift permite que MiR600 o MiR1350 se posicione debajo de estructuras compatibles, las eleve y las transporte autónomamente. Es una alternativa para cargas que no se manejan en palé convencional. Esta página corresponde a ${opts.name}.`,
      en: `MiR Shelf Lift lets MiR600 or MiR1350 position under compatible structures, lift them and transport them autonomously. It is an alternative for loads that are not handled on a conventional pallet. This page covers ${opts.name}.`,
    },
    decisiveData: {
      es: `${opts.platform} · P/N ${opts.partNumber}`,
      en: `${opts.platform} · P/N ${opts.partNumber}`,
    },
    ctaLabel: {
      es: "Evaluar rack o estructura",
      en: "Evaluate rack or structure",
    },
    whenToSelect: {
      es: [
        `Se requiere que ${opts.platform} se posicione debajo de estructuras compatibles, las eleve y las transporte.`,
        "Las cargas no se manejan en palé convencional.",
        "No se debe modificar la instalación para el transporte.",
      ],
      en: [
        `${opts.platform} must position under compatible structures, lift them and transport them.`,
        "Loads are not handled on a conventional pallet.",
        "The facility should not be modified for transport.",
      ],
    },
    applications: {
      es: "Recogida y transporte de carros o racks sin modificar la instalación.",
      en: "Pickup and transport of carts or racks without modifying the facility.",
    },
    specs: [
      spec("Plataforma", "Platform", opts.platform),
      spec("Número de parte estándar", "Standard part number", opts.partNumber),
    ],
    joints: [],
    htlIntegration: htlMirSupport(opts.name),
    imageSrc: mirImage(opts.imageFile),
    bars: [],
    badges: {
      es: ["Shelf Lift", opts.platform],
      en: ["Shelf Lift", opts.platform],
    },
  };
}

const MIR_CHARGE_48V: MirLandingVariant = {
  id: "mir-charge-48v",
  name: "MiR Charge 48V",
  partNumber: "130007",
  standardConfig: {
    es: "MiR Charge 48V · P/N 130007",
    en: "MiR Charge 48V · P/N 130007",
  },
  seoTitle: {
    es: "MiR Charge 48V México | Carga automática AMR",
    en: "MiR Charge 48V Mexico | Automatic AMR charging",
  },
  seoDescription: {
    es: "MiR Charge 48V estándar P/N 130007. Carga automática para MiR250, MiR600 y MiR1350, dimensionada por HTL.",
    en: "Standard MiR Charge 48V P/N 130007. Automatic charging for MiR250, MiR600 and MiR1350, sized by HTL.",
  },
  headline: {
    es: "MiR Charge 48V: carga automática para operación continua",
    en: "MiR Charge 48V: automatic charging for continuous operation",
  },
  subhead: {
    es: "MiR · carga automática 48V",
    en: "MiR · automatic 48V charging",
  },
  intro: {
    es: "MiR Charge 48V permite que MiR250, MiR600 y MiR1350 recarguen automáticamente según el nivel de batería o la programación de MiR Fleet.",
    en: "MiR Charge 48V lets MiR250, MiR600 and MiR1350 recharge automatically according to battery level or MiR Fleet scheduling.",
  },
  decisiveData: {
    es: "P/N 130007",
    en: "P/N 130007",
  },
  ctaLabel: {
    es: "Dimensionar estrategia de carga",
    en: "Size a charging strategy",
  },
  whenToSelect: {
    es: [
      "MiR250, MiR600 o MiR1350 deben recargar automáticamente.",
      "La recarga se programa por nivel de batería o por MiR Fleet.",
    ],
    en: [
      "MiR250, MiR600 or MiR1350 must recharge automatically.",
      "Charging is scheduled by battery level or by MiR Fleet.",
    ],
  },
  applications: {
    es: "Carga automática para operación continua de flotas MiR250, MiR600 y MiR1350.",
    en: "Automatic charging for continuous operation of MiR250, MiR600 and MiR1350 fleets.",
  },
  specs: [
    spec("Número de parte estándar", "Standard part number", "130007"),
  ],
  joints: [],
  availabilityNote: {
    es: "El fabricante indica una recarga completa aproximada de una hora, sujeta al robot y las condiciones de operación.",
    en: "The manufacturer indicates an approximate full recharge of one hour, subject to the robot and operating conditions.",
  },
  htlIntegration: htlMirSupport("MiR Charge 48V"),
  imageSrc: mirImage("mir charger 48v.png"),
  bars: [],
  badges: { es: ["Charge 48V"], en: ["Charge 48V"] },
};

const MIR_FLEET: MirLandingVariant = {
  id: "mir-fleet",
  name: "MiR Fleet",
  partNumber: "130018",
  standardConfig: {
    es: "MiR Fleet (download only) · P/N 130018",
    en: "MiR Fleet (download only) · P/N 130018",
  },
  seoTitle: {
    es: "MiR Fleet México | Coordinación de flotas AMR",
    en: "MiR Fleet Mexico | AMR fleet coordination",
  },
  seoDescription: {
    es: "MiR Fleet estándar P/N 130018 (download only). Coordinación centralizada de flotas AMR, configurada por HTL.",
    en: "Standard MiR Fleet P/N 130018 (download only). Centralized AMR fleet coordination, configured by HTL.",
  },
  headline: {
    es: "MiR Fleet: coordinación centralizada de flotas AMR",
    en: "MiR Fleet: centralized AMR fleet coordination",
  },
  subhead: {
    es: "MiR · software de flota",
    en: "MiR · fleet software",
  },
  intro: {
    es: "MiR Fleet administra robots, misiones, tráfico, prioridades y carga desde una plataforma central. HTL configura la arquitectura, mapas, colas de trabajo, integraciones y reglas de operación para convertir varios AMR en un sistema coordinado.",
    en: "MiR Fleet manages robots, missions, traffic, priorities and charging from a central platform. HTL configures architecture, maps, work queues, integrations and operating rules so several AMRs become a coordinated system.",
  },
  decisiveData: {
    es: "P/N 130018",
    en: "P/N 130018",
  },
  ctaLabel: {
    es: "Diseñar arquitectura MiR Fleet",
    en: "Design a MiR Fleet architecture",
  },
  whenToSelect: {
    es: [
      "Varios AMR deben operar como un sistema coordinado.",
      "Se requiere administrar robots, misiones, tráfico, prioridades y carga desde una plataforma central.",
    ],
    en: [
      "Several AMRs must operate as a coordinated system.",
      "Robots, missions, traffic, priorities and charging must be managed from a central platform.",
    ],
  },
  applications: {
    es: "PLC, MES, WMS, APIs, puertas automáticas, elevadores, estaciones, conveyors y sistemas de llamada.",
    en: "PLC, MES, WMS, APIs, automatic doors, elevators, stations, conveyors and call systems.",
  },
  specs: [
    spec("Número de parte estándar", "Standard part number", "130018"),
  ],
  joints: [],
  htlIntegration: {
    es: "HTL configura la arquitectura, mapas, colas de trabajo, integraciones y reglas de operación para convertir varios AMR en un sistema coordinado.",
    en: "HTL configures architecture, maps, work queues, integrations and operating rules so several AMRs become a coordinated system.",
  },
  imageSrc: mirImage("mir fleet software.png"),
  bars: [],
  badges: { es: ["MiR Fleet"], en: ["MiR Fleet"] },
};

export const MIR_LANDINGS: Record<MirLandingSlug, MirLandingVariant> = {
  "mir-250": MIR250,
  "mir-600": MIR600,
  "mir-1350": MIR1350,
  "mir-1200-palletjack": MIR1200_PALLET_JACK,
  "mir-250-shelf-carrier": MIR250_SHELF_CARRIER,
  "mir-250-hook": MIR250_HOOK,
  "mir-600-pallet-lift": MIR600_PALLET_LIFT,
  "mir-1350-pallet-lift": MIR1350_PALLET_LIFT,
  "mir-600-eu-pallet-lift": euPalletLift({
    id: "mir-600-eu-pallet-lift",
    name: "MiR600 EU Pallet Lift",
    partNumber: "110044",
    platform: "MiR600",
    imageFile: "mir600 eu pallet lift.png",
  }),
  "mir-1350-eu-pallet-lift": euPalletLift({
    id: "mir-1350-eu-pallet-lift",
    name: "MiR1350 EU Pallet Lift",
    partNumber: "110047",
    platform: "MiR1350",
    imageFile: "mir1350 eu pallet lift.png",
  }),
  "mir-600-shelf-lift": shelfLift({
    id: "mir-600-shelf-lift",
    name: "MiR600 Shelf Lift",
    partNumber: "110046",
    platform: "MiR600",
    imageFile: "mir600 shelft lift.png",
  }),
  "mir-1350-shelf-lift": shelfLift({
    id: "mir-1350-shelf-lift",
    name: "MiR1350 Shelf Lift",
    partNumber: "110049",
    platform: "MiR1350",
    imageFile: "mir1350 shelf lift.png",
  }),
  "mir-charge-48v": MIR_CHARGE_48V,
  "mir-fleet": MIR_FLEET,
};

export function isMirLandingSlug(slug: string): slug is MirLandingSlug {
  return (MIR_LANDING_SLUGS as readonly string[]).includes(slug);
}

export function getMirLanding(slug: string): MirLandingVariant | null {
  if (!isMirLandingSlug(slug)) return null;
  return MIR_LANDINGS[slug];
}

function productPath(slug: MirLandingSlug, locale: Locale): string {
  if ((MIR_AMR_SLUGS as readonly string[]).includes(slug)) {
    return mirAmrProductPath(slug as MirAmrPageSlug, locale);
  }
  return mirSolutionProductPath(
    slug as Parameters<typeof mirSolutionProductPath>[0],
    locale,
  );
}

export function mirLandingSearchKeywords(slug: string): string[] {
  const variant = getMirLanding(slug);
  if (!variant) return [];
  const keywords = [
    variant.name,
    variant.partNumber,
    `P/N ${variant.partNumber}`,
    `PN ${variant.partNumber}`,
    `número de parte ${variant.partNumber}`,
    `part number ${variant.partNumber}`,
    `comprar ${variant.name} México`,
    `buy ${variant.name} Mexico`,
    `${variant.name} ${variant.partNumber}`,
  ];
  for (const row of variant.joints) {
    keywords.push(
      `${row.position.es} ${variant.name} ${row.partNumber}`,
      `${row.position.es} ${row.partNumber}`,
      `batería ${variant.name} ${row.partNumber}`,
      `scanner ${variant.name} ${row.partNumber}`,
    );
  }
  return keywords;
}

export function mirLandingJsonLdGraph(
  slug: string,
  locale: Locale,
): Record<string, unknown>[] {
  const variant = getMirLanding(slug);
  if (!variant || !isMirLandingSlug(slug)) return [];
  const url = `${SITE_URL.replace(/\/$/, "")}${productPath(slug, locale)}`;
  return [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: variant.name,
      description: variant.seoDescription[locale],
      brand: { "@type": "Brand", name: "MiR" },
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
