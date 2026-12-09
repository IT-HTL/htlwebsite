/**
 * Contenido maestro de landings e-Series (UR3e, UR7e, UR12e, UR16e)
 * y antecesores alojados (UR5e en UR7e, UR10e en UR12e).
 *
 * Fuente: HTL_Landing_Pages_Portafolio_Colaborativo.md v1.3
 * + notas de implementación (toggle de antecesor en la misma URL canónica).
 */

import type { Locale } from "@/data/navigation";
import type { RobotBarMetric, ShowcaseRobot } from "@/data/robots";
import { SITE_URL } from "@/lib/constants";
import { getUrProductDatasheetHref } from "@/lib/ur-product-datasheets";
import { urProductPath, type UrPageSlug } from "@/lib/ur-product-routes";

const UR_E_IMG = "/Resources_Videos_and_Images/UR%20Products/E%20Series";

const BAR_MAX = { payload: 35, reach: 1750, tcp: 5 } as const;

export const UR_E_SERIES_HOST_SLUGS = [
  "ur-ur3e",
  "ur-ur7e",
  "ur-ur12e",
  "ur-ur16e",
] as const;

export type UrESeriesHostSlug = (typeof UR_E_SERIES_HOST_SLUGS)[number];

export type UrESeriesVariantId =
  | "ur3e"
  | "ur5e"
  | "ur7e"
  | "ur10e"
  | "ur12e"
  | "ur16e";

export type UrModelVariantId =
  | UrESeriesVariantId
  | "ur8-long"
  | "ur15"
  | "ur18"
  | "ur20"
  | "ur30"
  | "ur10g-1750"
  | "ur17g-1300"
  | "ur18g-950";

export type UrSpecRow = {
  label: Record<Locale, string>;
  value: Record<Locale, string>;
};

export type UrJointRow = {
  position: Record<Locale, string>;
  partNumber: string;
};

export type UrESeriesVariantContent = {
  id: UrModelVariantId;
  name: string;
  partNumber: string;
  standardConfig: Record<Locale, string>;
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
  joints: UrJointRow[];
  selectionCriteria?: Record<Locale, string>;
  htlIntegration: Record<Locale, string>;
  imageSrc: string;
  bars: RobotBarMetric[];
  badges: Record<Locale, string[]>;
  availabilityNote?: Record<Locale, string>;
  relatedSolutions?: Record<Locale, string>;
  partsTitle?: Record<Locale, string>;
  partsCol1?: Record<Locale, string>;
  partsDisclaimer?: Record<Locale, string>;
};

/** Campos que alimentan el cuerpo blanco de landings UR / MiR. */
export type CollaborativeLandingVariant = Omit<
  Pick<
    UrESeriesVariantContent,
    | "id"
    | "name"
    | "standardConfig"
    | "whenToSelect"
    | "applications"
    | "specs"
    | "joints"
    | "htlIntegration"
    | "imageSrc"
    | "ctaLabel"
    | "selectionCriteria"
    | "availabilityNote"
    | "relatedSolutions"
    | "partsTitle"
    | "partsCol1"
    | "partsDisclaimer"
  >,
  "id"
> & { id: string };

export type UrESeriesLandingBundle = {
  current: UrESeriesVariantContent;
  predecessor?: UrESeriesVariantContent;
};

export function payloadBar(value: number): RobotBarMetric {
  return {
    id: "payload",
    label: { es: "Carga útil", en: "Payload" },
    value,
    max: BAR_MAX.payload,
    unit: " kg",
    decimals: Number.isInteger(value) ? 0 : 1,
  };
}

export function reachBar(value: number): RobotBarMetric {
  return {
    id: "reach",
    label: { es: "Alcance", en: "Reach" },
    value,
    max: BAR_MAX.reach,
    unit: " mm",
  };
}

export function tcpBar(value: number): RobotBarMetric {
  return {
    id: "tcp-speed",
    label: { es: "Velocidad TCP máx.", en: "Max TCP speed" },
    value,
    max: BAR_MAX.tcp,
    unit: " m/s",
    decimals: 0,
  };
}

function weightBar(value: number): RobotBarMetric {
  return {
    id: "arm-weight",
    label: { es: "Peso del brazo", en: "Arm weight" },
    value,
    max: 40,
    unit: " kg",
    decimals: 1,
  };
}

export function htlCanIntegrate(name: string): Record<Locale, string> {
  return {
    es: `HTL puede integrar el ${name} con grippers Robotiq, sistemas de visión, atornillado, sensores, pedestales, PLC y dispositivos de seguridad. Incluye evaluación de viabilidad, programación, documentación, capacitación y soporte local.`,
    en: `HTL can integrate the ${name} with Robotiq grippers, vision systems, screwdriving, sensors, pedestals, PLCs and safety devices. This includes feasibility assessment, programming, documentation, training and local support.`,
  };
}

export function spec(
  esLabel: string,
  enLabel: string,
  esValue: string,
  enValue = esValue,
): UrSpecRow {
  return {
    label: { es: esLabel, en: enLabel },
    value: { es: esValue, en: enValue },
  };
}

export function joint(es: string, en: string, partNumber: string): UrJointRow {
  return { position: { es, en }, partNumber };
}

export const UR3E: UrESeriesVariantContent = {
  id: "ur3e",
  name: "UR3e",
  partNumber: "110303",
  standardConfig: {
    es: "UR3e Robot PolyScope 5 Std TP with 6m cable · P/N 110303",
    en: "UR3e Robot PolyScope 5 Std TP with 6m cable · P/N 110303",
  },
  seoTitle: {
    es: "Universal Robots UR3e México | Cobot compacto de 3 kg",
    en: "Universal Robots UR3e Mexico | Compact 3 kg cobot",
  },
  seoDescription: {
    es: "UR3e estándar P/N 110303, con PolyScope 5, teach pendant estándar y cable de 6 m. Cobot de 3 kg y 500 mm, integrado y respaldado por HTL.",
    en: "Standard UR3e P/N 110303, with PolyScope 5, standard teach pendant and 6 m cable. 3 kg cobot with 500 mm reach, integrated and supported by HTL.",
  },
  headline: {
    es: "UR3e: precisión colaborativa en el menor espacio",
    en: "UR3e: collaborative precision in the smallest footprint",
  },
  subhead: {
    es: "e-Series · 3 kg · 500 mm",
    en: "e-Series · 3 kg · 500 mm",
  },
  intro: {
    es: "El UR3e es el cobot más compacto de Universal Robots. Su alcance de 500 mm, carga útil de 3 kg y rotación continua de la muñeca final lo hacen especialmente adecuado para aplicaciones de mesa, ensamble fino, atornillado y procesos repetitivos de precisión.",
    en: "The UR3e is the most compact cobot from Universal Robots. Its 500 mm reach, 3 kg payload and continuous wrist rotation make it especially suitable for tabletop applications, fine assembly, screwdriving and repetitive precision processes.",
  },
  decisiveData: {
    es: "3 kg · 500 mm · ±0.03 mm · 3 m/s",
    en: "3 kg · 500 mm · ±0.03 mm · 3 m/s",
  },
  ctaLabel: { es: "Cotizar UR3e", en: "Quote UR3e" },
  whenToSelect: {
    es: [
      "La aplicación se ejecuta dentro de un espacio compacto.",
      "La carga total de pieza, herramienta y accesorios no supera la capacidad validada.",
      "Se requiere precisión en ensamble, inspección o manipulación de componentes pequeños.",
      "La rotación continua de Wrist 3 aporta valor en atornillado, dispensado o acabado.",
    ],
    en: [
      "The application runs within a compact workspace.",
      "Total mass of part, tool and accessories stays within the validated capacity.",
      "Precision is required for assembly, inspection or small-component handling.",
      "Continuous Wrist 3 rotation adds value in screwdriving, dispensing or finishing.",
    ],
  },
  applications: {
    es: "Ensamble de componentes, atornillado, pruebas, inspección, dispensado, manipulación de piezas pequeñas, laboratorios y estaciones educativas.",
    en: "Component assembly, screwdriving, testing, inspection, dispensing, small-part handling, laboratories and education stations.",
  },
  specs: [
    spec("Carga útil máxima", "Maximum payload", "3 kg"),
    spec("Alcance", "Reach", "500 mm"),
    spec("Repetibilidad", "Repeatability", "±0.03 mm"),
    spec("Velocidad TCP máxima", "Maximum TCP speed", "3 m/s"),
    spec("Peso del brazo", "Arm weight", "11.2 kg"),
    spec("Huella", "Footprint", "Ø 128 mm"),
    spec("Número de parte estándar", "Standard part number", "110303"),
  ],
  joints: [
    joint("Wrist 1", "Wrist 1", "124001"),
    joint("Wrist 2", "Wrist 2", "124110"),
    joint("Wrist 3", "Wrist 3", "124002"),
    joint("Elbow", "Elbow", "124011"),
    joint("Shoulder", "Shoulder", "124021"),
    joint("Base", "Base", "124021"),
  ],
  htlIntegration: htlCanIntegrate("UR3e"),
  imageSrc: `${UR_E_IMG}/UR3e.png`,
  bars: [payloadBar(3), reachBar(500), tcpBar(3)],
  badges: { es: ["e-Series", "3 kg"], en: ["e-Series", "3 kg"] },
};

export const UR5E: UrESeriesVariantContent = {
  id: "ur5e",
  name: "UR5e",
  partNumber: "110305",
  standardConfig: {
    es: "UR5e Robot PolyScope 5 Std TP with 6m cable · P/N 110305",
    en: "UR5e Robot PolyScope 5 Std TP with 6m cable · P/N 110305",
  },
  seoTitle: {
    es: "Universal Robots UR5e México | P/N 110305",
    en: "Universal Robots UR5e Mexico | P/N 110305",
  },
  seoDescription: {
    es: "UR5e estándar P/N 110305, con PolyScope 5, teach pendant estándar y cable de 6 m. Cobot de 5 kg y 850 mm con integración y soporte HTL.",
    en: "Standard UR5e P/N 110305, with PolyScope 5, standard teach pendant and 6 m cable. 5 kg cobot with 850 mm reach, with HTL integration and support.",
  },
  headline: {
    es: "UR5e: automatización colaborativa ligera y versátil",
    en: "UR5e: light, versatile collaborative automation",
  },
  subhead: {
    es: "e-Series · 5 kg · 850 mm",
    en: "e-Series · 5 kg · 850 mm",
  },
  intro: {
    es: "El UR5e combina 5 kg de carga útil con 850 mm de alcance para manipulación ligera, ensamble, inspección y atención de máquinas en estaciones compactas.",
    en: "The UR5e combines 5 kg payload with 850 mm reach for light handling, assembly, inspection and machine tending in compact stations.",
  },
  decisiveData: {
    es: "5 kg · 850 mm · ±0.03 mm",
    en: "5 kg · 850 mm · ±0.03 mm",
  },
  ctaLabel: { es: "Cotizar UR5e", en: "Quote UR5e" },
  whenToSelect: {
    es: [
      "Combina 5 kg de carga útil con 850 mm de alcance.",
      "La aplicación es de manipulación ligera en estaciones compactas.",
      "Se requiere ensamble, inspección o atención de máquinas.",
      "La planta ya opera UR5e o necesita el antecesor del UR7e.",
    ],
    en: [
      "It combines 5 kg payload with 850 mm reach.",
      "The application is light handling in compact stations.",
      "Assembly, inspection or machine tending is required.",
      "The plant already runs UR5e or needs the UR7e predecessor.",
    ],
  },
  applications: {
    es: "Manipulación ligera, ensamble, inspección y atención de máquinas en estaciones compactas.",
    en: "Light handling, assembly, inspection and machine tending in compact stations.",
  },
  specs: [
    spec("Carga útil máxima", "Maximum payload", "5 kg"),
    spec("Alcance", "Reach", "850 mm"),
    spec("Repetibilidad", "Repeatability", "±0.03 mm"),
    spec("Peso del brazo", "Arm weight", "20.6 kg"),
    spec("Número de parte estándar", "Standard part number", "110305"),
  ],
  joints: [
    joint("Wrist 1", "Wrist 1", "102413"),
    joint("Wrist 2", "Wrist 2", "124111"),
    joint("Wrist 3", "Wrist 3", "102414"),
    joint("Elbow", "Elbow", "124031"),
    joint("Shoulder", "Shoulder", "124031"),
    joint("Base", "Base", "124031"),
  ],
  htlIntegration: htlCanIntegrate("UR5e"),
  imageSrc: `${UR_E_IMG}/UR7e.png`,
  bars: [payloadBar(5), reachBar(850), weightBar(20.6)],
  badges: { es: ["e-Series", "5 kg"], en: ["e-Series", "5 kg"] },
};

export const UR7E: UrESeriesVariantContent = {
  id: "ur7e",
  name: "UR7e",
  partNumber: "200849",
  standardConfig: {
    es: "UR7e Robot PolyScope 5 Std TP with 6m cable Multi-language · P/N 200849",
    en: "UR7e Robot PolyScope 5 Std TP with 6m cable Multi-language · P/N 200849",
  },
  seoTitle: {
    es: "Universal Robots UR7e México | Cobot de 7.5 kg",
    en: "Universal Robots UR7e Mexico | 7.5 kg cobot",
  },
  seoDescription: {
    es: "UR7e estándar P/N 200849, PolyScope 5, teach pendant estándar y cable de 6 m. Cobot de 7.5 kg y 850 mm con soporte HTL.",
    en: "Standard UR7e P/N 200849, PolyScope 5, standard teach pendant and 6 m cable. 7.5 kg cobot with 850 mm reach, supported by HTL.",
  },
  headline: {
    es: "UR7e: flexibilidad y precisión para estaciones compactas",
    en: "UR7e: flexibility and precision for compact stations",
  },
  subhead: {
    es: "e-Series · 7.5 kg · 850 mm",
    en: "e-Series · 7.5 kg · 850 mm",
  },
  intro: {
    es: "El UR7e ofrece un equilibrio entre capacidad, precisión y facilidad de despliegue. Su carga útil de 7.5 kg y alcance de 850 mm permiten automatizar manipulación, ensamble, inspección y atención de máquinas sin ocupar el espacio de un sistema robótico convencional.",
    en: "The UR7e balances capacity, precision and ease of deployment. Its 7.5 kg payload and 850 mm reach automate handling, assembly, inspection and machine tending without occupying the space of a conventional robot system.",
  },
  decisiveData: {
    es: "7.5 kg · 850 mm · ±0.03 mm · 4 m/s",
    en: "7.5 kg · 850 mm · ±0.03 mm · 4 m/s",
  },
  ctaLabel: {
    es: "Evaluar una aplicación con UR7e",
    en: "Evaluate an application with UR7e",
  },
  whenToSelect: {
    es: [
      "El proceso requiere mayor capacidad que UR3e.",
      "El área de trabajo se mantiene compacta.",
      "Se automatiza manipulación, ensamble, inspección o atención de máquinas.",
      "Para alcances mayores, compare con UR12e o UR8 Long.",
    ],
    en: [
      "The process needs more capacity than UR3e.",
      "The work area stays compact.",
      "Handling, assembly, inspection or machine tending can be automated.",
      "For longer reach, compare with UR12e or UR8 Long.",
    ],
  },
  applications: {
    es: "Pick & place, ensamble, inspección, pruebas, alimentación de estaciones, machine tending compacto y manipulación de componentes electrónicos.",
    en: "Pick & place, assembly, inspection, testing, station feeding, compact machine tending and electronic-component handling.",
  },
  specs: [
    spec("Carga útil máxima", "Maximum payload", "7.5 kg"),
    spec("Alcance", "Reach", "850 mm"),
    spec("Repetibilidad", "Repeatability", "±0.03 mm"),
    spec("Velocidad TCP máxima", "Maximum TCP speed", "4 m/s"),
    spec("Peso del brazo", "Arm weight", "20.6 kg"),
    spec("Huella", "Footprint", "Ø 151 mm"),
    spec("Número de parte estándar", "Standard part number", "200849"),
  ],
  joints: [
    joint("Wrist 1", "Wrist 1", "102413"),
    joint("Wrist 2", "Wrist 2", "124111"),
    joint("Wrist 3", "Wrist 3", "102414"),
    joint("Elbow", "Elbow", "124031"),
    joint("Shoulder", "Shoulder", "124031"),
    joint("Base", "Base", "124031"),
  ],
  htlIntegration: htlCanIntegrate("UR7e"),
  imageSrc: `${UR_E_IMG}/UR7e.png`,
  bars: [payloadBar(7.5), reachBar(850), tcpBar(4)],
  badges: { es: ["e-Series", "7.5 kg"], en: ["e-Series", "7.5 kg"] },
};

export const UR10E: UrESeriesVariantContent = {
  id: "ur10e",
  name: "UR10e",
  partNumber: "110312",
  standardConfig: {
    es: "UR10e Robot PolyScope 5 Std TP with 6m cable · P/N 110312",
    en: "UR10e Robot PolyScope 5 Std TP with 6m cable · P/N 110312",
  },
  seoTitle: {
    es: "Universal Robots UR10e México | P/N 110312",
    en: "Universal Robots UR10e Mexico | P/N 110312",
  },
  seoDescription: {
    es: "UR10e estándar P/N 110312, con PolyScope 5, teach pendant estándar y cable de 6 m. Cobot de 12.5 kg y 1,300 mm respaldado por HTL.",
    en: "Standard UR10e P/N 110312, with PolyScope 5, standard teach pendant and 6 m cable. 12.5 kg cobot with 1,300 mm reach, supported by HTL.",
  },
  headline: {
    es: "UR10e: alcance y capacidad para aplicaciones consolidadas",
    en: "UR10e: reach and capacity for established applications",
  },
  subhead: {
    es: "e-Series · 12.5 kg · 1,300 mm",
    en: "e-Series · 12.5 kg · 1,300 mm",
  },
  intro: {
    es: "El UR10e ofrece 12.5 kg de carga útil y 1,300 mm de alcance. Es relevante para ampliaciones, refacciones y estandarizaciones de plantas que ya cuentan con una base instalada UR10e, además de nuevas aplicaciones sujetas a disponibilidad regional.",
    en: "The UR10e offers 12.5 kg payload and 1,300 mm reach. It is relevant for expansions, spare parts and standardization in plants that already have an installed UR10e base, as well as new applications subject to regional availability.",
  },
  decisiveData: {
    es: "12.5 kg · 1,300 mm · ±0.05 mm",
    en: "12.5 kg · 1,300 mm · ±0.05 mm",
  },
  ctaLabel: {
    es: "Consultar disponibilidad de UR10e",
    en: "Check UR10e availability",
  },
  whenToSelect: {
    es: [
      "Se requieren 12.5 kg de carga útil y 1,300 mm de alcance.",
      "La necesidad es ampliar, reponer o estandarizar una base instalada UR10e.",
      "La planta ya opera celdas con este modelo.",
      "Las aplicaciones nuevas quedan sujetas a disponibilidad regional.",
    ],
    en: [
      "12.5 kg payload and 1,300 mm reach are required.",
      "The need is to expand, replenish or standardize an installed UR10e base.",
      "The plant already runs cells with this model.",
      "New applications remain subject to regional availability.",
    ],
  },
  applications: {
    es: "Ampliaciones, refacciones, estandarizaciones y plantas con base instalada UR10e.",
    en: "Expansions, spare parts, standardization and plants with an installed UR10e base.",
  },
  availabilityNote: {
    es: "Nuevas aplicaciones sujetas a disponibilidad regional.",
    en: "New applications are subject to regional availability.",
  },
  specs: [
    spec("Carga útil máxima", "Maximum payload", "12.5 kg"),
    spec("Alcance", "Reach", "1,300 mm"),
    spec("Repetibilidad", "Repeatability", "±0.05 mm"),
    spec("Peso del brazo", "Arm weight", "33.5 kg"),
    spec("Número de parte estándar", "Standard part number", "110312"),
  ],
  joints: [
    joint("Wrist 1", "Wrist 1", "102411"),
    joint("Wrist 2", "Wrist 2", "124112"),
    joint("Wrist 3", "Wrist 3", "102412"),
    joint("Elbow", "Elbow", "124031"),
    joint("Shoulder", "Shoulder", "124041"),
    joint("Base", "Base", "124041"),
  ],
  htlIntegration: htlCanIntegrate("UR10e"),
  imageSrc: `${UR_E_IMG}/UR12e.png`,
  bars: [payloadBar(12.5), reachBar(1300), weightBar(33.5)],
  badges: { es: ["e-Series", "12.5 kg"], en: ["e-Series", "12.5 kg"] },
};

export const UR12E: UrESeriesVariantContent = {
  id: "ur12e",
  name: "UR12e",
  partNumber: "200875",
  standardConfig: {
    es: "UR12e Robot PolyScope 5 Std TP with 6m cable Multi-language · P/N 200875",
    en: "UR12e Robot PolyScope 5 Std TP with 6m cable Multi-language · P/N 200875",
  },
  seoTitle: {
    es: "Universal Robots UR12e México | Cobot multipropósito de 12.5 kg",
    en: "Universal Robots UR12e Mexico | Multipurpose 12.5 kg cobot",
  },
  seoDescription: {
    es: "UR12e estándar P/N 200875, PolyScope 5, teach pendant estándar y cable de 6 m. Cobot de 12.5 kg y 1,300 mm respaldado por HTL.",
    en: "Standard UR12e P/N 200875, PolyScope 5, standard teach pendant and 6 m cable. 12.5 kg cobot with 1,300 mm reach, supported by HTL.",
  },
  headline: {
    es: "UR12e: el cobot multipropósito para manufactura flexible",
    en: "UR12e: the multipurpose cobot for flexible manufacturing",
  },
  subhead: {
    es: "e-Series · 12.5 kg · 1,300 mm",
    en: "e-Series · 12.5 kg · 1,300 mm",
  },
  intro: {
    es: "Con 12.5 kg de carga útil y 1,300 mm de alcance, el UR12e cubre una amplia variedad de aplicaciones sin sobredimensionar la estación. Es una plataforma adecuada para cuentas corporativas que buscan estandarizar manipulación, machine tending, ensamble, soldadura o inspección.",
    en: "With 12.5 kg payload and 1,300 mm reach, the UR12e covers a wide range of applications without oversizing the station. It is a suitable platform for corporate accounts standardizing handling, machine tending, assembly, welding or inspection.",
  },
  decisiveData: {
    es: "12.5 kg · 1,300 mm · ±0.05 mm · 4 m/s",
    en: "12.5 kg · 1,300 mm · ±0.05 mm · 4 m/s",
  },
  ctaLabel: { es: "Cotizar UR12e", en: "Quote UR12e" },
  whenToSelect: {
    es: [
      "Se necesita alcance medio y capacidad para herramienta, pieza y accesorios.",
      "La estación no debe sobredimensionarse.",
      "La cuenta busca estandarizar manipulación, machine tending, ensamble, soldadura o inspección.",
      "Para cargas mayores con alcance compacto compare UR16e; para mayor velocidad y arquitectura UR Series, compare UR15.",
    ],
    en: [
      "Medium reach and enough capacity for tool, part and accessories are required.",
      "The station should not be oversized.",
      "The account is standardizing handling, machine tending, assembly, welding or inspection.",
      "For higher payload with compact reach compare UR16e; for higher speed and UR Series architecture, compare UR15.",
    ],
  },
  applications: {
    es: "Manipulación de materiales, alimentación de máquinas, soldadura, ensamble, inspección, empaque, pick & place y plataformas móviles HTL CoMobile.",
    en: "Material handling, machine tending, welding, assembly, inspection, packaging, pick & place and HTL CoMobile mobile platforms.",
  },
  specs: [
    spec("Carga útil máxima", "Maximum payload", "12.5 kg"),
    spec("Alcance", "Reach", "1,300 mm"),
    spec("Repetibilidad", "Repeatability", "±0.05 mm"),
    spec("Velocidad TCP máxima", "Maximum TCP speed", "4 m/s"),
    spec("Peso del brazo", "Arm weight", "33.5 kg"),
    spec("Huella", "Footprint", "Ø 190 mm"),
    spec("Número de parte estándar", "Standard part number", "200875"),
  ],
  joints: [
    joint("Wrist 1", "Wrist 1", "102411"),
    joint("Wrist 2", "Wrist 2", "124112"),
    joint("Wrist 3", "Wrist 3", "102412"),
    joint("Elbow", "Elbow", "124031"),
    joint("Shoulder", "Shoulder", "124041"),
    joint("Base", "Base", "124041"),
  ],
  htlIntegration: htlCanIntegrate("UR12e"),
  imageSrc: `${UR_E_IMG}/UR12e.png`,
  bars: [payloadBar(12.5), reachBar(1300), tcpBar(4)],
  badges: { es: ["e-Series", "12.5 kg"], en: ["e-Series", "12.5 kg"] },
};

export const UR16E: UrESeriesVariantContent = {
  id: "ur16e",
  name: "UR16e",
  partNumber: "110316",
  standardConfig: {
    es: "UR16e Robot PolyScope 5 Std TP with 6m cable · P/N 110316",
    en: "UR16e Robot PolyScope 5 Std TP with 6m cable · P/N 110316",
  },
  seoTitle: {
    es: "Universal Robots UR16e México | Cobot compacto de 16 kg",
    en: "Universal Robots UR16e Mexico | Compact 16 kg cobot",
  },
  seoDescription: {
    es: "UR16e estándar P/N 110316, PolyScope 5, teach pendant estándar y cable de 6 m. Cobot de 16 kg y 900 mm con integración HTL.",
    en: "Standard UR16e P/N 110316, PolyScope 5, standard teach pendant and 6 m cable. 16 kg cobot with 900 mm reach, with HTL integration.",
  },
  headline: {
    es: "UR16e: mayor carga útil en una estación compacta",
    en: "UR16e: higher payload in a compact station",
  },
  subhead: {
    es: "e-Series · 16 kg · 900 mm",
    en: "e-Series · 16 kg · 900 mm",
  },
  intro: {
    es: "El UR16e está diseñado para aplicaciones que requieren manipular piezas y herramientas pesadas sin necesitar un alcance extendido. Su combinación de 16 kg y 900 mm resulta adecuada para atención de máquinas, empaque y transferencia de componentes en espacios limitados.",
    en: "The UR16e is designed for applications that must handle heavy parts and tools without needing extended reach. The 16 kg and 900 mm combination suits machine tending, packaging and component transfer in limited spaces.",
  },
  decisiveData: {
    es: "16 kg · 900 mm · brazo de 33.1 kg",
    en: "16 kg · 900 mm · 33.1 kg arm",
  },
  ctaLabel: { es: "Evaluar UR16e", en: "Evaluate UR16e" },
  whenToSelect: {
    es: [
      "El peso de pieza y herramienta es más importante que el alcance.",
      "Se requiere mayor carga útil en una estación compacta.",
      "La aplicación es atención de máquinas, empaque o transferencia de componentes en espacios limitados.",
      "Si se necesita cubrir una tarima, conveyor largo o varias posiciones alejadas, compare UR20.",
    ],
    en: [
      "Part and tool weight matters more than reach.",
      "Higher payload is required in a compact station.",
      "The application is machine tending, packaging or component transfer in limited spaces.",
      "If you need to cover a pallet, a long conveyor or several distant positions, compare UR20.",
    ],
  },
  applications: {
    es: "Machine tending, manipulación pesada, empaque, ensamble, dispensado, acabado y atención de estaciones compactas.",
    en: "Machine tending, heavy handling, packaging, assembly, dispensing, finishing and compact station tending.",
  },
  specs: [
    spec("Carga útil", "Payload", "16 kg"),
    spec("Alcance", "Reach", "900 mm"),
    spec("Peso del brazo", "Arm weight", "33.1 kg"),
    spec("Huella", "Footprint", "Ø 190 mm"),
    spec("Número de parte estándar", "Standard part number", "110316"),
  ],
  joints: [
    joint("Wrist 1", "Wrist 1", "102411"),
    joint("Wrist 2", "Wrist 2", "124112"),
    joint("Wrist 3", "Wrist 3", "102412"),
    joint("Elbow", "Elbow", "124031"),
    joint("Shoulder", "Shoulder", "124041"),
    joint("Base", "Base", "124041"),
  ],
  htlIntegration: htlCanIntegrate("UR16e"),
  imageSrc: `${UR_E_IMG}/UR16e.png`,
  bars: [payloadBar(16), reachBar(900), weightBar(33.1)],
  badges: { es: ["e-Series", "16 kg"], en: ["e-Series", "16 kg"] },
};

export const UR_E_SERIES_LANDINGS: Record<
  UrESeriesHostSlug,
  UrESeriesLandingBundle
> = {
  "ur-ur3e": { current: UR3E },
  "ur-ur7e": { current: UR7E, predecessor: UR5E },
  "ur-ur12e": { current: UR12E, predecessor: UR10E },
  "ur-ur16e": { current: UR16E },
};

export function isUrESeriesHostSlug(slug: string): slug is UrESeriesHostSlug {
  return (UR_E_SERIES_HOST_SLUGS as readonly string[]).includes(slug);
}

export function getESeriesLanding(slug: string): UrESeriesLandingBundle | null {
  if (!isUrESeriesHostSlug(slug)) return null;
  return UR_E_SERIES_LANDINGS[slug];
}

export function urQuoteHref(locale: Locale): string {
  return locale === "es"
    ? "/contacto?interest=cobots"
    : "/en/contact?interest=cobots";
}

export function eSeriesPageFields(
  variant: Pick<
    UrESeriesVariantContent,
    | "seoTitle"
    | "seoDescription"
    | "headline"
    | "subhead"
    | "intro"
    | "standardConfig"
  >,
) {
  return {
    seo: {
      title: variant.seoTitle,
      description: variant.seoDescription,
    },
    headline: variant.headline,
    subhead: variant.subhead,
    intro: variant.intro,
    heroHighlights: [variant.standardConfig],
    cells: [] as const,
    postAnchors: [
      {
        id: "product-select",
        label: { es: "Selección", en: "Selection" },
      },
      {
        id: "product-specs",
        label: { es: "Especificaciones", en: "Specifications" },
      },
      { id: "product-related", label: { es: "Otros modelos", en: "Other models" } },
    ],
  };
}

export function variantToShowcaseRobot(
  variant: UrESeriesVariantContent,
  hostSlug: string,
  series: "e-series" | "ur-series" | "g-series" = "e-series",
): ShowcaseRobot {
  return {
    slug: hostSlug,
    name: variant.name,
    tagline: variant.subhead,
    overview: variant.intro,
    imageSrc: variant.imageSrc,
    urSeries: series,
    bars: variant.bars,
    badges: variant.badges,
  };
}

export function variantCtaCopy(variant: UrESeriesVariantContent) {
  return {
    title: variant.ctaLabel,
    description: {
      es: "HTL selecciona el modelo, diseña la celda e integra periféricos, formación y soporte post-arranque. Sin precios de lista: cada cotización valida disponibilidad y aplicación.",
      en: "HTL selects the model, designs the cell and integrates peripherals, training and post-startup support. No list prices: each quote validates availability and application.",
    },
    href: {
      es: urQuoteHref("es"),
      en: urQuoteHref("en"),
    },
  };
}

export function urESeriesSearchKeywords(slug: UrPageSlug): string[] {
  const landing = getESeriesLanding(slug);
  if (!landing) return [];
  const variants = [landing.current, landing.predecessor].filter(
    (v): v is UrESeriesVariantContent => Boolean(v),
  );
  const keywords: string[] = [];
  for (const variant of variants) {
    keywords.push(
      variant.name,
      variant.partNumber,
      `P/N ${variant.partNumber}`,
      `PN ${variant.partNumber}`,
      `número de parte ${variant.partNumber}`,
      `part number ${variant.partNumber}`,
      `comprar ${variant.name} México`,
      `buy ${variant.name} Mexico`,
      `${variant.name} ${variant.partNumber}`,
    );
    for (const row of variant.joints) {
      keywords.push(
        `joint ${variant.name} ${row.position.es} ${row.partNumber}`,
        `${row.position.es} ${row.partNumber}`,
      );
    }
  }
  return keywords;
}

export function urESeriesJsonLdGraph(
  slug: string,
  locale: Locale,
): Record<string, unknown>[] {
  const landing = getESeriesLanding(slug);
  if (!landing) return [];
  const hostSlug = slug as UrPageSlug;
  const variants = [landing.current, landing.predecessor].filter(
    (v): v is UrESeriesVariantContent => Boolean(v),
  );
  const url = `${SITE_URL.replace(/\/$/, "")}${urProductPath(hostSlug, locale)}`;

  return variants.map((variant) => ({
    "@context": "https://schema.org",
    "@type": "Product",
    name: `Universal Robots ${variant.name}`,
    description: variant.seoDescription[locale],
    brand: { "@type": "Brand", name: "Universal Robots" },
    model: variant.name,
    sku: variant.partNumber,
    mpn: variant.partNumber,
    image: variant.imageSrc.startsWith("http")
      ? variant.imageSrc
      : `${SITE_URL.replace(/\/$/, "")}${variant.imageSrc}`,
    url: variant.id === landing.current.id ? url : `${url}#${variant.id}`,
  }));
}

export function urESeriesDatasheetHref(
  hostSlug: string,
  variant: UrESeriesVariantContent,
  landing: UrESeriesLandingBundle,
): string | null {
  if (variant.id !== landing.current.id) return null;
  return getUrProductDatasheetHref(hostSlug);
}

export const UR_E_SERIES_HTL_BLOCK = {
  support: {
    es: "HTL proporciona localmente la experiencia, suministro, ingeniería, capacitación, garantías, refacciones y soporte que los clientes esperarían directamente del fabricante. Nuestra participación cubre desde la selección y viabilidad hasta la integración, puesta en marcha y continuidad operativa.",
    en: "HTL locally provides the expertise, supply, engineering, training, warranties, spare parts and support customers would expect from the manufacturer. Our involvement covers selection and feasibility through integration, startup and operational continuity.",
  },
  credentialsHeading: {
    es: "Credenciales",
    en: "Credentials",
  },
  credentials: {
    es: [
      "Global System Integrator de Teradyne Robotics.",
      "Robotiq Expert Partner 2026.",
      "Training Centers autorizados UR y MiR.",
      "Tecnologías colaborativas desde 2016.",
      "Importación de componentes desde 2009.",
    ],
    en: [
      "Teradyne Robotics Global System Integrator.",
      "Robotiq Expert Partner 2026.",
      "Authorized UR and MiR Training Centers.",
      "Collaborative technologies since 2016.",
      "Component importing since 2009.",
    ],
  },
  confidentialityHeading: {
    es: "Confidencialidad",
    en: "Confidentiality",
  },
  confidentiality: {
    es: "HTL protege la información técnica, operativa y comercial de cada proyecto. Los datos, diseños y aprendizajes específicos de una cuenta se mantienen separados de otros clientes.",
    en: "HTL protects the technical, operational and commercial information of each project. Account-specific data, designs and learnings are kept separate from other customers.",
  },
  jointsDisclaimer: {
    es: "Joints principales de referencia. Confirme versión de hardware y número de serie antes de cotizar una refacción.",
    en: "Principal joints for reference. Confirm hardware version and serial number before quoting a spare part.",
  },
  specLegend: {
    es: "Las especificaciones corresponden a información publicada por el fabricante. La capacidad y desempeño finales dependen de la herramienta, carga, centro de gravedad, trayectoria, velocidad, ambiente, layout, top module, análisis de riesgos y configuración de la aplicación.",
    en: "Specifications correspond to manufacturer-published information. Final capacity and performance depend on tool, payload, center of gravity, trajectory, speed, environment, layout, top module, risk assessment and application configuration.",
  },
} as const;
