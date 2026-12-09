import type { EcShopProduct } from "@/data/ec-shop-types";
import {
  ecMirExtensionsCatalog,
  mirImage,
} from "@/data/ec-shop-mir-extensions";

const amrApplications = {
  es: [
    "Transporte interno de materiales",
    "Logística intralogística",
    "Alimentación de líneas y máquinas",
    "Manipulación de palés",
    "Flujos pick & place entre estaciones",
  ],
  en: [
    "Internal material transport",
    "Intralogistics",
    "Line and machine tending",
    "Pallet handling",
    "Pick & place between stations",
  ],
} as const;

const amrAdvantages = {
  es: [
    "Navegación autónoma segura en interiores",
    "Escalable con flota y software MiR",
    "Integración con sensores y E/S industriales",
    "Cumplimiento de normas ISO de vehículos industriales",
  ],
  en: [
    "Safe autonomous indoor navigation",
    "Scalable with MiR fleet and software",
    "Industrial sensor and I/O integration",
    "ISO industrial vehicle safety compliance",
  ],
} as const;

function mirAmr(
  id: string,
  model: string,
  imageFile: string,
  name: EcShopProduct["name"],
  summary: EcShopProduct["summary"],
  specs: EcShopProduct["specs"],
  tags: string[],
): EcShopProduct {
  return {
    id,
    sku: `HTL-MIR-${model.toUpperCase().replace(/\s+/g, "-")}`,
    mpn: model,
    brand: "MiR",
    name,
    summary,
    category: "amr",
    stock: "quote",
    leadTimeDays: 28,
    minQty: 1,
    unit: { es: "unidad", en: "unit" },
    specs,
    tags: ["mir", "amr", ...tags],
    imageSrc: mirImage(imageFile),
    mirLine: true,
    mirKind: "amr",
    applications: amrApplications,
    advantages: amrAdvantages,
  };
}

/** Robots MiR — catálogo marketplace. */
export const ecMirShopCatalog: readonly EcShopProduct[] = [
  mirAmr(
    "mir-250",
    "MiR250",
    "mir250.png",
    {
      es: "Robot móvil autónomo MiR250",
      en: "MiR250 autonomous mobile robot",
    },
    {
      es: "AMR para transporte interno de cargas pequeñas y medianas (250 kg). Color RAL 7011 gris hierro.",
      en: "AMR for internal transport of small to medium loads (250 kg). RAL 7011 iron gray.",
    },
    [
      {
        label: { es: "Uso designado", en: "Intended use" },
        value:
          "Transporte interno de cargas pequeñas y medianas · RAL 7011 / Gris hierro",
      },
      {
        label: { es: "Carga útil máx.", en: "Max payload" },
        value: "250 kg | 551 lb",
      },
      {
        label: { es: "Velocidad máx.", en: "Max speed" },
        value: "2,0 m/s (7,2 km/h) | 6,6 ft/s (4,4 mph)",
      },
      {
        label: { es: "Dimensiones (L×A×H)", en: "Dimensions (L×W×H)" },
        value: "800 × 580 × 300 mm | 31,5 × 22,8 × 11,8 in",
      },
      {
        label: { es: "Peso", en: "Weight" },
        value: "94 kg | 207,2 lb",
      },
      {
        label: { es: "Superficie de carga", en: "Load surface" },
        value: "800 × 580 mm | 31,5 × 22,8 in",
      },
      {
        label: { es: "Distancia al suelo", en: "Ground clearance" },
        value: "25–28 mm | 1,0–1,1 in",
      },
      {
        label: { es: "Brecha transitable", en: "Gap crossing" },
        value: "Hasta 20 mm | 0,79 in",
      },
      {
        label: { es: "Operación con carga máx.", en: "Runtime at max load" },
        value: "Hasta 13 h",
      },
      {
        label: { es: "Operación sin carga", en: "Runtime unloaded" },
        value: "Hasta 17 h 30 min",
      },
      {
        label: { es: "Tiempo de espera", en: "Standby time" },
        value: "Hasta 22 h",
      },
      {
        label: { es: "Inclinación máx.", en: "Max incline" },
        value: "± 5 % a 0,5 m/s",
      },
      {
        label: { es: "Batería", en: "Battery" },
        value: "Li-ion · carga 1:16 (10 min ≈ 2 h 40 min a carga máx.)",
      },
      {
        label: { es: "Corriente de carga", en: "Charge current" },
        value: "Hasta 35 A · mín. 3000 ciclos",
      },
      {
        label: { es: "Ambiente", en: "Environment" },
        value: "Interior · 5–40 °C · 20–95 % HR · IP 21",
      },
      {
        label: { es: "Suelo", en: "Floor" },
        value: "Sin agua, aceite ni suciedad",
      },
      {
        label: { es: "Cumplimiento", en: "Compliance" },
        value:
          "EN 61000-6-4/6-2, EN 12895 · ISO 3691-4, ISO 13849-1, ISO 13850, ISO 12100, ITSDF B56-5, RIA R15.08-1",
      },
      {
        label: { es: "Seguridad", en: "Safety" },
        value:
          "12 funciones ISO 13849-1 · parada si se activa cualquier función",
      },
    ],
    ["mir250", "250kg"],
  ),
  mirAmr(
    "mir-600",
    "MiR600",
    "mir600.png",
    {
      es: "Robot móvil autónomo MiR600",
      en: "MiR600 autonomous mobile robot",
    },
    {
      es: "AMR para transporte de cargas pesadas y palés (600 kg). RAL 7011 gris hierro.",
      en: "AMR for heavy loads and pallets (600 kg). RAL 7011 iron gray.",
    },
    [
      {
        label: { es: "Uso designado", en: "Intended use" },
        value:
          "Transporte interno de cargas pesadas y palés · RAL 7011 / Gris hierro",
      },
      {
        label: { es: "Carga útil máx.", en: "Max payload" },
        value: "600 kg | 1322,8 lb",
      },
      {
        label: { es: "Velocidad máx.", en: "Max speed" },
        value: "2,0 m/s (7,2 km/h) | 6,6 ft/s (4,4 mph)",
      },
      {
        label: { es: "Dimensiones (L×A×H)", en: "Dimensions (L×W×H)" },
        value: "1350 × 910 × 322 mm | 53,1 × 35,8 × 12,7 in",
      },
      {
        label: { es: "Peso", en: "Weight" },
        value: "240 kg | 529,1 lb",
      },
      {
        label: { es: "Superficie de carga", en: "Load surface" },
        value: "1304 × 864 mm | 51,3 × 34 in",
      },
      {
        label: { es: "Brecha transitable", en: "Gap crossing" },
        value: "Máx. 29 mm a 0,5 m/s, todos los ángulos",
      },
      {
        label: { es: "Operación con carga máx.", en: "Runtime at max load" },
        value: "Hasta 8 h 30 min",
      },
      {
        label: { es: "Operación sin carga", en: "Runtime unloaded" },
        value: "Hasta 11 h",
      },
      {
        label: { es: "Tiempo de espera", en: "Standby time" },
        value: "Hasta 16 h",
      },
      {
        label: { es: "Batería", en: "Battery" },
        value: "Li-ion · 1:12 (30 min carga ≈ 5 h 45 min autonomía)",
      },
      {
        label: { es: "Corriente de carga", en: "Charge current" },
        value: "Hasta 35 A · mín. 3000 ciclos",
      },
      {
        label: { es: "Ambiente", en: "Environment" },
        value: "Interior · 5–40 °C · 10–95 % HR · IP 52",
      },
      {
        label: { es: "Comunicación", en: "Communication" },
        value:
          "Wi-Fi 2,4/5 GHz (2 antenas) · 6 DI / 6 DO",
      },
      {
        label: { es: "Sensores", en: "Sensors" },
        value:
          "2× láser SICK microScan3 (360°) · 2× cámaras 3D · 8 proximidad",
      },
      {
        label: { es: "Luces y audio", en: "Lights & audio" },
        value: "Vocero · 8 luces de señalización (4 lados)",
      },
      {
        label: { es: "Cumplimiento", en: "Compliance" },
        value: "EN61000-6-4 · ISO 13849-1, ISO 3691-4, ISO 12100, ISO 13850",
      },
      {
        label: { es: "Seguridad", en: "Safety" },
        value:
          "13 funciones ISO 13849-1 (TüV Rheinland) · parada ante activación",
      },
    ],
    ["mir600", "600kg", "pallet"],
  ),
  mirAmr(
    "mir-1350",
    "MiR1350",
    "mir1350.png",
    {
      es: "Robot móvil autónomo MiR1350",
      en: "MiR1350 autonomous mobile robot",
    },
    {
      es: "AMR de alta capacidad para cargas pesadas y palés (1350 kg). RAL 9005 negro azabache.",
      en: "High-capacity AMR for heavy loads and pallets (1350 kg). RAL 9005 jet black.",
    },
    [
      {
        label: { es: "Uso designado", en: "Intended use" },
        value:
          "Transporte interno de cargas pesadas y palés · RAL 9005 / Negro azabache",
      },
      {
        label: { es: "Carga útil máx.", en: "Max payload" },
        value: "1350 kg | 2976 lb",
      },
      {
        label: { es: "Velocidad máx.", en: "Max speed" },
        value: "1,2 m/s (4,3 km/h) | 3,9 ft/s (2,7 mph)",
      },
      {
        label: { es: "Dimensiones (L×A×H)", en: "Dimensions (L×W×H)" },
        value: "1350 × 910 × 322 mm | 53,1 × 35,8 × 12,7 in",
      },
      {
        label: { es: "Peso", en: "Weight" },
        value: "244 kg | 538 lb",
      },
      {
        label: { es: "Superficie de carga", en: "Load surface" },
        value: "1304 × 864 mm | 51,3 × 34 in",
      },
      {
        label: { es: "Brecha transitable", en: "Gap crossing" },
        value: "Máx. 29 mm a 0,5 m/s, todos los ángulos",
      },
      {
        label: { es: "Operación con carga máx.", en: "Runtime at max load" },
        value: "6 h 45 min",
      },
      {
        label: { es: "Operación sin carga", en: "Runtime unloaded" },
        value: "9 h 50 min",
      },
      {
        label: { es: "Tiempo de espera", en: "Standby time" },
        value: "Hasta 12 h 30 min",
      },
      {
        label: { es: "Batería", en: "Battery" },
        value: "Li-ion · 1:12 (10 min carga ≈ 2 h a carga máx.)",
      },
      {
        label: { es: "Ambiente", en: "Environment" },
        value: "Interior · 0–50 °C · 20–95 % HR · IP 52",
      },
      {
        label: { es: "Suelo", en: "Floor" },
        value: "Limpio y seco",
      },
      {
        label: { es: "Comunicación", en: "Communication" },
        value:
          "Wi-Fi 2,4/5 GHz (2 antenas) · 6 entradas / 6 salidas digitales de seguridad",
      },
      {
        label: { es: "Sensores", en: "Sensors" },
        value:
          "2× láser SICK microScan3 · 2× cámaras 3D (FOV 114°, hasta 1800 mm) · 8 proximidad",
      },
      {
        label: { es: "Seguridad", en: "Safety" },
        value:
          "13 funciones ISO 13849-1 (TüV Rheinland) · parada ante activación",
      },
    ],
    ["mir1350", "1350kg", "pallet"],
  ),
  mirAmr(
    "mir-1200-palletjack",
    "MiR1200 PalletJack",
    "mir1200palletjack.png",
    {
      es: "MiR1200 PalletJack",
      en: "MiR1200 PalletJack",
    },
    {
      es: "AMR para transporte automatizado sin conductor de cargas pesadas con horquillas integradas (1200 kg).",
      en: "Driverless AMR for automated heavy-load transport with integrated forks (1200 kg).",
    },
    [
      {
        label: { es: "Uso designado", en: "Intended use" },
        value:
          "Transporte automatizado sin conductor · RAL 7011 / Gris hierro",
      },
      {
        label: { es: "Carga útil máx.", en: "Max payload" },
        value: "1200 kg | 2646 lb",
      },
      {
        label: { es: "Velocidad máx.", en: "Max speed" },
        value: "1,5 m/s (5,4 km/h) | 4,9 ft/s (3,6 mph)",
      },
      {
        label: { es: "Dimensiones (L×A×H)", en: "Dimensions (L×W×H)" },
        value: "1934 × 820 × 2120 mm | 76,14 × 31,5 × 83,86 in",
      },
      {
        label: { es: "Peso", en: "Weight" },
        value: "750 kg | 1786 lb",
      },
      {
        label: { es: "Elevación máx.", en: "Max lift height" },
        value: "1140 mm | 44,9 in",
      },
      {
        label: { es: "Batería", en: "Battery" },
        value: "Li-ion (3 piezas) · hasta 10 h con carga máx.",
      },
      {
        label: { es: "Ambiente", en: "Environment" },
        value: "Interior · 20–95 % HR · IP 52 · suelo limpio y seco",
      },
      {
        label: { es: "Sensores", en: "Sensors" },
        value:
          "3× láser SICK (360°) · 5× cámaras 3D · 1× LiDAR 3D · 1× ultrasónico (palés en horquillas)",
      },
      {
        label: { es: "Cumplimiento", en: "Compliance" },
        value:
          "EN ISO 12100:2010, ISO 13849-1:2023, EN ISO 13850:2015, EN ISO 3691-4:2023, EN IEC 61000-6-4/6-2, EN 12895:2015+A1:2019",
      },
    ],
    ["mir1200", "palletjack", "1200kg"],
  ),
  ...ecMirExtensionsCatalog,
] as const;
