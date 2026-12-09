/**
 * Landings g-Series (UR10g-1750, UR17g-1300, UR18g-950).
 * Especificaciones: fichas oficiales Universal Robots y brochure Gen 7, septiembre 2026.
 */

import type { Locale } from "@/data/navigation";
import { SITE_URL } from "@/lib/constants";
import { getUrProductDatasheetHref } from "@/lib/ur-product-datasheets";
import { urProductPath, type UrPageSlug } from "@/lib/ur-product-routes";
import {
  htlCanIntegrate,
  payloadBar,
  reachBar,
  spec,
  tcpBar,
  type UrESeriesLandingBundle,
  type UrESeriesVariantContent,
  type UrSpecRow,
} from "@/data/ur-e-series-content";

const UR_G_IMG = "/Resources_Videos_and_Images/UR%20Products/G%20Series";

export const UR_G_SERIES_HOST_SLUGS = [
  "ur-ur10g-1750",
  "ur-ur17g-1300",
  "ur-ur18g-950",
] as const;

export type UrGSeriesHostSlug = (typeof UR_G_SERIES_HOST_SLUGS)[number];

const PLATFORM_NOTE = {
  es: "Plataforma Gen 7. La carga ampliada depende de pieza, herramienta, centro de gravedad y curva de carga. La velocidad depende de la trayectoria y de la evaluación de riesgos.",
  en: "Gen 7 platform. Extended payload depends on part, tool, center of gravity and the load curve. Speed depends on the trajectory and the risk assessment.",
} as const;

function platformSpecs(): UrSpecRow[] {
  return [
    spec("Protección", "Protection", "IP65"),
    spec("Huella", "Footprint", "Ø 204 mm"),
    spec("Ethernet en la brida", "Flange Ethernet", "1 Gb"),
    spec(
      "Alimentación en la brida",
      "Flange power",
      "24 / 48 V · 3 A continuos · 5 A de pico",
      "24 / 48 V · 3 A continuous · 5 A peak",
    ),
    spec(
      "Sensor de fuerza-par",
      "Force-torque sensor",
      "En la brida",
      "At the tool flange",
    ),
    spec(
      "Anillo LED",
      "LED ring",
      "Estado en la base",
      "Status at the base",
    ),
    spec("Grados de libertad", "Degrees of freedom", "6 articulaciones rotativas", "6 rotating joints"),
    spec(
      "Interfaz mecánica",
      "Mechanical interface",
      "EN ISO-9409-1-50-4-M6",
    ),
    spec("Consumo moderado", "Moderate power consumption", "350 W"),
    spec("Ruido", "Noise", "< 55 dB(A)"),
    spec(
      "Cumplimiento",
      "Compliance",
      "TÜV: EN ISO 13849-1, EN ISO 10218-1, UL1740",
    ),
  ];
}

function gVariant(
  fields: Pick<
    UrESeriesVariantContent,
    | "id"
    | "name"
    | "seoTitle"
    | "seoDescription"
    | "headline"
    | "subhead"
    | "intro"
    | "decisiveData"
    | "ctaLabel"
    | "whenToSelect"
    | "applications"
    | "imageSrc"
    | "bars"
    | "badges"
  > & { specs: UrSpecRow[] },
): UrESeriesVariantContent {
  return {
    ...fields,
    partNumber: fields.name,
    standardConfig: {
      es: `${fields.name} · PolyScope X · plataforma Gen 7`,
      en: `${fields.name} · PolyScope X · Gen 7 platform`,
    },
    specs: [...fields.specs, ...platformSpecs()],
    joints: [],
    htlIntegration: htlCanIntegrate(fields.name),
    availabilityNote: PLATFORM_NOTE,
  };
}

export const UR10G_1750: UrESeriesVariantContent = gVariant({
  id: "ur10g-1750",
  name: "UR10g-1750",
  seoTitle: {
    es: "Universal Robots UR10g-1750 México | g-Series 1,750 mm",
    en: "Universal Robots UR10g-1750 Mexico | g-Series 1,750 mm",
  },
  seoDescription: {
    es: "UR10g-1750 de la g-Series: 8 kg de carga útil, hasta 10 kg ampliados, alcance de 1,750 mm y 5 m/s. Integración HTL con PolyScope X.",
    en: "g-Series UR10g-1750: 8 kg payload, up to 10 kg extended, 1,750 mm reach and 5 m/s. HTL integration with PolyScope X.",
  },
  headline: {
    es: "UR10g-1750: mayor alcance de la g-Series",
    en: "UR10g-1750: the longest reach in the g-Series",
  },
  subhead: {
    es: "g-Series · 8 kg · hasta 10 kg · 1,750 mm",
    en: "g-Series · 8 kg · up to 10 kg · 1,750 mm",
  },
  intro: {
    es: "El UR10g-1750 conserva el movimiento lineal preciso y la aceleración del UR8 Long, y suma una brida con Ethernet de 1 Gb y 24/48 V, 3 A continuos, para integrar cámara y sensores sin cableado externo. Su carga útil es de 8 kg, ampliable hasta 10 kg bajo condiciones del fabricante, con 1,750 mm de alcance.",
    en: "The UR10g-1750 keeps the precise linear motion and acceleration of the UR8 Long, and adds a flange with 1 Gb Ethernet and 24/48 V, 3 A continuous, so cameras and sensors connect without external cabling. Payload is 8 kg, extendable to 10 kg under manufacturer conditions, with 1,750 mm of reach.",
  },
  decisiveData: {
    es: "8 kg · hasta 10 kg · 1,750 mm · 5 m/s · ±0.08 mm",
    en: "8 kg · up to 10 kg · 1,750 mm · 5 m/s · ±0.08 mm",
  },
  ctaLabel: {
    es: "Validar alcance con UR10g-1750",
    en: "Validate reach with UR10g-1750",
  },
  whenToSelect: {
    es: [
      "La aplicación necesita el mayor alcance de la familia: 1,750 mm.",
      "La carga útil se mantiene en 8 kg, ampliable hasta 10 kg.",
      "Cámara, visión o sensores deben alimentarse y comunicar desde la brida.",
      "El proceso pide hasta 5 m/s de velocidad TCP, según trayectoria y riesgos.",
    ],
    en: [
      "The application needs the family's longest reach: 1,750 mm.",
      "Payload stays at 8 kg, extendable to 10 kg.",
      "A camera, vision or sensors must be powered and networked from the flange.",
      "The process calls for up to 5 m/s TCP speed, depending on trajectory and risk.",
    ],
  },
  applications: {
    es: "Inspección de piezas grandes, soldadura, visión, manipulación en conveyors, alcance dentro de máquina y procesos que recorren zonas amplias.",
    en: "Large-part inspection, welding, vision, conveyor handling, in-machine reach and processes that travel wide zones.",
  },
  specs: [
    spec("Carga útil", "Payload", "8 kg"),
    spec(
      "Carga ampliada",
      "Extended payload",
      "Hasta 10 kg, sujeta a condiciones del fabricante",
      "Up to 10 kg, subject to manufacturer conditions",
    ),
    spec("Alcance", "Reach", "1,750 mm"),
    spec("Repetibilidad", "Repeatability", "±0.08 mm"),
    spec("Velocidad TCP máxima", "Maximum TCP speed", "5 m/s"),
    spec("Peso del brazo", "Arm weight", "44.7 kg"),
  ],
  imageSrc: `${UR_G_IMG}/UR10g-1750.png`,
  bars: [payloadBar(8), reachBar(1750), tcpBar(5)],
  badges: { es: ["g-Series", "8 kg"], en: ["g-Series", "8 kg"] },
});

export const UR17G_1300: UrESeriesVariantContent = gVariant({
  id: "ur17g-1300",
  name: "UR17g-1300",
  seoTitle: {
    es: "Universal Robots UR17g-1300 México | g-Series 17.5 kg",
    en: "Universal Robots UR17g-1300 Mexico | g-Series 17.5 kg",
  },
  seoDescription: {
    es: "UR17g-1300 de la g-Series: 15 kg de carga útil, hasta 17.5 kg ampliados, alcance de 1,300 mm y 5 m/s. Integración HTL con PolyScope X.",
    en: "g-Series UR17g-1300: 15 kg payload, up to 17.5 kg extended, 1,300 mm reach and 5 m/s. HTL integration with PolyScope X.",
  },
  headline: {
    es: "UR17g-1300: alcance y capacidad en un formato ligero",
    en: "UR17g-1300: reach and capacity in a light format",
  },
  subhead: {
    es: "g-Series · 15 kg · hasta 17.5 kg · 1,300 mm",
    en: "g-Series · 15 kg · up to 17.5 kg · 1,300 mm",
  },
  intro: {
    es: "El UR17g-1300 equilibra alcance y carga: 15 kg útiles, ampliables hasta 17.5 kg, 1,300 mm y 5 m/s, en un brazo de 40.7 kg. La brida Gen 7 lleva Ethernet de 1 Gb y 24/48 V, 3 A continuos, para visión y herramientas de mayor potencia.",
    en: "The UR17g-1300 balances reach and payload: 15 kg, extendable to 17.5 kg, 1,300 mm and 5 m/s, in a 40.7 kg arm. The Gen 7 flange carries 1 Gb Ethernet and 24/48 V, 3 A continuous, for vision and higher-power tools.",
  },
  decisiveData: {
    es: "15 kg · hasta 17.5 kg · 1,300 mm · 5 m/s · ±0.05 mm",
    en: "15 kg · up to 17.5 kg · 1,300 mm · 5 m/s · ±0.05 mm",
  },
  ctaLabel: {
    es: "Validar capacidad con UR17g-1300",
    en: "Validate capacity with UR17g-1300",
  },
  whenToSelect: {
    es: [
      "La celda necesita más carga que el UR10g sin pasar al formato corto del UR18g.",
      "La carga útil es de 15 kg, ampliable hasta 17.5 kg.",
      "El alcance de 1,300 mm cubre la estación y el ciclo pide hasta 5 m/s.",
      "La repetibilidad requerida es de ±0.05 mm.",
    ],
    en: [
      "The cell needs more payload than the UR10g without moving to the short UR18g format.",
      "Payload is 15 kg, extendable to 17.5 kg.",
      "1,300 mm reach covers the station and the cycle calls for up to 5 m/s.",
      "The required repeatability is ±0.05 mm.",
    ],
  },
  applications: {
    es: "Paletizado medio, alimentación de máquinas, montaje, manipulación y celdas donde el ciclo se aprieta al crecer la complejidad de la tarea.",
    en: "Mid-range palletizing, machine tending, assembly, handling and cells where cycle time tightens as the task grows more complex.",
  },
  specs: [
    spec("Carga útil", "Payload", "15 kg"),
    spec(
      "Carga ampliada",
      "Extended payload",
      "Hasta 17.5 kg, sujeta a condiciones del fabricante",
      "Up to 17.5 kg, subject to manufacturer conditions",
    ),
    spec("Alcance", "Reach", "1,300 mm"),
    spec("Repetibilidad", "Repeatability", "±0.05 mm"),
    spec("Velocidad TCP máxima", "Maximum TCP speed", "5 m/s"),
    spec("Peso del brazo", "Arm weight", "40.7 kg"),
  ],
  imageSrc: `${UR_G_IMG}/UR17g-1300.png`,
  bars: [payloadBar(15), reachBar(1300), tcpBar(5)],
  badges: { es: ["g-Series", "15 kg"], en: ["g-Series", "15 kg"] },
});

export const UR18G_950: UrESeriesVariantContent = gVariant({
  id: "ur18g-950",
  name: "UR18g-950",
  seoTitle: {
    es: "Universal Robots UR18g-950 México | g-Series 18 kg",
    en: "Universal Robots UR18g-950 Mexico | g-Series 18 kg",
  },
  seoDescription: {
    es: "UR18g-950 de la g-Series: 18 kg de carga útil, hasta 19 kg ampliados, alcance de 950 mm y 4 m/s. Integración HTL con PolyScope X.",
    en: "g-Series UR18g-950: 18 kg payload, up to 19 kg extended, 950 mm reach and 4 m/s. HTL integration with PolyScope X.",
  },
  headline: {
    es: "UR18g-950: carga pesada en formato compacto",
    en: "UR18g-950: heavy payload in a compact format",
  },
  subhead: {
    es: "g-Series · 18 kg · hasta 19 kg · 950 mm",
    en: "g-Series · 18 kg · up to 19 kg · 950 mm",
  },
  intro: {
    es: "El UR18g-950 concentra 18 kg de carga, ampliables hasta 19 kg bajo condiciones del fabricante, en 950 mm de alcance y un brazo de 39.2 kg, con velocidad TCP de hasta 4 m/s. Sirve para pick-and-place de ciclo corto y para montaje en pórticos, con Ethernet de 1 Gb y 24/48 V en la brida.",
    en: "The UR18g-950 puts 18 kg of payload, extendable to 19 kg under manufacturer conditions, into 950 mm of reach and a 39.2 kg arm, with TCP speed up to 4 m/s. It fits short-cycle pick-and-place and gantry mounting, with 1 Gb Ethernet and 24/48 V at the flange.",
  },
  decisiveData: {
    es: "18 kg · hasta 19 kg · 950 mm · 4 m/s · ±0.05 mm",
    en: "18 kg · up to 19 kg · 950 mm · 4 m/s · ±0.05 mm",
  },
  ctaLabel: {
    es: "Validar carga con UR18g-950",
    en: "Validate payload with UR18g-950",
  },
  whenToSelect: {
    es: [
      "La prioridad es carga: 18 kg, ampliables hasta 19 kg, en el formato más corto de la g-Series.",
      "El alcance de 950 mm basta para la estación.",
      "El ciclo de pick-and-place pide hasta 4 m/s.",
      "El brazo debe poder montarse en un pórtico estándar.",
    ],
    en: [
      "Payload is the priority: 18 kg, extendable to 19 kg, in the shortest g-Series format.",
      "950 mm of reach is enough for the station.",
      "The pick-and-place cycle calls for up to 4 m/s.",
      "The arm must mount on a standard gantry.",
    ],
  },
  applications: {
    es: "Pick-and-place de ciclo corto, manipulación de piezas pesadas, alimentación de máquinas y montaje con herramientas de mayor masa.",
    en: "Short-cycle pick-and-place, heavy-part handling, machine tending and assembly with higher-mass tooling.",
  },
  specs: [
    spec("Carga útil", "Payload", "18 kg"),
    spec(
      "Carga ampliada",
      "Extended payload",
      "Hasta 19 kg, sujeta a condiciones del fabricante",
      "Up to 19 kg, subject to manufacturer conditions",
    ),
    spec("Alcance", "Reach", "950 mm"),
    spec("Repetibilidad", "Repeatability", "±0.05 mm"),
    spec("Velocidad TCP máxima", "Maximum TCP speed", "4 m/s"),
    spec("Peso del brazo", "Arm weight", "39.2 kg"),
  ],
  imageSrc: `${UR_G_IMG}/UR18g-950.png`,
  bars: [payloadBar(18), reachBar(950), tcpBar(4)],
  badges: { es: ["g-Series", "18 kg"], en: ["g-Series", "18 kg"] },
});

export const UR_G_SERIES_LANDINGS: Record<
  UrGSeriesHostSlug,
  UrESeriesLandingBundle
> = {
  "ur-ur10g-1750": { current: UR10G_1750 },
  "ur-ur17g-1300": { current: UR17G_1300 },
  "ur-ur18g-950": { current: UR18G_950 },
};

export function isUrGSeriesHostSlug(slug: string): slug is UrGSeriesHostSlug {
  return (UR_G_SERIES_HOST_SLUGS as readonly string[]).includes(slug);
}

export function getUrGSeriesLanding(
  slug: string,
): UrESeriesLandingBundle | null {
  if (!isUrGSeriesHostSlug(slug)) return null;
  return UR_G_SERIES_LANDINGS[slug];
}

export function urGSeriesSearchKeywords(slug: UrPageSlug): string[] {
  const landing = getUrGSeriesLanding(slug);
  if (!landing) return [];
  const variant = landing.current;
  return [
    variant.name,
    "g-series",
    "g series",
    "gen 7",
    "polyscope x",
    `comprar ${variant.name} México`,
    `buy ${variant.name} Mexico`,
  ];
}

export function urGSeriesJsonLdGraph(
  slug: string,
  locale: Locale,
): Record<string, unknown>[] {
  const landing = getUrGSeriesLanding(slug);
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
      image: `${SITE_URL.replace(/\/$/, "")}${variant.imageSrc}`,
      url,
    },
  ];
}

export function urGSeriesDatasheetHref(hostSlug: string): string | null {
  return getUrProductDatasheetHref(hostSlug);
}
