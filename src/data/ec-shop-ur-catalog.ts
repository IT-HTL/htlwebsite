import type { EcShopProduct, EcUrSeriesId } from "@/data/ec-shop-types";

type UrMetrics = NonNullable<EcShopProduct["urMetrics"]>;

const UR_BASE = "/Resources_Videos_and_Images/UR%20Products";

function urImage(
  seriesFolder: "E%20Series" | "UR%20Series" | "G%20Series",
  file: string,
) {
  return `${UR_BASE}/${seriesFolder}/${encodeURIComponent(file)}`;
}

const eSeriesApplications = {
  es: [
    "Paletizado",
    "Alimentación de máquinas",
    "Soldadura",
    "Inspección de calidad",
    "Montaje",
    "Dispensación",
    "Acabado",
    "Manipulación",
    "Eliminación de material",
  ],
  en: [
    "Palletizing",
    "Machine tending",
    "Welding",
    "Quality inspection",
    "Assembly",
    "Dispensing",
    "Finishing",
    "Material handling",
    "Material removal",
  ],
} as const;

const eSeriesAdvantages = {
  es: [
    "Probado y confiable",
    "Incluyen autocalibración",
    "Capacidades de montaje omnidireccional",
    "Maximización de tiempos de operación",
    "Rendimiento constante y tiempo de inactividad mínimo",
    "Flexibilidad sin igual",
  ],
  en: [
    "Proven and reliable",
    "Built-in self-calibration",
    "Omnidirectional mounting capabilities",
    "Maximized uptime",
    "Consistent performance with minimal downtime",
    "Unmatched flexibility",
  ],
} as const;

const urSeriesApplications = {
  es: [
    "Paletizado",
    "Alimentación de máquinas",
    "Soldadura",
    "Inspección de calidad",
    "Montaje",
    "Dispensación",
    "Acabado",
    "Manipulación de material",
    "Eliminación de material",
  ],
  en: [
    "Palletizing",
    "Machine tending",
    "Welding",
    "Quality inspection",
    "Assembly",
    "Dispensing",
    "Finishing",
    "Material handling",
    "Material removal",
  ],
} as const;

const gSeriesApplications = {
  es: [
    "Paletizado",
    "Alimentación de máquinas",
    "Soldadura",
    "Inspección y visión",
    "Montaje",
    "Pick-and-place",
    "Manipulación",
  ],
  en: [
    "Palletizing",
    "Machine tending",
    "Welding",
    "Inspection and vision",
    "Assembly",
    "Pick-and-place",
    "Material handling",
  ],
} as const;

const gSeriesAdvantages = {
  es: [
    "Ethernet de 1 Gb y 24/48 V en la brida",
    "Protección IP65",
    "PolyScope X con APIs abiertas y SDK",
    "Sensor de fuerza-par y anillo LED de estado",
    "Plataforma Gen 7",
  ],
  en: [
    "1 Gb Ethernet and 24/48 V at the tool flange",
    "IP65 protection",
    "PolyScope X with open APIs and SDK",
    "Force-torque sensor and status LED ring",
    "Gen 7 platform",
  ],
} as const;

const urSeriesAdvantages = {
  es: [
    "Levanta cargas útiles más pesadas más rápido",
    "Certificaciones IP65 y Clean Room",
    "Robusto y flexible",
    "Funciones compatibles con la colaboración",
  ],
  en: [
    "Lifts heavier payloads faster",
    "IP65 and Clean Room certifications",
    "Robust and flexible",
    "Collaboration-ready features",
  ],
} as const;

function urCobot(
  id: string,
  model: string,
  series: EcUrSeriesId,
  imageFile: string,
  seriesFolder: "E%20Series" | "UR%20Series" | "G%20Series",
  name: EcShopProduct["name"],
  summary: EcShopProduct["summary"],
  specs: EcShopProduct["specs"],
  metrics: UrMetrics,
): EcShopProduct {
  return {
    id,
    sku: `HTL-UR-${model.toUpperCase().replace(/\s+/g, "-")}`,
    mpn: model,
    brand: "Universal Robots",
    name,
    summary,
    category: "cobots",
    stock: "quote",
    leadTimeDays: 21,
    minQty: 1,
    unit: { es: "unidad", en: "unit" },
    specs,
    urMetrics: metrics,
    tags: ["ur", "cobot", series, model.toLowerCase()],
    imageSrc: urImage(seriesFolder, imageFile),
    urSeries: series,
    applications:
      series === "e-series"
        ? eSeriesApplications
        : series === "g-series"
          ? gSeriesApplications
          : urSeriesApplications,
    advantages:
      series === "e-series"
        ? eSeriesAdvantages
        : series === "g-series"
          ? gSeriesAdvantages
          : urSeriesAdvantages,
  };
}

/** Cobots UR — catálogo marketplace (no enlazado a páginas UR del sitio). */
export const ecUrShopCatalog: readonly EcShopProduct[] = [
  urCobot(
    "ur-ur3e",
    "UR3e",
    "e-series",
    "UR3e.png",
    "E%20Series",
    {
      es: "Cobot colaborativo UR3e",
      en: "UR3e collaborative robot",
    },
    {
      es: "Compacto para celdas pequeñas y montaje de precisión.",
      en: "Compact cell fit for precision assembly.",
    },
    [
      { label: { es: "Carga", en: "Payload" }, value: "3 kg / 6.6 lbs" },
      { label: { es: "Alcance", en: "Reach" }, value: "500 mm / 19.7 in" },
      { label: { es: "Velocidad TCP máx.", en: "Max TCP speed" }, value: "3 m/s" },
      { label: { es: "Espacio ocupado", en: "Footprint" }, value: "Ø 128 mm" },
      { label: { es: "Peso", en: "Weight" }, value: "11.2 kg / 24.7 lbs" },
    ],
    { reachMm: 500, payloadKg: 3, tcpMps: 3 },
  ),
  urCobot(
    "ur-ur7e",
    "UR7e",
    "e-series",
    "UR7e.png",
    "E%20Series",
    {
      es: "Cobot colaborativo UR7e",
      en: "UR7e collaborative robot",
    },
    {
      es: "Equilibrio entre alcance y carga para automatización flexible.",
      en: "Balanced reach and payload for flexible automation.",
    },
    [
      { label: { es: "Carga", en: "Payload" }, value: "7.5 kg / 16 lbs" },
      { label: { es: "Alcance", en: "Reach" }, value: "850 mm / 33.5 in" },
      { label: { es: "Velocidad TCP máx.", en: "Max TCP speed" }, value: "4 m/s" },
      { label: { es: "Espacio ocupado", en: "Footprint" }, value: "Ø 151 mm" },
      { label: { es: "Peso", en: "Weight" }, value: "20.6 kg / 45.4 lbs" },
    ],
    { reachMm: 850, payloadKg: 7.5, tcpMps: 4 },
  ),
  urCobot(
    "ur-ur12e",
    "UR12e",
    "e-series",
    "UR12e.png",
    "E%20Series",
    {
      es: "Cobot colaborativo UR12e",
      en: "UR12e collaborative robot",
    },
    {
      es: "Alto alcance para paletizado y manipulación en línea.",
      en: "Long reach for palletizing and in-line handling.",
    },
    [
      { label: { es: "Carga", en: "Payload" }, value: "12.5 kg / 27.5 lbs" },
      { label: { es: "Alcance", en: "Reach" }, value: "1,300 mm / 51.2 in" },
      { label: { es: "Velocidad TCP máx.", en: "Max TCP speed" }, value: "4 m/s" },
      { label: { es: "Espacio ocupado", en: "Footprint" }, value: "Ø 190 mm" },
      { label: { es: "Peso", en: "Weight" }, value: "33.5 kg / 73.9 lbs" },
    ],
    { reachMm: 1300, payloadKg: 12.5, tcpMps: 4 },
  ),
  urCobot(
    "ur-ur16e",
    "UR16e",
    "e-series",
    "UR16e.png",
    "E%20Series",
    {
      es: "Cobot colaborativo UR16e",
      en: "UR16e collaborative robot",
    },
    {
      es: "Máxima carga de la e-Series para procesos exigentes.",
      en: "Highest e-Series payload for demanding processes.",
    },
    [
      { label: { es: "Carga", en: "Payload" }, value: "16 kg / 35.3 lbs" },
      { label: { es: "Alcance", en: "Reach" }, value: "900 mm / 35.4 in" },
      { label: { es: "Velocidad TCP máx.", en: "Max TCP speed" }, value: "3 m/s" },
      { label: { es: "Espacio ocupado", en: "Footprint" }, value: "Ø 190 mm" },
      { label: { es: "Peso", en: "Weight" }, value: "33.1 kg / 73 lbs" },
    ],
    { reachMm: 900, payloadKg: 16, tcpMps: 3 },
  ),
  urCobot(
    "ur-ur8-long",
    "UR8 Long",
    "ur-series",
    "UR8_long.png",
    "UR%20Series",
    {
      es: "Cobot colaborativo UR8 Long",
      en: "UR8 Long collaborative robot",
    },
    {
      es: "8 kg nominales, hasta 10 kg, y 1,750 mm de alcance.",
      en: "8 kg nominal, up to 10 kg, and 1,750 mm of reach.",
    },
    [
      { label: { es: "Carga nominal", en: "Nominal payload" }, value: "8 kg / 17.6 lbs" },
      {
        label: { es: "Capacidad extendida", en: "Extended capacity" },
        value: "Hasta 10 kg / 22 lbs",
      },
      { label: { es: "Alcance", en: "Reach" }, value: "1,750 mm / 68.9 in" },
      { label: { es: "Velocidad TCP máx.", en: "Max TCP speed" }, value: "5 m/s" },
      { label: { es: "Espacio ocupado", en: "Footprint" }, value: "Ø 204 mm" },
      { label: { es: "Peso", en: "Weight" }, value: "44.7 kg / 98.5 lbs" },
    ],
    { reachMm: 1750, payloadKg: 8, extendedPayloadKg: 10, tcpMps: 5 },
  ),
  urCobot(
    "ur-ur15",
    "UR15",
    "ur-series",
    "UR15.png",
    "UR%20Series",
    {
      es: "Cobot colaborativo UR15",
      en: "UR15 collaborative robot",
    },
    {
      es: "15 kg nominales, hasta 17.5 kg, y 1,300 mm de alcance.",
      en: "15 kg nominal, up to 17.5 kg, and 1,300 mm of reach.",
    },
    [
      { label: { es: "Carga nominal", en: "Nominal payload" }, value: "15 kg / 33.1 lbs" },
      {
        label: { es: "Capacidad extendida", en: "Extended capacity" },
        value: "Hasta 17.5 kg / 38.6 lbs",
      },
      { label: { es: "Alcance", en: "Reach" }, value: "1,300 mm / 51.2 in" },
      { label: { es: "Velocidad TCP máx.", en: "Max TCP speed" }, value: "5 m/s" },
      { label: { es: "Espacio ocupado", en: "Footprint" }, value: "Ø 204 mm" },
      { label: { es: "Peso", en: "Weight" }, value: "40.7 kg / 89.73 lbs" },
    ],
    { reachMm: 1300, payloadKg: 15, extendedPayloadKg: 17.5, tcpMps: 5 },
  ),
  urCobot(
    "ur-ur18",
    "UR18",
    "ur-series",
    "UR18.png",
    "UR%20Series",
    {
      es: "Cobot colaborativo UR18",
      en: "UR18 collaborative robot",
    },
    {
      es: "Carga elevada en formato compacto para montaje pesado.",
      en: "High payload in a compact footprint for heavy assembly.",
    },
    [
      { label: { es: "Carga", en: "Payload" }, value: "18 kg / 39.7 lbs" },
      { label: { es: "Alcance", en: "Reach" }, value: "950 mm / 37.4 in" },
      { label: { es: "Velocidad TCP máx.", en: "Max TCP speed" }, value: "4 m/s" },
      { label: { es: "Espacio ocupado", en: "Footprint" }, value: "Ø 204 mm" },
      { label: { es: "Peso", en: "Weight" }, value: "39.2 kg / 86.42 lbs" },
    ],
    { reachMm: 950, payloadKg: 18, tcpMps: 4 },
  ),
  urCobot(
    "ur-ur20",
    "UR20",
    "ur-series",
    "UR20.png",
    "UR%20Series",
    {
      es: "Cobot colaborativo UR20",
      en: "UR20 collaborative robot",
    },
    {
      es: "20 kg nominales, hasta 25 kg, y 1,750 mm de alcance.",
      en: "20 kg nominal, up to 25 kg, and 1,750 mm of reach.",
    },
    [
      { label: { es: "Carga nominal", en: "Nominal payload" }, value: "20 kg / 44.1 lbs" },
      {
        label: { es: "Capacidad extendida", en: "Extended capacity" },
        value: "Hasta 25 kg / 55.1 lbs",
      },
      { label: { es: "Alcance", en: "Reach" }, value: "1,750 mm / 68.9 in" },
      { label: { es: "Velocidad TCP máx.", en: "Max TCP speed" }, value: "5 m/s" },
      { label: { es: "Espacio ocupado", en: "Footprint" }, value: "Ø 245 mm" },
      { label: { es: "Peso", en: "Weight" }, value: "64 kg / 141.1 lbs" },
    ],
    { reachMm: 1750, payloadKg: 20, extendedPayloadKg: 25, tcpMps: 5 },
  ),
  urCobot(
    "ur-ur30",
    "UR30",
    "ur-series",
    "UR30.png",
    "UR%20Series",
    {
      es: "Cobot colaborativo UR30",
      en: "UR30 collaborative robot",
    },
    {
      es: "30 kg nominales, hasta 35 kg, y 1,300 mm de alcance.",
      en: "30 kg nominal, up to 35 kg, and 1,300 mm of reach.",
    },
    [
      { label: { es: "Carga nominal", en: "Nominal payload" }, value: "30 kg / 66.1 lbs" },
      {
        label: { es: "Capacidad extendida", en: "Extended capacity" },
        value: "Hasta 35 kg / 77.1 lbs",
      },
      { label: { es: "Alcance", en: "Reach" }, value: "1,300 mm / 51.2 in" },
      { label: { es: "Velocidad TCP máx.", en: "Max TCP speed" }, value: "4 m/s" },
      { label: { es: "Espacio ocupado", en: "Footprint" }, value: "Ø 245 mm" },
      { label: { es: "Peso", en: "Weight" }, value: "63.5 kg / 139.9 lbs" },
    ],
    { reachMm: 1300, payloadKg: 30, extendedPayloadKg: 35, tcpMps: 4 },
  ),
  urCobot(
    "ur-ur10g-1750",
    "UR10g-1750",
    "g-series",
    "UR10g-1750.png",
    "G%20Series",
    {
      es: "Cobot colaborativo UR10g-1750",
      en: "UR10g-1750 collaborative robot",
    },
    {
      es: "Mayor alcance de la g-Series: 1,750 mm y hasta 10 kg ampliados.",
      en: "Longest g-Series reach: 1,750 mm and up to 10 kg extended.",
    },
    [
      { label: { es: "Carga", en: "Payload" }, value: "8 kg / 17.6 lbs" },
      {
        label: { es: "Carga ampliada", en: "Extended payload" },
        value: "10 kg / 22 lbs",
      },
      { label: { es: "Alcance", en: "Reach" }, value: "1,750 mm / 68.9 in" },
      { label: { es: "Velocidad TCP máx.", en: "Max TCP speed" }, value: "5 m/s" },
      { label: { es: "Espacio ocupado", en: "Footprint" }, value: "Ø 204 mm" },
      { label: { es: "Peso", en: "Weight" }, value: "44.7 kg / 98.5 lbs" },
    ],
    { reachMm: 1750, payloadKg: 8, extendedPayloadKg: 10, tcpMps: 5 },
  ),
  urCobot(
    "ur-ur17g-1300",
    "UR17g-1300",
    "g-series",
    "UR17g-1300.png",
    "G%20Series",
    {
      es: "Cobot colaborativo UR17g-1300",
      en: "UR17g-1300 collaborative robot",
    },
    {
      es: "Alcance y capacidad: 1,300 mm y hasta 17.5 kg ampliados.",
      en: "Reach and capacity: 1,300 mm and up to 17.5 kg extended.",
    },
    [
      { label: { es: "Carga", en: "Payload" }, value: "15 kg / 33.1 lbs" },
      {
        label: { es: "Carga ampliada", en: "Extended payload" },
        value: "17.5 kg / 38.6 lbs",
      },
      { label: { es: "Alcance", en: "Reach" }, value: "1,300 mm / 51.2 in" },
      { label: { es: "Velocidad TCP máx.", en: "Max TCP speed" }, value: "5 m/s" },
      { label: { es: "Espacio ocupado", en: "Footprint" }, value: "Ø 204 mm" },
      { label: { es: "Peso", en: "Weight" }, value: "40.7 kg / 89.7 lbs" },
    ],
    { reachMm: 1300, payloadKg: 15, extendedPayloadKg: 17.5, tcpMps: 5 },
  ),
  urCobot(
    "ur-ur18g-950",
    "UR18g-950",
    "g-series",
    "UR18g-950.png",
    "G%20Series",
    {
      es: "Cobot colaborativo UR18g-950",
      en: "UR18g-950 collaborative robot",
    },
    {
      es: "18 kg de carga, hasta 19 kg ampliados, en el formato compacto de 950 mm.",
      en: "18 kg payload, up to 19 kg extended, in the compact 950 mm format.",
    },
    [
      { label: { es: "Carga", en: "Payload" }, value: "18 kg / 39.7 lbs" },
      {
        label: { es: "Carga ampliada", en: "Extended payload" },
        value: "19 kg / 41.9 lbs",
      },
      { label: { es: "Alcance", en: "Reach" }, value: "950 mm / 37.4 in" },
      { label: { es: "Velocidad TCP máx.", en: "Max TCP speed" }, value: "4 m/s" },
      { label: { es: "Espacio ocupado", en: "Footprint" }, value: "Ø 204 mm" },
      { label: { es: "Peso", en: "Weight" }, value: "39.2 kg / 86.4 lbs" },
    ],
    { reachMm: 950, payloadKg: 18, extendedPayloadKg: 19, tcpMps: 4 },
  ),
] as const;
