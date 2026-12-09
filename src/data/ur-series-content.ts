/**
 * Contenido maestro de landings UR-Series
 * (UR8 Long, UR15, UR18, UR20, UR30).
 *
 * Fuente: HTL_Landing_Pages_Portafolio_Colaborativo.md v1.3
 */

import type { Locale } from "@/data/navigation";
import { SITE_URL } from "@/lib/constants";
import { getUrProductDatasheetHref } from "@/lib/ur-product-datasheets";
import { urProductPath, type UrPageSlug } from "@/lib/ur-product-routes";
import {
  htlCanIntegrate,
  joint,
  payloadBar,
  reachBar,
  spec,
  tcpBar,
  type UrESeriesLandingBundle,
  type UrESeriesVariantContent,
} from "@/data/ur-e-series-content";

const UR_S_IMG = "/Resources_Videos_and_Images/UR%20Products/UR%20Series";

export const UR_SERIES_HOST_SLUGS = [
  "ur-ur8-long",
  "ur-ur15",
  "ur-ur18",
  "ur-ur20",
  "ur-ur30",
] as const;

export type UrSeriesHostSlug = (typeof UR_SERIES_HOST_SLUGS)[number];

export const UR8_LONG: UrESeriesVariantContent = {
  id: "ur8-long",
  name: "UR8 Long",
  partNumber: "200624",
  standardConfig: {
    es: "UR8 Long Robot PolyScope 5 3PE TP with 6m cable · P/N 200624",
    en: "UR8 Long Robot PolyScope 5 3PE TP with 6m cable · P/N 200624",
  },
  seoTitle: {
    es: "Universal Robots UR8 Long México | Cobot de 1,750 mm",
    en: "Universal Robots UR8 Long Mexico | 1,750 mm cobot",
  },
  seoDescription: {
    es: "UR8 Long estándar P/N 200624 con PolyScope 5, teach pendant 3PE y cable de 6 m. Alcance de 1,750 mm e integración HTL.",
    en: "Standard UR8 Long P/N 200624 with PolyScope 5, 3PE teach pendant and 6 m cable. 1,750 mm reach with HTL integration.",
  },
  headline: {
    es: "UR8 Long: alcance extendido sin sobredimensionar la carga",
    en: "UR8 Long: extended reach without oversizing payload",
  },
  subhead: {
    es: "UR-Series · 8 kg · 1,750 mm",
    en: "UR-Series · 8 kg · 1,750 mm",
  },
  intro: {
    es: "El UR8 Long combina un alcance de 1,750 mm con una carga nominal de 8 kg, ampliable hasta 10 kg bajo condiciones definidas por el fabricante. Es ideal cuando la aplicación requiere cubrir una zona amplia, acceder a espacios profundos o recorrer piezas largas con herramientas moderadas.",
    en: "The UR8 Long combines 1,750 mm reach with an 8 kg nominal payload, extendable to 10 kg under manufacturer-defined conditions. It is ideal when the application must cover a wide zone, reach deep spaces or travel long parts with moderate tooling.",
  },
  decisiveData: {
    es: "8 kg · hasta 10 kg bajo condiciones definidas · 1,750 mm · 5 m/s",
    en: "8 kg · up to 10 kg under defined conditions · 1,750 mm · 5 m/s",
  },
  ctaLabel: {
    es: "Validar alcance con UR8 Long",
    en: "Validate reach with UR8 Long",
  },
  whenToSelect: {
    es: [
      "La aplicación requiere cubrir una zona amplia.",
      "Se necesita acceder a espacios profundos o recorrer piezas largas.",
      "La carga se mantiene en 8 kg, ampliable hasta 10 kg bajo condiciones del fabricante.",
      "Las herramientas son moderadas respecto al alcance de 1,750 mm.",
    ],
    en: [
      "The application must cover a wide work zone.",
      "Deep access or travel along long parts is required.",
      "Payload stays at 8 kg, extendable to 10 kg under manufacturer conditions.",
      "Tooling is moderate relative to the 1,750 mm reach.",
    ],
  },
  applications: {
    es: "Inspección de piezas grandes, soldadura, visión, manipulación en conveyors, bin picking profundo, alcance dentro de máquinas y procesos lineales.",
    en: "Large-part inspection, welding, vision, conveyor handling, deep bin picking, in-machine reach and linear processes.",
  },
  specs: [
    spec("Carga nominal", "Nominal payload", "8 kg"),
    spec(
      "Capacidad extendida",
      "Extended capacity",
      "Hasta 10 kg, sujeta a condiciones del fabricante",
      "Up to 10 kg, subject to manufacturer conditions",
    ),
    spec("Alcance", "Reach", "1,750 mm"),
    spec("Repetibilidad", "Repeatability", "±0.08 mm"),
    spec("Velocidad TCP máxima", "Maximum TCP speed", "5 m/s"),
    spec("Peso del brazo", "Arm weight", "44.7 kg"),
    spec("Protección", "Protection", "IP65"),
    spec("Número de parte estándar", "Standard part number", "200624"),
  ],
  joints: [
    joint("Wrist 1", "Wrist 1", "200917"),
    joint("Wrist 2", "Wrist 2", "200917"),
    joint("Wrist 3", "Wrist 3", "200918"),
    joint("Elbow", "Elbow", "200919"),
    joint("Shoulder", "Shoulder", "200920"),
    joint("Base", "Base", "200921"),
  ],
  htlIntegration: htlCanIntegrate("UR8 Long"),
  imageSrc: `${UR_S_IMG}/UR8_long.png`,
  bars: [payloadBar(8), reachBar(1750), tcpBar(5)],
  badges: { es: ["UR-Series", "8 kg"], en: ["UR-Series", "8 kg"] },
};

export const UR15: UrESeriesVariantContent = {
  id: "ur15",
  name: "UR15",
  partNumber: "200617",
  standardConfig: {
    es: "UR15 Robot PolyScope 5 3PE TP with 6m cable Multi-language · P/N 200617",
    en: "UR15 Robot PolyScope 5 3PE TP with 6m cable Multi-language · P/N 200617",
  },
  seoTitle: {
    es: "Universal Robots UR15 México | Cobot de alto desempeño",
    en: "Universal Robots UR15 Mexico | High-performance cobot",
  },
  seoDescription: {
    es: "UR15 estándar P/N 200617 con PolyScope 5, teach pendant 3PE y cable de 6 m. Cobot de alto desempeño integrado por HTL.",
    en: "Standard UR15 P/N 200617 with PolyScope 5, 3PE teach pendant and 6 m cable. High-performance cobot integrated by HTL.",
  },
  headline: {
    es: "UR15: alto desempeño para ciclos colaborativos exigentes",
    en: "UR15: high performance for demanding collaborative cycles",
  },
  subhead: {
    es: "UR-Series · 15 kg · 1,300 mm",
    en: "UR-Series · 15 kg · 1,300 mm",
  },
  intro: {
    es: "El UR15 incorpora la nueva arquitectura de Universal Robots para entregar mayor velocidad, rigidez y desempeño en una plataforma compacta. Su carga nominal de 15 kg puede extenderse hasta 17.5 kg bajo condiciones definidas.",
    en: "The UR15 brings Universal Robots' newer architecture for higher speed, stiffness and performance in a compact platform. Its 15 kg nominal payload can extend to 17.5 kg under defined conditions.",
  },
  decisiveData: {
    es: "15 kg · hasta 17.5 kg · 1,300 mm · 5 m/s · IP65",
    en: "15 kg · up to 17.5 kg · 1,300 mm · 5 m/s · IP65",
  },
  ctaLabel: {
    es: "Comparar UR15 y UR12e",
    en: "Compare UR15 and UR12e",
  },
  whenToSelect: {
    es: [
      "Se requiere mayor velocidad, rigidez y desempeño en una plataforma compacta.",
      "La carga nominal es 15 kg, extensible hasta 17.5 kg bajo condiciones definidas.",
      "El alcance de 1,300 mm cubre ciclos colaborativos exigentes.",
      "Para comparar con e-Series de alcance medio, evalúe UR12e.",
    ],
    en: [
      "Higher speed, stiffness and performance are required in a compact platform.",
      "Nominal payload is 15 kg, extendable to 17.5 kg under defined conditions.",
      "1,300 mm reach covers demanding collaborative cycles.",
      "To compare with a medium-reach e-Series, evaluate UR12e.",
    ],
  },
  applications: {
    es: "Machine tending, manipulación rápida, paletizado de cargas moderadas, transferencia de producto, ensamble y estaciones corporativas de alto ciclo.",
    en: "Machine tending, high-speed handling, moderate-load palletizing, product transfer, assembly and high-cycle corporate stations.",
  },
  specs: [
    spec("Carga nominal", "Nominal payload", "15 kg"),
    spec(
      "Capacidad extendida",
      "Extended capacity",
      "Hasta 17.5 kg, sujeta a condiciones del fabricante",
      "Up to 17.5 kg, subject to manufacturer conditions",
    ),
    spec("Alcance", "Reach", "1,300 mm"),
    spec("Repetibilidad", "Repeatability", "±0.05 mm"),
    spec("Velocidad TCP máxima", "Maximum TCP speed", "5 m/s"),
    spec("Peso del brazo", "Arm weight", "40.7 kg"),
    spec("Protección", "Protection", "IP65; Cleanroom Class 4"),
    spec("Número de parte estándar", "Standard part number", "200617"),
  ],
  joints: [
    joint("Wrist 1", "Wrist 1", "200917"),
    joint("Wrist 2", "Wrist 2", "200917"),
    joint("Wrist 3", "Wrist 3", "200918"),
    joint("Elbow", "Elbow", "200919"),
    joint("Shoulder", "Shoulder", "200920"),
    joint("Base", "Base", "200921"),
  ],
  htlIntegration: htlCanIntegrate("UR15"),
  imageSrc: `${UR_S_IMG}/UR15.png`,
  bars: [payloadBar(15), reachBar(1300), tcpBar(5)],
  badges: { es: ["UR-Series", "15 kg"], en: ["UR-Series", "15 kg"] },
};

export const UR18: UrESeriesVariantContent = {
  id: "ur18",
  name: "UR18",
  partNumber: "200648",
  standardConfig: {
    es: "UR18 Robot PolyScope 5 3PE TP with 6m cable · P/N 200648",
    en: "UR18 Robot PolyScope 5 3PE TP with 6m cable · P/N 200648",
  },
  seoTitle: {
    es: "Universal Robots UR18 México | P/N 200648",
    en: "Universal Robots UR18 Mexico | P/N 200648",
  },
  seoDescription: {
    es: "UR18 estándar P/N 200648 con PolyScope 5, teach pendant 3PE y cable de 6 m. Cobot compacto de 18 kg y 950 mm con soporte HTL.",
    en: "Standard UR18 P/N 200648 with PolyScope 5, 3PE teach pendant and 6 m cable. Compact 18 kg cobot with 950 mm reach, supported by HTL.",
  },
  headline: {
    es: "UR18: alta carga útil en un alcance compacto",
    en: "UR18: high payload in a compact reach",
  },
  subhead: {
    es: "UR-Series · 18 kg · 950 mm",
    en: "UR-Series · 18 kg · 950 mm",
  },
  intro: {
    es: "El UR18 combina 18 kg de carga útil con 950 mm de alcance. Su arquitectura compacta es adecuada para herramientas grandes, manipulación de componentes, atornillado de alto torque y empaque donde la capacidad importa más que un alcance extendido.",
    en: "The UR18 combines 18 kg payload with 950 mm reach. Its compact architecture suits large tools, component handling, high-torque screwdriving and packaging where capacity matters more than extended reach.",
  },
  decisiveData: {
    es: "18 kg · 950 mm · ±0.05 mm · 4 m/s",
    en: "18 kg · 950 mm · ±0.05 mm · 4 m/s",
  },
  ctaLabel: { es: "Evaluar UR18", en: "Evaluate UR18" },
  whenToSelect: {
    es: [
      "La capacidad importa más que un alcance extendido.",
      "Se requieren 18 kg de carga útil con 950 mm de alcance.",
      "La estación usa herramientas grandes o atornillado de alto torque.",
      "El proceso incluye manipulación de componentes o empaque en formato compacto.",
    ],
    en: [
      "Capacity matters more than extended reach.",
      "18 kg payload with 950 mm reach is required.",
      "The station uses large tools or high-torque screwdriving.",
      "The process includes component handling or packaging in a compact footprint.",
    ],
  },
  applications: {
    es: "Herramientas grandes, manipulación de componentes, atornillado de alto torque y empaque.",
    en: "Large tools, component handling, high-torque screwdriving and packaging.",
  },
  specs: [
    spec("Carga útil máxima", "Maximum payload", "18 kg"),
    spec("Alcance", "Reach", "950 mm"),
    spec("Repetibilidad", "Repeatability", "±0.05 mm"),
    spec("Velocidad TCP máxima", "Maximum TCP speed", "4 m/s"),
    spec("Peso del brazo", "Arm weight", "39.2 kg"),
    spec("Huella", "Footprint", "Ø 204 mm"),
    spec("Protección", "Protection", "IP65; Cleanroom Class 4"),
    spec("Número de parte estándar", "Standard part number", "200648"),
  ],
  joints: [
    joint("Wrist 1", "Wrist 1", "200917"),
    joint("Wrist 2", "Wrist 2", "200917"),
    joint("Wrist 3", "Wrist 3", "200918"),
    joint("Elbow", "Elbow", "200919"),
    joint("Shoulder", "Shoulder", "200920"),
    joint("Base", "Base", "200921"),
  ],
  htlIntegration: htlCanIntegrate("UR18"),
  imageSrc: `${UR_S_IMG}/UR18.png`,
  bars: [payloadBar(18), reachBar(950), tcpBar(4)],
  badges: { es: ["UR-Series", "18 kg"], en: ["UR-Series", "18 kg"] },
};

export const UR20: UrESeriesVariantContent = {
  id: "ur20",
  name: "UR20",
  partNumber: "200520",
  standardConfig: {
    es: "UR20 Robot PolyScope 5 3PE TP with 6m cable · P/N 200520",
    en: "UR20 Robot PolyScope 5 3PE TP with 6m cable · P/N 200520",
  },
  seoTitle: {
    es: "Universal Robots UR20 México | Paletizado y largo alcance",
    en: "Universal Robots UR20 Mexico | Palletizing and long reach",
  },
  seoDescription: {
    es: "UR20 estándar P/N 200520 con PolyScope 5, teach pendant 3PE y cable de 6 m. Cobot de largo alcance integrado y respaldado por HTL.",
    en: "Standard UR20 P/N 200520 with PolyScope 5, 3PE teach pendant and 6 m cable. Long-reach cobot integrated and supported by HTL.",
  },
  headline: {
    es: "UR20: largo alcance y capacidad para paletizado colaborativo",
    en: "UR20: long reach and capacity for collaborative palletizing",
  },
  subhead: {
    es: "UR-Series · 20 kg · 1,750 mm",
    en: "UR-Series · 20 kg · 1,750 mm",
  },
  intro: {
    es: "El UR20 combina 1,750 mm de alcance con 20 kg de carga nominal y capacidad de hasta 25 kg bajo condiciones definidas por Universal Robots. Es la plataforma principal de HTL para paletizado, manipulación de fin de línea y aplicaciones que necesitan cubrir grandes volúmenes de trabajo.",
    en: "The UR20 combines 1,750 mm reach with 20 kg nominal payload and capacity up to 25 kg under Universal Robots-defined conditions. It is HTL's primary platform for palletizing, end-of-line handling and applications that must cover large work volumes.",
  },
  decisiveData: {
    es: "20 kg · hasta 25 kg · 1,750 mm · 5 m/s · IP65",
    en: "20 kg · up to 25 kg · 1,750 mm · 5 m/s · IP65",
  },
  ctaLabel: {
    es: "Evaluar paletizado con UR20",
    en: "Evaluate palletizing with UR20",
  },
  whenToSelect: {
    es: [
      "El proceso es paletizado, manipulación de fin de línea o un gran volumen de trabajo.",
      "Se requieren 1,750 mm de alcance con 20 kg nominal y hasta 25 kg bajo condiciones definidas.",
      "HTL lo usa como plataforma principal para paletizado colaborativo.",
      "Hay que atender múltiples posiciones, machine tending o piezas grandes.",
    ],
    en: [
      "The process is palletizing, end-of-line handling or a large work volume.",
      "1,750 mm reach is required, with 20 kg nominal and up to 25 kg under defined conditions.",
      "HTL uses it as the primary platform for collaborative palletizing.",
      "Multiple positions, machine tending or large parts must be covered.",
    ],
  },
  applications: {
    es: "Paletizado, despaletizado, machine tending, manipulación de piezas grandes, empaque, soldadura y atención de múltiples posiciones.",
    en: "Palletizing, depalletizing, machine tending, large-part handling, packaging, welding and multi-position tending.",
  },
  specs: [
    spec("Carga nominal", "Nominal payload", "20 kg"),
    spec(
      "Capacidad extendida",
      "Extended capacity",
      "Hasta 25 kg, sujeta a condiciones del fabricante",
      "Up to 25 kg, subject to manufacturer conditions",
    ),
    spec("Alcance", "Reach", "1,750 mm"),
    spec("Repetibilidad", "Repeatability", "±0.1 mm"),
    spec("Velocidad TCP máxima", "Maximum TCP speed", "5 m/s"),
    spec("Peso del brazo", "Arm weight", "64 kg"),
    spec("Protección", "Protection", "IP65; Cleanroom Class 4"),
    spec("Número de parte estándar", "Standard part number", "200520"),
  ],
  joints: [
    joint("Wrist 1", "Wrist 1", "200992"),
    joint("Wrist 2", "Wrist 2", "200992"),
    joint("Wrist 3", "Wrist 3", "200993"),
    joint("Elbow", "Elbow", "200994"),
    joint("Shoulder", "Shoulder", "200995"),
    joint("Base", "Base", "200996"),
  ],
  htlIntegration: htlCanIntegrate("UR20"),
  relatedSolutions: {
    es: "Soluciones HTL relacionadas: HTL CoPallet, paletizadores con Robotiq PE Series, EOAT de vacío, conveyors compatibles, doble zona de tarima y paquetes de continuidad operativa.",
    en: "Related HTL solutions: HTL CoPallet, palletizers with Robotiq PE Series, vacuum EOAT, compatible conveyors, dual pallet zones and operational-continuity packages.",
  },
  imageSrc: `${UR_S_IMG}/UR20.png`,
  bars: [payloadBar(20), reachBar(1750), tcpBar(5)],
  badges: { es: ["UR-Series", "20 kg"], en: ["UR-Series", "20 kg"] },
};

export const UR30: UrESeriesVariantContent = {
  id: "ur30",
  name: "UR30",
  partNumber: "200089",
  standardConfig: {
    es: "UR30 Robot PolyScope 5 3PE TP with 6m cable · P/N 200089",
    en: "UR30 Robot PolyScope 5 3PE TP with 6m cable · P/N 200089",
  },
  seoTitle: {
    es: "Universal Robots UR30 México | Cobot de hasta 35 kg",
    en: "Universal Robots UR30 Mexico | Cobot up to 35 kg",
  },
  seoDescription: {
    es: "UR30 estándar P/N 200089 con PolyScope 5, teach pendant 3PE y cable de 6 m. Cobot de alta carga integrado y respaldado por HTL.",
    en: "Standard UR30 P/N 200089 with PolyScope 5, 3PE teach pendant and 6 m cable. High-payload cobot integrated and supported by HTL.",
  },
  headline: {
    es: "UR30: potencia colaborativa para cargas y herramientas pesadas",
    en: "UR30: collaborative power for heavy loads and tools",
  },
  subhead: {
    es: "UR-Series · 30 kg · 1,300 mm",
    en: "UR-Series · 30 kg · 1,300 mm",
  },
  intro: {
    es: "El UR30 ofrece 30 kg de carga nominal y hasta 35 kg bajo condiciones definidas, dentro de un alcance de 1,300 mm. Está orientado a manipulación pesada, atención de máquinas con múltiples grippers y procesos que demandan alto torque.",
    en: "The UR30 delivers 30 kg nominal payload and up to 35 kg under defined conditions, within 1,300 mm reach. It is aimed at heavy handling, machine tending with multiple grippers and processes that demand high torque.",
  },
  decisiveData: {
    es: "30 kg · hasta 35 kg · 1,300 mm · 4 m/s · IP65",
    en: "30 kg · up to 35 kg · 1,300 mm · 4 m/s · IP65",
  },
  ctaLabel: { es: "Cotizar UR30", en: "Quote UR30" },
  whenToSelect: {
    es: [
      "La aplicación es manipulación pesada o un proceso que demanda alto torque.",
      "Se requieren 30 kg nominal y hasta 35 kg bajo condiciones definidas.",
      "El alcance de 1,300 mm es suficiente para la estación.",
      "Hay atención de máquinas con múltiples grippers o transferencia de herramentales.",
    ],
    en: [
      "The application is heavy handling or a process that demands high torque.",
      "30 kg nominal payload is required, up to 35 kg under defined conditions.",
      "1,300 mm reach is enough for the station.",
      "Machine tending with multiple grippers or tooling transfer is involved.",
    ],
  },
  applications: {
    es: "Machine tending, manejo de piezas pesadas, atornillado de alto torque, paletizado, transferencia de herramentales y ensamble industrial.",
    en: "Machine tending, heavy-part handling, high-torque screwdriving, palletizing, tooling transfer and industrial assembly.",
  },
  specs: [
    spec("Carga nominal", "Nominal payload", "30 kg"),
    spec(
      "Capacidad extendida",
      "Extended capacity",
      "Hasta 35 kg, sujeta a condiciones del fabricante",
      "Up to 35 kg, subject to manufacturer conditions",
    ),
    spec("Alcance", "Reach", "1,300 mm"),
    spec("Repetibilidad", "Repeatability", "±0.1 mm"),
    spec("Velocidad TCP máxima", "Maximum TCP speed", "4 m/s"),
    spec("Peso del brazo", "Arm weight", "63.5 kg"),
    spec("Protección", "Protection", "IP65; Cleanroom Class 4"),
    spec("Número de parte estándar", "Standard part number", "200089"),
  ],
  joints: [
    joint("Wrist 1", "Wrist 1", "200992"),
    joint("Wrist 2", "Wrist 2", "200992"),
    joint("Wrist 3", "Wrist 3", "200993"),
    joint("Elbow", "Elbow", "200994"),
    joint("Shoulder", "Shoulder", "200995"),
    joint("Base", "Base", "200996"),
  ],
  htlIntegration: htlCanIntegrate("UR30"),
  imageSrc: `${UR_S_IMG}/UR30.png`,
  bars: [payloadBar(30), reachBar(1300), tcpBar(4)],
  badges: { es: ["UR-Series", "30 kg"], en: ["UR-Series", "30 kg"] },
};

export const UR_SERIES_LANDINGS: Record<UrSeriesHostSlug, UrESeriesLandingBundle> =
  {
    "ur-ur8-long": { current: UR8_LONG },
    "ur-ur15": { current: UR15 },
    "ur-ur18": { current: UR18 },
    "ur-ur20": { current: UR20 },
    "ur-ur30": { current: UR30 },
  };

export function isUrSeriesHostSlug(slug: string): slug is UrSeriesHostSlug {
  return (UR_SERIES_HOST_SLUGS as readonly string[]).includes(slug);
}

export function getUrSeriesLanding(slug: string): UrESeriesLandingBundle | null {
  if (!isUrSeriesHostSlug(slug)) return null;
  return UR_SERIES_LANDINGS[slug];
}

function landingKeywords(landing: UrESeriesLandingBundle): string[] {
  const keywords: string[] = [];
  const variants = [landing.current, landing.predecessor].filter(
    (v): v is UrESeriesVariantContent => Boolean(v),
  );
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

export function urSeriesSearchKeywords(slug: UrPageSlug): string[] {
  const landing = getUrSeriesLanding(slug);
  if (!landing) return [];
  return landingKeywords(landing);
}

export function urSeriesJsonLdGraph(
  slug: string,
  locale: Locale,
): Record<string, unknown>[] {
  const landing = getUrSeriesLanding(slug);
  if (!landing) return [];
  const hostSlug = slug as UrPageSlug;
  const url = `${SITE_URL.replace(/\/$/, "")}${urProductPath(hostSlug, locale)}`;
  const variant = landing.current;
  return [
    {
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
      url,
    },
  ];
}

export function urSeriesDatasheetHref(hostSlug: string): string | null {
  return getUrProductDatasheetHref(hostSlug);
}
