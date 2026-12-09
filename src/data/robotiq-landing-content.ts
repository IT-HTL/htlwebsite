/**
 * Contenido maestro de landings Robotiq (§4).
 *
 * Fuente: HTL_Landing_Pages_Portafolio_Colaborativo.md §4
 * Familia §4.1 + productos §4.2–4.10. Copy validado; sin precios.
 */

import type { Locale } from "@/data/navigation";
import type { RobotBarMetric, ShowcaseRobot } from "@/data/robots";
import {
  eSeriesPageFields,
  htlCanIntegrate,
  spec,
  type CollaborativeLandingVariant,
  type UrSpecRow,
} from "@/data/ur-e-series-content";
import { SITE_URL } from "@/lib/constants";
import {
  ROBOTIQ_PRODUCT_IMAGES,
  ROBOTIQ_FAMILY_HERO_IMAGE,
} from "@/lib/robotiq-product-media";
import {
  PARTNER_ROBOTIQ_HREF,
  ROBOTIQ_PRODUCT_SLUGS,
  robotiqProductPath,
  type RobotiqProductSlug,
  isRobotiqProductSlug,
} from "@/lib/robotiq-product-routes";

export type RobotiqLandingVariant = CollaborativeLandingVariant & {
  partNumber: string;
  seoTitle: Record<Locale, string>;
  seoDescription: Record<Locale, string>;
  headline: Record<Locale, string>;
  subhead: Record<Locale, string>;
  intro: Record<Locale, string>;
  decisiveData: Record<Locale, string>;
  bars: RobotBarMetric[];
  badges: Record<Locale, string[]>;
  /** Filas extra (p. ej. 2F-140, PowerPick table, PE20/AX30). */
  secondarySpecs?: {
    title: Record<Locale, string>;
    rows: UrSpecRow[];
  }[];
  partNumberNote?: Record<Locale, string>;
};

export { ROBOTIQ_PRODUCT_SLUGS, isRobotiqProductSlug };

function payloadBar(value: number, max = 30): RobotBarMetric {
  return {
    id: "payload",
    label: { es: "Carga útil", en: "Payload" },
    value,
    max,
    unit: " kg",
    decimals: Number.isInteger(value) ? 0 : 1,
  };
}

export function robotiqQuoteHref(locale: Locale): string {
  return locale === "es"
    ? "/contacto?interest=cobots"
    : "/en/contact?interest=cobots";
}

export function robotiqLandingPageFields(variant: RobotiqLandingVariant) {
  return eSeriesPageFields(variant);
}

export function variantToRobotiqShowcaseRobot(
  variant: RobotiqLandingVariant,
  slug: string,
): ShowcaseRobot {
  return {
    slug,
    name: variant.name,
    tagline: variant.subhead,
    overview: variant.intro,
    imageSrc: variant.imageSrc,
    bars: variant.bars,
    badges: variant.badges,
  };
}

export function robotiqLandingCtaCopy(variant: RobotiqLandingVariant) {
  return {
    title: variant.ctaLabel,
    description: {
      es: "HTL selecciona la herramienta, valida la pieza o proceso e integra el cobot, programación, seguridad y respaldo local. Sin precios de lista: cada cotización valida aplicación y disponibilidad.",
      en: "HTL selects the tool, validates the part or process and integrates the cobot, programming, safety and local support. No list prices: each quote validates application and availability.",
    },
    href: {
      es: robotiqQuoteHref("es"),
      en: robotiqQuoteHref("en"),
    },
  };
}

function baseVariant(
  opts: {
    id: RobotiqProductSlug;
    name: string;
    partNumber: string;
    seoTitle: Record<Locale, string>;
    seoDescription: Record<Locale, string>;
    headline: Record<Locale, string>;
    subhead: Record<Locale, string>;
    intro: Record<Locale, string>;
    decisiveData: Record<Locale, string>;
    ctaLabel: Record<Locale, string>;
    whenToSelect: Record<Locale, string[]>;
    applications: Record<Locale, string>;
    specs: UrSpecRow[];
    bars: RobotBarMetric[];
    badges: Record<Locale, string[]>;
    standardConfig?: Record<Locale, string>;
    secondarySpecs?: RobotiqLandingVariant["secondarySpecs"];
    partNumberNote?: Record<Locale, string>;
    selectionCriteria?: Record<Locale, string>;
  },
): RobotiqLandingVariant {
  return {
    id: opts.id,
    name: opts.name,
    partNumber: opts.partNumber,
    standardConfig: opts.standardConfig ?? {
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
    specs: opts.specs,
    joints: [],
    htlIntegration: htlCanIntegrate(opts.name),
    imageSrc: ROBOTIQ_PRODUCT_IMAGES[opts.id],
    bars: opts.bars,
    badges: opts.badges,
    secondarySpecs: opts.secondarySpecs,
    partNumberNote: opts.partNumberNote,
    selectionCriteria: opts.selectionCriteria,
  };
}

const HAND_E: RobotiqLandingVariant = baseVariant({
  id: "robotiq-hand-e",
  name: "Hand-E",
  partNumber: "HND-ES-UR-KIT",
  standardConfig: {
    es: "Hand-E Gripper Kit for UR e-Series · P/N HND-ES-UR-KIT",
    en: "Hand-E Gripper Kit for UR e-Series · P/N HND-ES-UR-KIT",
  },
  seoTitle: {
    es: "Robotiq Hand-E | Gripper compacto para UR | HTL México",
    en: "Robotiq Hand-E | Compact gripper for UR | HTL Mexico",
  },
  seoDescription: {
    es: "Hand-E: gripper eléctrico paralelo para manipulación precisa. P/N HND-ES-UR-KIT. Integración plug-and-play con Universal Robots y soporte HTL en México.",
    en: "Hand-E: electric parallel gripper for precise handling. P/N HND-ES-UR-KIT. Plug-and-play with Universal Robots and HTL support in Mexico.",
  },
  headline: {
    es: "Robotiq Hand-E: gripper compacto para aplicaciones precisas",
    en: "Robotiq Hand-E: compact gripper for precise applications",
  },
  subhead: {
    es: "7 kg · IP67 · 50 o 100 mm de carrera",
    en: "7 kg · IP67 · 50 or 100 mm stroke",
  },
  intro: {
    es: "Hand-E es un gripper eléctrico paralelo diseñado para manipulación precisa en ambientes industriales. Su integración plug-and-play con Universal Robots reduce cableado y programación.",
    en: "Hand-E is an electric parallel gripper designed for precise handling in industrial environments. Plug-and-play integration with Universal Robots reduces cabling and programming.",
  },
  decisiveData: {
    es: "7 kg de capacidad máxima · clasificación IP67 · 50 mm o 100 mm de carrera",
    en: "7 kg max payload · IP67 rating · 50 mm or 100 mm stroke",
  },
  ctaLabel: {
    es: "Validar pieza para Hand-E",
    en: "Validate part for Hand-E",
  },
  whenToSelect: {
    es: [
      "Se requiere manipulación precisa en ambiente industrial.",
      "La aplicación necesita integración plug-and-play con Universal Robots.",
      "Importan IP67, carrera de 50 o 100 mm y control de posición, velocidad y fuerza.",
    ],
    en: [
      "Precise industrial handling is required.",
      "The application needs plug-and-play integration with Universal Robots.",
      "IP67, 50 or 100 mm stroke and control of position, speed and force matter.",
    ],
  },
  applications: {
    es: "machine tending, ensamble, manipulación de piezas y pruebas.",
    en: "machine tending, assembly, part handling and testing.",
  },
  bars: [payloadBar(7)],
  badges: {
    es: ["P/N HND-ES-UR-KIT", "IP67", "UR e-Series"],
    en: ["P/N HND-ES-UR-KIT", "IP67", "UR e-Series"],
  },
  specs: [
    spec("Carga útil", "Payload", "7 kg (15 lbs)"),
    spec(
      "Ictus",
      "Stroke",
      "50 mm (2 pulgadas) o 100 mm (3.94 pulgadas)",
      "50 mm (2 in) or 100 mm (3.94 in)",
    ),
    spec(
      "Peso de las herramientas",
      "Tool weight",
      "1 kg (2 lb) o 1.1 kg (2.4 lbs)",
      "1 kg (2 lb) or 1.1 kg (2.4 lbs)",
    ),
    spec(
      "Fuente de energía",
      "Power source",
      "Electricidad, conectada a la muñeca del robot (24 V, 2 A)",
      "Electricity, connected to the robot wrist (24 V, 2 A)",
    ),
    spec(
      "Parámetros de control",
      "Control parameters",
      "Detección de objetos, posición, velocidad y fuerza",
      "Object detection, position, speed and force",
    ),
    spec("Garantía", "Warranty", "5 000 000 ciclos", "5,000,000 cycles"),
    spec(
      "Fuerza de agarre",
      "Grip force",
      "20 a 185 N (4,5 a 41 lbf)",
      "20 to 185 N (4.5 to 41 lbf)",
    ),
    spec(
      "Velocidad de cierre",
      "Closing speed",
      "150 mm/s (5,9 pulgadas/s)",
      "150 mm/s (5.9 in/s)",
    ),
    spec(
      "Repetibilidad",
      "Repeatability",
      "0,025 mm (0,001 pulgadas)",
      "0.025 mm (0.001 in)",
    ),
    spec(
      "Grado de protección (IP)",
      "Ingress protection (IP)",
      "IP67",
    ),
    spec(
      "Temperatura de funcionamiento",
      "Operating temperature",
      "de -10 a 50°C (de 14 a 122°F)",
      "-10 to 50°C (14 to 122°F)",
    ),
  ],
  selectionCriteria: {
    es: "Compatibilidad con Universal Robots.",
    en: "Compatible with Universal Robots.",
  },
});

const TWO_F_85: RobotiqLandingVariant = baseVariant({
  id: "robotiq-2f-85",
  name: "2F-85",
  partNumber: "AGC-ES-UR-KIT-85",
  standardConfig: {
    es: "2F-85 Gripper Kit for UR e-Series · P/N AGC-ES-UR-KIT-85",
    en: "2F-85 Gripper Kit for UR e-Series · P/N AGC-ES-UR-KIT-85",
  },
  seoTitle: {
    es: "Robotiq 2F-85 | Gripper adaptativo | HTL México",
    en: "Robotiq 2F-85 | Adaptive gripper | HTL Mexico",
  },
  seoDescription: {
    es: "2F-85: gripper adaptativo para piezas de distintas formas. P/N AGC-ES-UR-KIT-85. Control de posición, velocidad y fuerza con soporte HTL.",
    en: "2F-85: adaptive gripper for parts of different shapes. P/N AGC-ES-UR-KIT-85. Position, speed and force control with HTL support.",
  },
  headline: {
    es: "Robotiq 2F-85: gripper adaptativo para una amplia variedad de piezas",
    en: "Robotiq 2F-85: adaptive gripper for a wide variety of parts",
  },
  subhead: {
    es: "5 kg · 20 a 235 N · 85 a 140 mm de stroke",
    en: "5 kg · 20 to 235 N · 85 to 140 mm stroke",
  },
  intro: {
    es: "El 2F-85 adapta automáticamente sus dedos a piezas de diferentes formas y permite controlar posición, velocidad y fuerza desde el programa del cobot.",
    en: "The 2F-85 automatically adapts its fingers to parts of different shapes and lets you control position, speed and force from the cobot program.",
  },
  decisiveData: {
    es: "capacidad máxima de 5 kg · 20 a 235 N de fuerza de agarre · 85 a 140 mm de stroke",
    en: "5 kg max payload · 20 to 235 N grip force · 85 to 140 mm stroke",
  },
  ctaLabel: {
    es: "Validar agarre 2F-85",
    en: "Validate 2F-85 grip",
  },
  whenToSelect: {
    es: [
      "Programación sencilla con gran adaptabilidad de dedos.",
      "Se necesita integración rápida y funcionamiento viable en piezas variadas.",
      "Pick & place, machine tending, ensamble, empaque o manipulación flexible.",
    ],
    en: [
      "Simple programming with high finger adaptability.",
      "Fast integration and viable operation on varied parts.",
      "Pick & place, machine tending, assembly, packaging or flexible handling.",
    ],
  },
  applications: {
    es: "pick & place, machine tending, ensamble, empaque y manipulación flexible.",
    en: "pick & place, machine tending, assembly, packaging and flexible handling.",
  },
  bars: [payloadBar(5)],
  badges: {
    es: ["P/N AGC-ES-UR-KIT-85", "Adaptativo", "UR e-Series"],
    en: ["P/N AGC-ES-UR-KIT-85", "Adaptive", "UR e-Series"],
  },
  specs: [
    spec("Payload", "Payload", "5 kg (11 lb)"),
    spec("Peso de las herramientas", "Tool weight", "1 kg (2 lb)"),
    spec(
      "Fuente de energía",
      "Power source",
      "Electricidad, conectada a la muñeca del robot (24 V, 2 A)",
      "Electricity, connected to the robot wrist (24 V, 2 A)",
    ),
    spec(
      "Parámetros de control",
      "Control parameters",
      "detección de objetos, posición, velocidad y fuerza",
      "object detection, position, speed and force",
    ),
    spec("Garantía", "Warranty", "2 000 000 ciclos", "2,000,000 cycles"),
    spec("Ictus", "Stroke", "85 mm (3,3 pulgadas)", "85 mm (3.3 in)"),
    spec(
      "Fuerza de agarre",
      "Grip force",
      "20 a 235 N (0,8 a 5,9 pulgadas/s)",
      "20 to 235 N (0.8 to 5.9 in/s)",
    ),
    spec("Repetibilidad", "Repeatability", "0.05 mm (0.002 in)"),
    spec("Grado de protección (IP)", "Ingress protection (IP)", "IP40"),
    spec(
      "Temperatura de funcionamiento",
      "Operating temperature",
      "de -10 a 50°C (de 14 a 122 °F)",
      "-10 to 50°C (14 to 122 °F)",
    ),
  ],
  secondarySpecs: [
    {
      title: {
        es: "Especificaciones 2F-140: Carrera de 140 mm, capacidad de carga 2,5 kg",
        en: "2F-140 specifications: 140 mm stroke, 2.5 kg payload",
      },
      rows: [
        spec("Carga útil", "Payload", "2,5 kg (5,5 lbs)", "2.5 kg (5.5 lbs)"),
        spec("Peso de las herramientas", "Tool weight", "1 kg (2 lb)"),
        spec(
          "Fuente de energía",
          "Power source",
          "Electricidad, conectada a la muñeca del robot (24 V, 2 A)",
          "Electricity, connected to the robot wrist (24 V, 2 A)",
        ),
        spec(
          "Parámetros de control",
          "Control parameters",
          "Detección de objetos, posición, velocidad y fuerza",
          "Object detection, position, speed and force",
        ),
        spec("Garantía", "Warranty", "2 000 000 ciclos", "2,000,000 cycles"),
        spec("Ictus", "Stroke", "Ictus", "Stroke"),
        spec(
          "Fuerza de agarre",
          "Grip force",
          "10 a 125 N (2 a 25 lbf)",
          "10 to 125 N (2 to 25 lbf)",
        ),
        spec(
          "0 a 125 N (2 a 25 lbf)",
          "0 to 125 N (2 to 25 lbf)",
          "20 a 250 mm/s (1,2 a 9,8 pulgadas/s)",
          "20 to 250 mm/s (1.2 to 9.8 in/s)",
        ),
        spec("Repetibilidad", "Repeatability", "0.08 mm (0.003 in)"),
        spec("Grado de protección (IP)", "Ingress protection (IP)", "IP40"),
      ],
    },
  ],
});

const EPICK: RobotiqLandingVariant = baseVariant({
  id: "robotiq-epick",
  name: "EPick",
  partNumber: "VAC-ES-UR-EPICK-KIT1",
  standardConfig: {
    es: "EPick Kit for UR e-Series, 1 cup · P/N VAC-ES-UR-EPICK-KIT1",
    en: "EPick Kit for UR e-Series, 1 cup · P/N VAC-ES-UR-EPICK-KIT1",
  },
  seoTitle: {
    es: "Robotiq EPick | Vacío eléctrico sin neumática | HTL México",
    en: "Robotiq EPick | Electric vacuum without pneumatics | HTL Mexico",
  },
  seoDescription: {
    es: "EPick genera vacío eléctricamente en la herramienta. P/N VAC-ES-UR-EPICK-KIT1. Ideal sin aire comprimido. Soporte HTL en México.",
    en: "EPick generates vacuum electrically at the tool. P/N VAC-ES-UR-EPICK-KIT1. Ideal without compressed air. HTL support in Mexico.",
  },
  headline: {
    es: "Robotiq EPick: vacío eléctrico sin suministro neumático externo",
    en: "Robotiq EPick: electric vacuum without external pneumatic supply",
  },
  subhead: {
    es: "4,5 kg/ventosa · máx. 16 kg · 12 L/min",
    en: "4.5 kg/cup · max 16 kg · 12 L/min",
  },
  intro: {
    es: "EPick genera vacío eléctricamente en la herramienta, simplificando estaciones donde no existe aire comprimido o donde se busca una instalación compacta.",
    en: "EPick generates vacuum electrically at the tool, simplifying stations without compressed air or where a compact install is preferred.",
  },
  decisiveData: {
    es: "4,5 KG/VENTOSA: 16 kg de carga máxima · 12L/MIN de carga máxima · 0,71 kg de peso de la herramienta.",
    en: "4.5 KG/CUP: 16 kg max payload · 12 L/MIN · 0.71 kg tool weight.",
  },
  ctaLabel: {
    es: "Validar superficie para EPick",
    en: "Validate surface for EPick",
  },
  whenToSelect: {
    es: [
      "No hay aire comprimido o se busca instalación compacta.",
      "Adaptabilidad, potencia, compatibilidad y facilidad de uso importan.",
      "Cajas pequeñas, láminas, piezas planas y empaque.",
    ],
    en: [
      "No compressed air is available or a compact install is preferred.",
      "Adaptability, power, compatibility and ease of use matter.",
      "Small boxes, sheets, flat parts and packaging.",
    ],
  },
  applications: {
    es: "cajas pequeñas, láminas, piezas planas y empaque.",
    en: "small boxes, sheets, flat parts and packaging.",
  },
  bars: [payloadBar(16)],
  badges: {
    es: ["P/N VAC-ES-UR-EPICK-KIT1", "Vacío eléctrico", "UR e-Series"],
    en: ["P/N VAC-ES-UR-EPICK-KIT1", "Electric vacuum", "UR e-Series"],
  },
  selectionCriteria: {
    es: "EPick ofrece a los fabricantes un control total de las pinzas para manipulación perfecta de las aplicaciones. Adaptabilidad · Potencia · Compatibilidad · Facilidad de uso.",
    en: "EPick gives manufacturers full gripper control for precise application handling. Adaptability · Power · Compatibility · Ease of use.",
  },
  specs: [
    spec(
      "Carga útil",
      "Payload",
      "4.5 kg (9,9 lbs)/ventosa — Max 16 kg (35 lbs)",
      "4.5 kg (9.9 lbs)/cup — Max 16 kg (35 lbs)",
    ),
    spec("Peso de las herramientas", "Tool weight", "0,71 kg (1,6 lb)", "0.71 kg (1.6 lb)"),
    spec(
      "Fuente de energía",
      "Power source",
      "Electricidad, conectado a la muñeca (24 V, 2 A)",
      "Electricity, connected to the wrist (24 V, 2 A)",
    ),
    spec(
      "Parámetros de control",
      "Control parameters",
      "Detección de objetos, nivel de vacío, agarre y liberación",
      "Object detection, vacuum level, grip and release",
    ),
    spec("Vida útil", "Service life", "2 000 000 ciclos", "2,000,000 cycles"),
    spec("Configuraciones de pinzas", "Gripper configurations", "6"),
    spec("Nivel máximo de vacío", "Max vacuum level", "80%"),
    spec(
      "Caudal máximo de vacío",
      "Max vacuum flow",
      "12 l/min (0,2 GPM)",
      "12 l/min (0.2 GPM)",
    ),
    spec(
      "Temperatura de funcionamiento",
      "Operating temperature",
      "5 a 40°C (41 a 104°F)",
      "5 to 40°C (41 to 104°F)",
    ),
  ],
});

const POWERPICK: RobotiqLandingVariant = baseVariant({
  id: "robotiq-powerpick",
  name: "PowerPick",
  partNumber: "VAC-POWERPICK-MULTI-KIT",
  standardConfig: {
    es: "PowerPick Multi / 10 / 20 / 30 · kits de vacío configurable",
    en: "PowerPick Multi / 10 / 20 / 30 · configurable vacuum kits",
  },
  seoTitle: {
    es: "Robotiq PowerPick | Vacío configurable | HTL México",
    en: "Robotiq PowerPick | Configurable vacuum | HTL Mexico",
  },
  seoDescription: {
    es: "PowerPick Multi, 10, 20 y 30 para manipulación y paletizado. P/N VAC-POWERPICK-*. Selección con prueba de agarre y factor de seguridad. HTL México.",
    en: "PowerPick Multi, 10, 20 and 30 for handling and palletizing. P/N VAC-POWERPICK-*. Selection via grip test and safety factor. HTL Mexico.",
  },
  headline: {
    es: "PowerPick: vacío configurable para manipulación y paletizado",
    en: "PowerPick: configurable vacuum for handling and palletizing",
  },
  subhead: {
    es: "Hasta 30 kg · Multi-cups · Multi-Zone",
    en: "Up to 30 kg · Multi-cups · Multi-Zone",
  },
  intro: {
    es: "Las configuraciones PowerPick 10, 20 y 30 amplían la capacidad de vacío mediante arreglos adaptables a la geometría, peso y porosidad del producto. La selección debe basarse en pruebas de agarre y factor de seguridad.",
    en: "PowerPick 10, 20 and 30 configurations expand vacuum capacity with layouts adaptable to product geometry, weight and porosity. Selection must be based on grip tests and safety factor.",
  },
  decisiveData: {
    es: "Hasta 30 kg (66 lb) de carga útil · Multi-cups · Multi-Zone · Gripcheck, blowoff y dual Channel",
    en: "Up to 30 kg (66 lb) payload · Multi-cups · Multi-Zone · Gripcheck, blowoff and dual Channel",
  },
  ctaLabel: {
    es: "Solicitar prueba de agarre",
    en: "Request a grip test",
  },
  whenToSelect: {
    es: [
      "Productividad, adaptabilidad y facilidad de uso en vacío industrial.",
      "Se requieren Multi-cups, Multi-Zone, venturi de una sola etapa o Force Control.",
      "Cajas, sacos, envases, paneles y productos de fin de línea.",
    ],
    en: [
      "Productivity, adaptability and ease of use for industrial vacuum.",
      "Multi-cups, Multi-Zone, single-stage venturi or Force Control are required.",
      "Boxes, bags, containers, panels and end-of-line products.",
    ],
  },
  applications: {
    es: "cajas, sacos, envases, paneles y productos de fin de línea.",
    en: "boxes, bags, containers, panels and end-of-line products.",
  },
  bars: [payloadBar(27.2)],
  badges: {
    es: ["Multi / 10 / 20 / 30", "Hasta 30 kg", "Vacío"],
    en: ["Multi / 10 / 20 / 30", "Up to 30 kg", "Vacuum"],
  },
  partNumberNote: {
    es: "PowerPick Multi Vacuum Gripper Kit · P/N VAC-POWERPICK-MULTI-KIT · PowerPick 10 · P/N VAC-POWERPICK-KIT · PowerPick 20 · P/N VAC-POWERPICK20-KIT · PowerPick 30 · P/N VAC-POWERPICK30-KIT",
    en: "PowerPick Multi Vacuum Gripper Kit · P/N VAC-POWERPICK-MULTI-KIT · PowerPick 10 · P/N VAC-POWERPICK-KIT · PowerPick 20 · P/N VAC-POWERPICK20-KIT · PowerPick 30 · P/N VAC-POWERPICK30-KIT",
  },
  specs: [
    spec(
      "PowerPick 10 — Capacidad de carga",
      "PowerPick 10 — Payload",
      "11.5 kg (25 lb)",
    ),
    spec(
      "PowerPick 20 — Capacidad de carga",
      "PowerPick 20 — Payload",
      "18.2 kg (40 lb)",
    ),
    spec(
      "PowerPick 30 — Capacidad de carga",
      "PowerPick 30 — Payload",
      "27.2 kg (60 lb)",
    ),
    spec(
      "Peso de la herramienta (10 / 20 / 30)",
      "Tool weight (10 / 20 / 30)",
      "1 kg (2.2 lb) / 1.8 kg (4 lb) / 1.9 kg (4.2 lb)",
    ),
    spec(
      "Fuente de energía",
      "Power source",
      "Aire comprimido y electricidad",
      "Compressed air and electricity",
    ),
    spec(
      "Parámetros de control",
      "Control parameters",
      "Detección de objetos, nivel de vacío, agarre y liberación",
      "Object detection, vacuum level, grip and release",
    ),
    spec("Vida útil", "Service life", "2 000 000 ciclos", "2,000,000 cycles"),
    spec(
      "Configuraciones del gripper (10 / 20 / 30)",
      "Gripper configurations (10 / 20 / 30)",
      "42 / 24 / 24",
    ),
    spec("Nivel máximo de vacío", "Max vacuum level", "92%"),
    spec(
      "Flujo máximo de vacío (10 / 20 / 30)",
      "Max vacuum flow (10 / 20 / 30)",
      "180 l/min (47.5 GPM) / 376 l/min (99.3 GPM) / 376 l/min (99.3 GPM)",
    ),
    spec(
      "Consumo de aire (10 / 20 / 30)",
      "Air consumption (10 / 20 / 30)",
      "157 a 305 l/m (5.5 a 10.8 CFM) / 282 a 564 l/m (10 a 9.9 GPM) / 282 a 564 l/m (10 a 9.9 GPM)",
      "157 to 305 l/m (5.5 to 10.8 CFM) / 282 to 564 l/m (10 to 9.9 GPM) / 282 to 564 l/m (10 to 9.9 GPM)",
    ),
    spec(
      "Calidad del aire según ISO-8573-1",
      "Air quality per ISO-8573-1",
      "Class 7-4-4",
    ),
    spec(
      "Temperatura de funcionamiento",
      "Operating temperature",
      "0 a 50°C (32 a 122°F)",
      "0 to 50°C (32 to 122°F)",
    ),
  ],
});

const FT300S: RobotiqLandingVariant = baseVariant({
  id: "robotiq-ft-300-s",
  name: "FT 300-S",
  partNumber: "FTS-300-S-UR-KIT",
  standardConfig: {
    es: "FT 300-S Kit for UR · P/N FTS-300-S-UR-KIT",
    en: "FT 300-S Kit for UR · P/N FTS-300-S-UR-KIT",
  },
  seoTitle: {
    es: "Robotiq FT 300-S | Sensor de fuerza y torque | HTL México",
    en: "Robotiq FT 300-S | Force and torque sensor | HTL Mexico",
  },
  seoDescription: {
    es: "FT 300-S: medición multidireccional de fuerza y torque. P/N FTS-300-S-UR-KIT. IP65, ±300 N. Integración y soporte HTL en México.",
    en: "FT 300-S: multidirectional force and torque sensing. P/N FTS-300-S-UR-KIT. IP65, ±300 N. HTL integration and support in Mexico.",
  },
  headline: {
    es: "FT 300-S: sensor de fuerza y torque para procesos sensibles",
    en: "FT 300-S: force and torque sensor for sensitive processes",
  },
  subhead: {
    es: "IP65 · ±300 N · 500% sobrecarga",
    en: "IP65 · ±300 N · 500% overload",
  },
  intro: {
    es: "FT 300-S añade medición multidireccional de fuerza y torque al robot, permitiendo ejecutar ensamble, inserción, acabado e inspección por contacto con retroalimentación del proceso.",
    en: "FT 300-S adds multidirectional force and torque sensing to the robot, enabling assembly, insertion, finishing and contact inspection with process feedback.",
  },
  decisiveData: {
    es: "clasificación IP65 · ±300 N · 500% de capacidad de sobrecarga",
    en: "IP65 rating · ±300 N · 500% overload capacity",
  },
  ctaLabel: {
    es: "Evaluar proceso con fuerza",
    en: "Evaluate a force process",
  },
  whenToSelect: {
    es: [
      "Instalación rápida con casos de uso flexibles y alto rendimiento.",
      "Se necesita ensamble, inserción, acabado o inspección por contacto.",
      "Importan IP65, ±300 N y sobrecarga del 500%.",
    ],
    en: [
      "Fast install with flexible use cases and high performance.",
      "Assembly, insertion, finishing or contact inspection is needed.",
      "IP65, ±300 N and 500% overload matter.",
    ],
  },
  applications: {
    es: "ensamble, inserción, acabado e inspección por contacto.",
    en: "assembly, insertion, finishing and contact inspection.",
  },
  bars: [payloadBar(0.44, 5)],
  badges: {
    es: ["P/N FTS-300-S-UR-KIT", "IP65", "±300 N"],
    en: ["P/N FTS-300-S-UR-KIT", "IP65", "±300 N"],
  },
  specs: [
    spec("Peso de las herramientas", "Tool weight", "0,44 kg (1 lb)", "0.44 kg (1 lb)"),
    spec(
      "Rango de medición",
      "Measurement range",
      "300 N (FX, FY, FZ) / ± 30 Nm (MX, MY, MZ)",
    ),
    spec("Capacidad de sobrecarga", "Overload capacity", "500%"),
    spec(
      "Sensibilidad al ruido externo",
      "External noise sensitivity",
      "Inmune",
      "Immune",
    ),
    spec("Velocidad de salida de datos", "Data output rate", "100 Hz"),
    spec("Grado de protección (IP)", "Ingress protection (IP)", "IP65"),
    spec(
      "Temperatura de funcionamiento",
      "Operating temperature",
      "15 a 35°C 59 a 95°F)",
      "15 to 35°C 59 to 95°F)",
    ),
  ],
});

const PALLETIZING: RobotiqLandingVariant = baseVariant({
  id: "robotiq-palletizing",
  name: "Palletizing Solutions",
  partNumber: "SOL-PAL-UR-VAC-PE20",
  standardConfig: {
    es: "PE20 with PowerPick 30 · P/N SOL-PAL-UR-VAC-PE20",
    en: "PE20 with PowerPick 30 · P/N SOL-PAL-UR-VAC-PE20",
  },
  seoTitle: {
    es: "Robotiq Palletizing | PE20 y AX30 | HTL México",
    en: "Robotiq Palletizing | PE20 and AX30 | HTL Mexico",
  },
  seoDescription: {
    es: "Plataformas Robotiq PE20 y AX30 para paletizado colaborativo. P/N SOL-PAL-UR-VAC-PE20. Selección HTL por peso, altura, cadencia y layout.",
    en: "Robotiq PE20 and AX30 platforms for collaborative palletizing. P/N SOL-PAL-UR-VAC-PE20. HTL selection by weight, height, cadence and layout.",
  },
  headline: {
    es: "Robotiq Palletizing Solutions: desde alta cadencia hasta cargas de 30 kg",
    en: "Robotiq Palletizing Solutions: from high cadence to 30 kg loads",
  },
  subhead: {
    es: "PE20 · AX30 · hasta 2,750 mm",
    en: "PE20 · AX30 · up to 2,750 mm",
  },
  intro: {
    es: "Las plataformas Robotiq combinan hardware y software de aplicación para reducir el tiempo de programación de patrones y cambios de producto. HTL selecciona la arquitectura según peso, altura, cadencia y layout, y completa la celda con robot, herramienta, seguridad, conveyors, puesta en marcha y respaldo local.",
    en: "Robotiq platforms combine application hardware and software to cut pattern programming and product-change time. HTL selects the architecture by weight, height, cadence and layout, and completes the cell with robot, tooling, safety, conveyors, startup and local support.",
  },
  decisiveData: {
    es: "PE20 hasta 2,150 mm y 13 ciclos/min · AX30 hasta 2,750 mm y 10 ciclos/min",
    en: "PE20 up to 2,150 mm and 13 cycles/min · AX30 up to 2,750 mm and 10 cycles/min",
  },
  ctaLabel: {
    es: "Evaluar patrón de paletizado",
    en: "Evaluate a palletizing pattern",
  },
  whenToSelect: {
    es: [
      "Se busca reducir tiempo de programación de patrones y cambios de producto.",
      "La capacidad final se valida con masa total de producto y EOAT, centro de gravedad, trayectoria, patrón, altura y condiciones de la línea.",
      "“30 kg más herramental” no significa exceder la capacidad total validada de la configuración AX30 + UR30.",
    ],
    en: [
      "Pattern programming and product-change time must be reduced.",
      "Final capacity is validated with total product and EOAT mass, center of gravity, trajectory, pattern, height and line conditions.",
      "“30 kg plus tooling” does not mean exceeding the validated total capacity of the AX30 + UR30 configuration.",
    ],
  },
  applications: {
    es: "paletizado de cajas y cargas medias a altas, fin de línea y cambios de patrón.",
    en: "palletizing of boxes and medium to high loads, end of line and pattern changes.",
  },
  bars: [payloadBar(30)],
  badges: {
    es: ["PE20", "AX30", "P/N SOL-PAL-UR-VAC-PE20"],
    en: ["PE20", "AX30", "P/N SOL-PAL-UR-VAC-PE20"],
  },
  partNumberNote: {
    es: "AX30: P/N por confirmar antes de publicar.",
    en: "AX30: P/N to confirm before publishing.",
  },
  specs: [
    spec(
      "PE20 — Configuración recomendada",
      "PE20 — Recommended configuration",
      "Robotiq PE20 + Universal Robots, según validación",
      "Robotiq PE20 + Universal Robots, per validation",
    ),
    spec(
      "PE20 — Capacidad comunicable",
      "PE20 — Communicable capacity",
      "Para cajas y cargas medias; definir carga final con EOAT",
      "For boxes and medium loads; define final load with EOAT",
    ),
    spec("PE20 — Altura", "PE20 — Height", "Hasta 2,150 mm", "Up to 2,150 mm"),
    spec(
      "PE20 — Cadencia de referencia",
      "PE20 — Reference cadence",
      "Hasta 13 ciclos/min",
      "Up to 13 cycles/min",
    ),
    spec(
      "AX30 — Configuración recomendada",
      "AX30 — Recommended configuration",
      "Robotiq AX30 + UR30",
    ),
    spec(
      "AX30 — Capacidad comunicable",
      "AX30 — Communicable capacity",
      "Hasta 30 kg de producto más herramental, dentro de una capacidad total validada de hasta 32 kg",
      "Up to 30 kg of product plus tooling, within a validated total capacity of up to 32 kg",
    ),
    spec("AX30 — Altura", "AX30 — Height", "Hasta 2,750 mm", "Up to 2,750 mm"),
    spec(
      "AX30 — Cadencia de referencia",
      "AX30 — Reference cadence",
      "Hasta 10 ciclos/min",
      "Up to 10 cycles/min",
    ),
  ],
});

const MACHINE_TENDING: RobotiqLandingVariant = baseVariant({
  id: "robotiq-machine-tending",
  name: "Machine Tending Solution",
  partNumber: "SOL-MT-ES-DUAL-HND",
  standardConfig: {
    es: "Machine Tending Solution - Dual Hand-E · P/N SOL-MT-ES-DUAL-HND",
    en: "Machine Tending Solution - Dual Hand-E · P/N SOL-MT-ES-DUAL-HND",
  },
  seoTitle: {
    es: "Robotiq Machine Tending | Dual Hand-E | HTL México",
    en: "Robotiq Machine Tending | Dual Hand-E | HTL Mexico",
  },
  seoDescription: {
    es: "Machine Tending Solution Dual Hand-E para CNC y equipos. P/N SOL-MT-ES-DUAL-HND. Despliegue rápido y reconfiguración con HTL.",
    en: "Machine Tending Solution Dual Hand-E for CNC and equipment. P/N SOL-MT-ES-DUAL-HND. Fast deploy and reconfiguration with HTL.",
  },
  headline: {
    es: "Robotiq Machine Tending Solution: atención flexible de máquinas",
    en: "Robotiq Machine Tending Solution: flexible machine attention",
  },
  subhead: {
    es: "Dual Hand-E · IP67 · CNC",
    en: "Dual Hand-E · IP67 · CNC",
  },
  intro: {
    es: "Solución orientada a cargar y descargar CNC u otros equipos, con elementos de integración que aceleran el despliegue y facilitan la reconfiguración.",
    en: "Solution aimed at loading and unloading CNC or other equipment, with integration elements that speed deployment and ease reconfiguration.",
  },
  decisiveData: {
    es: "Hand-E IP67 · Dual Hand-E · pieza hasta 127 mm",
    en: "Hand-E IP67 · Dual Hand-E · part up to 127 mm",
  },
  ctaLabel: {
    es: "Evaluar máquina y pieza",
    en: "Evaluate machine and part",
  },
  whenToSelect: {
    es: [
      "Carga y descarga de CNC u otros equipos.",
      "Se busca acelerar despliegue y reconfiguración.",
      "Validar peso de pieza con Single o Dual Hand-E según brazo UR.",
    ],
    en: [
      "CNC or other equipment load/unload.",
      "Faster deployment and reconfiguration are needed.",
      "Validate part weight with Single or Dual Hand-E per UR arm.",
    ],
  },
  applications: {
    es: "carga y descarga de CNC y equipos de máquina herramienta.",
    en: "CNC and machine-tool load and unload.",
  },
  bars: [payloadBar(5)],
  badges: {
    es: ["P/N SOL-MT-ES-DUAL-HND", "Dual Hand-E", "IP67"],
    en: ["P/N SOL-MT-ES-DUAL-HND", "Dual Hand-E", "IP67"],
  },
  specs: [
    spec(
      "Tipo de conexión de suministro de aire",
      "Air supply connection type",
      "BSPP 3/8 in hembra (Adaptador NPT 3/8",
      "BSPP 3/8 in female (NPT 3/8 adapter",
    ),
    spec(
      "Caudal de aire mínimo necesario",
      "Minimum required air flow",
      "400 l/m (14.1 cfm) en 6 bar",
      "400 l/m (14.1 cfm) at 6 bar",
    ),
    spec(
      "Medio necesario (aire comprimido)",
      "Required medium (compressed air)",
      "ISO 8573-1 Clase 7.4.4.1",
      "ISO 8573-1 Class 7.4.4.1",
    ),
    spec("Tensión nominal de alimentación", "Nominal supply voltage", "24V"),
    spec("Tipo de fuente", "Source type", "Corriente directa", "Direct current"),
    spec("Fuerza de agarre", "Grip force", "20 a 180 N", "20 to 180 N"),
    spec("Hand-E Grado IP", "Hand-E IP rating", "IP67"),
    spec(
      "Peso de la pieza (Max) w/ Single Hand-E EoAT",
      "Part weight (Max) w/ Single Hand-E EoAT",
      "UR5e 3.9 kg (8.6 lb) / UR10e & UR20 5kg (11 lb)",
    ),
    spec(
      "Peso de la pieza (Max) w/ Dual Hand-E EoAT",
      "Part weight (Max) w/ Dual Hand-E EoAT",
      "UR5e 1.3 kg (2.8 lb) / UR10e & UR20 2X 5 kg (11 lb)",
    ),
    spec(
      "Hand-E tamaño max. de la pieza",
      "Hand-E max part size",
      "Hasta 127 mm (5 in.)",
      "Up to 127 mm (5 in.)",
    ),
  ],
});

const SCREWDRIVING: RobotiqLandingVariant = baseVariant({
  id: "robotiq-screwdriving",
  name: "Screwdriving Solution",
  partNumber: "SOL-SDS-ES-DIF3-T",
  standardConfig: {
    es: "Screwdriving Solution for UR e-Series · P/N SOL-SDS-ES-DIF3-T",
    en: "Screwdriving Solution for UR e-Series · P/N SOL-SDS-ES-DIF3-T",
  },
  seoTitle: {
    es: "Robotiq Screwdriving | Atornillado colaborativo | HTL México",
    en: "Robotiq Screwdriving | Collaborative screwdriving | HTL Mexico",
  },
  seoDescription: {
    es: "Screwdriving Solution for UR e-Series. P/N SOL-SDS-ES-DIF3-T. HTL valida tornillo, torque, acceso y calidad.",
    en: "Screwdriving Solution for UR e-Series. P/N SOL-SDS-ES-DIF3-T. HTL validates screw, torque, access and quality.",
  },
  headline: {
    es: "Robotiq Screwdriving Solution: atornillado colaborativo consistente",
    en: "Robotiq Screwdriving Solution: consistent collaborative screwdriving",
  },
  subhead: {
    es: "0,3 a 4 Nm · M2.5 a M5",
    en: "0.3 to 4 Nm · M2.5 to M5",
  },
  intro: {
    es: "Integra herramienta, alimentación y software para automatizar operaciones repetitivas de atornillado. HTL valida tornillo, torque, acceso, presentación y estrategia de calidad.",
    en: "Integrates tool, feeding and software to automate repetitive screwdriving. HTL validates screw, torque, access, presentation and quality strategy.",
  },
  decisiveData: {
    es: "Destornillador SD-100 · 0,3 Nm a 4 Nm · M2.5 a M5",
    en: "SD-100 screwdriver · 0.3 Nm to 4 Nm · M2.5 to M5",
  },
  ctaLabel: {
    es: "Evaluar tornillo y torque",
    en: "Evaluate screw and torque",
  },
  whenToSelect: {
    es: [
      "Operaciones repetitivas de atornillado en celda colaborativa.",
      "Se requiere validar tornillo, torque, acceso y presentación.",
      "Rango de par 0,3 a 4 Nm y diámetros M2.5 a M5.",
    ],
    en: [
      "Repetitive screwdriving in a collaborative cell.",
      "Screw, torque, access and presentation must be validated.",
      "Torque range 0.3 to 4 Nm and diameters M2.5 to M5.",
    ],
  },
  applications: {
    es: "atornillado colaborativo en ensamble y líneas de producción.",
    en: "collaborative screwdriving in assembly and production lines.",
  },
  bars: [payloadBar(1.5, 5)],
  badges: {
    es: ["P/N SOL-SDS-ES-DIF3-T", "SD-100", "UR e-Series"],
    en: ["P/N SOL-SDS-ES-DIF3-T", "SD-100", "UR e-Series"],
  },
  specs: [
    spec(
      "Destornillador SD-100 — Rango de par",
      "SD-100 screwdriver — Torque range",
      "0,3 Nm a 4 Nm (2,66 in-lb a 35 in-lb)",
      "0.3 Nm to 4 Nm (2.66 in-lb to 35 in-lb)",
    ),
    spec(
      "Destornillador — Diámetro de tornillo",
      "Screwdriver — Screw diameter",
      "M2.5 (#3) A M5 (#10)",
      "M2.5 (#3) to M5 (#10)",
    ),
    spec("Destornillador — Velocidad", "Screwdriver — Speed", "1 a 600 tr/min", "1 to 600 rpm"),
    spec("Destornillador — Consumo de aire", "Screwdriver — Air consumption", "65 l/min"),
    spec("Destornillador — Peso", "Screwdriver — Weight", "1,5 kg (3,3 lb)", "1.5 kg (3.3 lb)"),
    spec(
      "Destornillador — Dimensiones",
      "Screwdriver — Dimensions",
      "272mm x 143,5mm x 75mm (10 3/4 in. x 5 5/8 in. x 3 in.)",
      "272mm x 143.5mm x 75mm (10 3/4 in. x 5 5/8 in. x 3 in.)",
    ),
    spec(
      "Alimentador — Diámetro de tornillo",
      "Feeder — Screw diameter",
      "M2.5 (#3) a M5 (#10)",
      "M2.5 (#3) to M5 (#10)",
    ),
    spec(
      "Alimentador — Longitud",
      "Feeder — Length",
      "6 mm (¼ in.) to 25 mm (1 in.) / 6 mm (¼ in.) a 25 mm (1 in.)",
    ),
    spec("Typical feed rate", "Typical feed rate", "3 s per Screw"),
    spec(
      "Volumen de la cámara de tornillos",
      "Screw chamber volume",
      "300 cc",
    ),
    spec(
      "Alimentador — Dimensiones",
      "Feeder — Dimensions",
      "157 mm x 286 mm x 171 mm (6 3/16 in. x 11 1/4 in. x 6 3/4 in.)",
    ),
  ],
});

const SANDING: RobotiqLandingVariant = baseVariant({
  id: "robotiq-sanding-kit",
  name: "Sanding Kit",
  partNumber: "SAND-ES-UR-KIT",
  standardConfig: {
    es: "Sanding Kit for UR e-Series · P/N SAND-ES-UR-KIT",
    en: "Sanding Kit for UR e-Series · P/N SAND-ES-UR-KIT",
  },
  seoTitle: {
    es: "Robotiq Sanding Kit | Acabado con control de fuerza | HTL México",
    en: "Robotiq Sanding Kit | Finishing with force control | HTL Mexico",
  },
  seoDescription: {
    es: "Sanding Kit for UR e-Series. P/N SAND-ES-UR-KIT. Lijado y acabado con contacto consistente. Soporte HTL en México.",
    en: "Sanding Kit for UR e-Series. P/N SAND-ES-UR-KIT. Sanding and finishing with consistent contact. HTL support in Mexico.",
  },
  headline: {
    es: "Robotiq Sanding Kit: acabado de superficies con control de fuerza",
    en: "Robotiq Sanding Kit: surface finishing with force control",
  },
  subhead: {
    es: "127 mm · 12.000 RPM · Force Copilot",
    en: "127 mm · 12,000 RPM · Force Copilot",
  },
  intro: {
    es: "El Sanding Kit combina herramienta orbital, control de fuerza y programación para automatizar lijado y acabado manteniendo contacto consistente sobre la superficie.",
    en: "The Sanding Kit combines an orbital tool, force control and programming to automate sanding and finishing while keeping consistent surface contact.",
  },
  decisiveData: {
    es: "preciso, fácil de usar, consistente y adaptable",
    en: "precise, easy to use, consistent and adaptable",
  },
  ctaLabel: {
    es: "Evaluar material y acabado",
    en: "Evaluate material and finish",
  },
  whenToSelect: {
    es: [
      "Lijado y acabado con contacto consistente.",
      "Se busca precisión, facilidad de uso y adaptabilidad.",
      "Compatible con lijadoras Dynabrade listadas y sémola 60 a 400.",
    ],
    en: [
      "Sanding and finishing with consistent contact.",
      "Precision, ease of use and adaptability are required.",
      "Compatible with listed Dynabrade sanders and grit 60 to 400.",
    ],
  },
  applications: {
    es: "lijado y acabado de superficies con control de fuerza.",
    en: "sanding and surface finishing with force control.",
  },
  bars: [payloadBar(0.42, 5)],
  badges: {
    es: ["P/N SAND-ES-UR-KIT", "Orbital", "UR e-Series"],
    en: ["P/N SAND-ES-UR-KIT", "Orbital", "UR e-Series"],
  },
  specs: [
    spec(
      "Suministro máximo de aire",
      "Max air supply",
      "6,2 bar (90 PSI)",
      "6.2 bar (90 PSI)",
    ),
    spec(
      "Caudal de aire (velocidad máxima)",
      "Air flow (max speed)",
      "450 l/min",
    ),
    spec(
      "Diámetro de la almohadilla",
      "Pad diameter",
      "127 mm (5 pulg.)",
      "127 mm (5 in.)",
    ),
    spec(
      "Medios de comunicación",
      "Media",
      "Gancho y bucle; 5 agujeros",
      "Hook and loop; 5 holes",
    ),
    spec(
      "Diámetro de la órbita",
      "Orbit diameter",
      "4,8 mm (3/16 pulg.)",
      "4.8 mm (3/16 in.)",
    ),
    spec("Velocidad máxima", "Max speed", "12.000 RPM", "12,000 RPM"),
    spec(
      "Entrada de aire",
      "Air inlet",
      "Rosca NPT de 1/4 pulgada",
      "1/4 inch NPT thread",
    ),
    spec(
      "Escape de polvo",
      "Dust exhaust",
      "Preparado para aspiración centralizada; diámetro de 25 mm (1 pulg.)",
      "Ready for centralized vacuum; 25 mm (1 in.) diameter",
    ),
    spec("Peso de las herramientas", "Tool weight", "0,42 kg (1 lb)", "0.42 kg (1 lb)"),
    spec("Altura añadida", "Added height", "9 mm (0,35 pulg.)", "9 mm (0.35 in.)"),
    spec(
      "Lijadoras compatibles",
      "Compatible sanders",
      "Dynabrade 56854B, 56819B, 56830B, 56863B, 56844B, 57404B, 57814B",
    ),
    spec("Sémola", "Grit", "60, 80, 120, 320, 400"),
  ],
});

export const ROBOTIQ_LANDINGS: Record<RobotiqProductSlug, RobotiqLandingVariant> =
  {
    "robotiq-hand-e": HAND_E,
    "robotiq-2f-85": TWO_F_85,
    "robotiq-epick": EPICK,
    "robotiq-powerpick": POWERPICK,
    "robotiq-ft-300-s": FT300S,
    "robotiq-palletizing": PALLETIZING,
    "robotiq-machine-tending": MACHINE_TENDING,
    "robotiq-screwdriving": SCREWDRIVING,
    "robotiq-sanding-kit": SANDING,
  };

export function getRobotiqLanding(
  slug: string,
): RobotiqLandingVariant | undefined {
  if (!isRobotiqProductSlug(slug)) return undefined;
  return ROBOTIQ_LANDINGS[slug];
}

export const ROBOTIQ_FAMILY_LINEUP: {
  slug: RobotiqProductSlug;
  name: string;
  partNumber: string;
  family: Record<Locale, string>;
}[] = [
  {
    slug: "robotiq-hand-e",
    name: "Hand-E",
    partNumber: "HND-ES-UR-KIT",
    family: { es: "Grippers", en: "Grippers" },
  },
  {
    slug: "robotiq-2f-85",
    name: "2F-85",
    partNumber: "AGC-ES-UR-KIT-85",
    family: { es: "Grippers", en: "Grippers" },
  },
  {
    slug: "robotiq-epick",
    name: "EPick",
    partNumber: "VAC-ES-UR-EPICK-KIT1",
    family: { es: "Vacío", en: "Vacuum" },
  },
  {
    slug: "robotiq-powerpick",
    name: "PowerPick",
    partNumber: "VAC-POWERPICK-*",
    family: { es: "Vacío", en: "Vacuum" },
  },
  {
    slug: "robotiq-ft-300-s",
    name: "FT 300-S",
    partNumber: "FTS-300-S-UR-KIT",
    family: { es: "Sensado", en: "Sensing" },
  },
  {
    slug: "robotiq-palletizing",
    name: "Palletizing",
    partNumber: "SOL-PAL-UR-VAC-PE20",
    family: { es: "Soluciones", en: "Solutions" },
  },
  {
    slug: "robotiq-machine-tending",
    name: "Machine Tending",
    partNumber: "SOL-MT-ES-DUAL-HND",
    family: { es: "Soluciones", en: "Solutions" },
  },
  {
    slug: "robotiq-screwdriving",
    name: "Screwdriving",
    partNumber: "SOL-SDS-ES-DIF3-T",
    family: { es: "Soluciones", en: "Solutions" },
  },
  {
    slug: "robotiq-sanding-kit",
    name: "Sanding Kit",
    partNumber: "SAND-ES-UR-KIT",
    family: { es: "Soluciones", en: "Solutions" },
  },
];

export const ROBOTIQ_FAMILY_LANDING = {
  seoTitle: {
    es: "Robotiq México | Grippers, vacío y soluciones | HTL Expert Partner 2026",
    en: "Robotiq Mexico | Grippers, vacuum and solutions | HTL Expert Partner 2026",
  },
  seoDescription: {
    es: "Robotiq: grippers, vacío, fuerza y soluciones de aplicación para cobots. HTL es Robotiq Expert Partner 2026: selección, integración, programación, garantía y soporte en México.",
    en: "Robotiq: grippers, vacuum, force and application solutions for cobots. HTL is Robotiq Expert Partner 2026: selection, integration, programming, warranty and support in Mexico.",
  },
  headline: {
    es: "Robotiq: herramientas y soluciones colaborativas respaldadas por expertos",
    en: "Robotiq: collaborative tools and solutions backed by experts",
  },
  subhead: {
    es: "Robotiq Expert Partner 2026 · HTL México",
    en: "Robotiq Expert Partner 2026 · HTL Mexico",
  },
  intro: {
    es: "Robotiq desarrolla grippers, vacío, fuerza, visión y soluciones de aplicación para acelerar el despliegue de cobots. Como Robotiq Expert Partner 2026, HTL ofrece selección, integración, programación, garantía, refacciones y soporte especializado en México.",
    en: "Robotiq develops grippers, vacuum, force, vision and application solutions to accelerate cobot deployment. As Robotiq Expert Partner 2026, HTL offers selection, integration, programming, warranty, spare parts and specialized support in Mexico.",
  },
  familiesNote: {
    es: "Grippers adaptativos principales: Hand-E y 2F-85. Vacío: EPick, PowerPick Multi, PowerPick 10, PowerPick 20 y PowerPick 30. Sensado principal: FT 300-S. Soluciones: paletizado, machine tending, screwdriving y sanding.",
    en: "Main adaptive grippers: Hand-E and 2F-85. Vacuum: EPick, PowerPick Multi, PowerPick 10, PowerPick 20 and PowerPick 30. Main sensing: FT 300-S. Solutions: palletizing, machine tending, screwdriving and sanding.",
  },
  expertNote: {
    es: "Como Robotiq Expert Partner 2026, HTL ofrece selección, integración, programación, garantía, refacciones y soporte especializado en México.",
    en: "As Robotiq Expert Partner 2026, HTL offers selection, integration, programming, warranty, spare parts and specialized support in Mexico.",
  },
  ctaLabel: {
    es: "Seleccionar herramienta Robotiq",
    en: "Select a Robotiq tool",
  },
  imageSrc: ROBOTIQ_FAMILY_HERO_IMAGE,
  heroHighlights: [
    {
      es: "Robotiq Expert Partner 2026",
      en: "Robotiq Expert Partner 2026",
    },
    {
      es: "Grippers, vacío, fuerza y soluciones de aplicación",
      en: "Grippers, vacuum, force and application solutions",
    },
    {
      es: "Selección, integración y soporte local HTL",
      en: "Selection, integration and local HTL support",
    },
  ],
} as const;

export function getRobotiqFamilyCatalogRobots(): ShowcaseRobot[] {
  return ROBOTIQ_PRODUCT_SLUGS.map((slug) =>
    variantToRobotiqShowcaseRobot(ROBOTIQ_LANDINGS[slug], slug),
  );
}

export function robotiqFamilySearchKeywords(): string[] {
  // Sin P/N exactos: esos deben resolver a la landing del producto, no a la familia.
  return [
    "Robotiq",
    "robotiq",
    "Expert Partner 2026",
    "gripper",
    "grippers",
    "Hand-E",
    "2F-85",
    "EPick",
    "PowerPick",
    "FT 300-S",
    "Machine Tending",
    "Screwdriving",
    "Sanding Kit",
    "Palletizing",
    "seleccionar herramienta Robotiq",
    ...ROBOTIQ_FAMILY_LINEUP.map((row) => row.name),
  ];
}

/** Todos los P/N publicables de un producto (incl. variantes PowerPick). */
export function robotiqPartNumbersForSlug(slug: string): string[] {
  const variant = getRobotiqLanding(slug);
  if (!variant) return [];
  if (slug === "robotiq-powerpick") {
    return [
      "VAC-POWERPICK-MULTI-KIT",
      "VAC-POWERPICK-KIT",
      "VAC-POWERPICK20-KIT",
      "VAC-POWERPICK30-KIT",
    ];
  }
  return [variant.partNumber];
}

export function robotiqLandingSearchKeywords(slug: string): string[] {
  const variant = getRobotiqLanding(slug);
  if (!variant) return [];
  const partNumbers = robotiqPartNumbersForSlug(slug);
  const keywords: string[] = [
    variant.name,
    "Robotiq",
    "robotiq",
    `comprar ${variant.name} México`,
    `buy ${variant.name} Mexico`,
  ];
  for (const pn of partNumbers) {
    keywords.push(
      pn,
      `P/N ${pn}`,
      `PN ${pn}`,
      `número de parte ${pn}`,
      `part number ${pn}`,
      `${variant.name} ${pn}`,
    );
  }
  return keywords;
}

export function robotiqLandingJsonLdGraph(
  slug: string,
  locale: Locale,
): Record<string, unknown>[] {
  const variant = getRobotiqLanding(slug);
  if (!variant || !isRobotiqProductSlug(slug)) return [];
  const url = `${SITE_URL.replace(/\/$/, "")}${robotiqProductPath(slug, locale)}`;
  return [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: `Robotiq ${variant.name}`,
      description: variant.seoDescription[locale],
      brand: { "@type": "Brand", name: "Robotiq" },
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

export function robotiqPartnerPath(locale: Locale = "es"): string {
  return locale === "en" ? `/en${PARTNER_ROBOTIQ_HREF}` : PARTNER_ROBOTIQ_HREF;
}
