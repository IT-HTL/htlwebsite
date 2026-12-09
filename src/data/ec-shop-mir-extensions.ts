import type { EcShopProduct, EcShopSpecSection } from "@/data/ec-shop-types";
import type { Locale } from "@/data/navigation";

const MIR_BASE = "/Resources_Videos_and_Images/MiR%20products";

export function mirImage(file: string) {
  return `${MIR_BASE}/${encodeURIComponent(file)}`;
}

function mirEsdImage(standardFile: string) {
  const dot = standardFile.lastIndexOf(".");
  if (dot === -1) return mirImage(`${standardFile} esd`);
  return mirImage(`${standardFile.slice(0, dot)} esd${standardFile.slice(dot)}`);
}

const mcFeatureAdvantages = {
  es: [
    "Sistema de visión integrado",
    "Indicación de estado por luz en todo el robot",
    "Parada de emergencia / seguridad integrada",
    "Placa M6 para accesorios · diseño modular y flexible",
  ],
  en: [
    "Integrated vision system",
    "Full-robot status indication lighting",
    "Integrated safety / emergency stop",
    "M6 mounting plate · modular, flexible design",
  ],
} as const;

const mcCollapsibleSections = (
  autonomy: Record<Locale, string>,
  utilization: Record<Locale, string>,
  ipRating: Record<Locale, string>,
): readonly EcShopSpecSection[] => [
  {
    id: "energy",
    title: { es: "Energía", en: "Energy" },
    defaultCollapsed: true,
    specs: [
      {
        label: { es: "Batería", en: "Battery" },
        value: "34.2 Ah / 1.63 kWh",
      },
      {
        label: { es: "Autonomía", en: "Runtime" },
        value: autonomy,
      },
      {
        label: { es: "Utilización", en: "Utilization" },
        value: utilization,
      },
      {
        label: {
          es: "Nota operación",
          en: "Operation note",
        },
        value: {
          es: "La operación y utilización son un estimado solamente",
          en: "Operation and utilization are estimates only",
        },
      },
    ],
  },
  {
    id: "environment",
    title: { es: "Entorno", en: "Environment" },
    defaultCollapsed: true,
    specs: [
      {
        label: { es: "Humedad", en: "Humidity" },
        value: {
          es: "10–95 % (no condensante)",
          en: "10–95 % (non-condensing)",
        },
      },
      {
        label: { es: "Temperatura ambiente", en: "Ambient temperature" },
        value: {
          es: "5–40 °C (temperatura máxima por 1 h)",
          en: "5–40 °C (max ambient for 1 hr)",
        },
      },
      {
        label: { es: "Clasificación IP", en: "IP rating" },
        value: ipRating,
      },
    ],
  },
  {
    id: "other",
    title: { es: "Otros", en: "Other" },
    defaultCollapsed: true,
    specs: [
      {
        label: { es: "WiFi", en: "WiFi" },
        value: {
          es: "Dual-Band Wireless (estándares b/a/g/n/ac)",
          en: "Dual-Band Wireless (b/a/g/n/ac standards)",
        },
      },
      {
        label: { es: "Precisión de visión", en: "Vision accuracy" },
        value: "1 mm",
      },
    ],
  },
  {
    id: "safety",
    title: { es: "Seguridad", en: "Safety" },
    defaultCollapsed: true,
    specs: [
      {
        label: { es: "Scanners láser", en: "Laser scanners" },
        value: {
          es: "Detecta objetos desde lejos, 360°",
          en: "Detects objects from a distance, 360°",
        },
      },
      {
        label: { es: "Cámaras 3D", en: "3D cameras" },
        value: {
          es: "Campo de visión hasta 1,8 m de altura y 1,2 m de distancia",
          en: "FOV up to 1.8 m height and 1.2 m distance",
        },
      },
      {
        label: { es: "Sensores de proximidad", en: "Proximity sensors" },
        value: {
          es: "Escanea el suelo que rodea al robot",
          en: "Scans the floor around the robot",
        },
      },
      {
        label: { es: "Parada de protección", en: "Protective stop" },
        value: {
          es: "Modo de parada ante fuerzas inesperadas",
          en: "Protective stop on unexpected forces",
        },
      },
    ],
  },
];

const mcErMaxCollapsibleSections = (
  autonomy: Record<Locale, string>,
  utilization: Record<Locale, string>,
): readonly EcShopSpecSection[] =>
  mcCollapsibleSections(autonomy, utilization, {
    es: "IP52 (brazo y torre IP54)",
    en: "IP52 (arm and tower IP54)",
  });

function bilSpec(
  label: EcShopProduct["specs"][number]["label"],
  es: string,
  en: string,
): EcShopProduct["specs"][number] {
  return { label, value: { es, en } };
}

function mirFeatureSpec(es: string, en: string): EcShopProduct["specs"][number] {
  return {
    label: { es: "•", en: "•" },
    value: { es, en },
  };
}

function mirCharacteristicsSection(
  title: { es: string; en: string },
  items: readonly { es: string; en: string }[],
): EcShopSpecSection {
  return {
    id: "characteristics",
    title,
    defaultCollapsed: true,
    specs: items.map((item) => mirFeatureSpec(item.es, item.en)),
  };
}

function mirSolution(
  id: string,
  model: string,
  imageFile: string,
  name: EcShopProduct["name"],
  summary: EcShopProduct["summary"],
  specs: EcShopProduct["specs"],
  advantages: EcShopProduct["advantages"] | undefined,
  compatibleTag: string,
  options?: {
    specSections?: readonly EcShopSpecSection[];
    extraTags?: readonly string[];
    category?: EcShopProduct["category"];
  },
): EcShopProduct {
  const slug = model.toLowerCase().replace(/\s+/g, "-");
  return {
    id,
    sku: `HTL-MIR-${model.toUpperCase().replace(/\s+/g, "-")}`,
    mpn: model,
    brand: "MiR",
    name,
    summary,
    category: options?.category ?? "automation",
    stock: "quote",
    leadTimeDays: 28,
    minQty: 1,
    unit: { es: "unidad", en: "unit" },
    specs,
    tags: [
      "mir",
      "solution",
      compatibleTag,
      slug,
      ...(options?.extraTags ?? []),
    ],
    imageSrc: mirImage(imageFile),
    mirLine: true,
    mirKind: "solution",
    advantages,
    specSections: options?.specSections,
  };
}

function mcErFlex(
  id: string,
  model: string,
  productNumber: string,
  imageFile: string,
  armPayload: string,
  armReach: string,
  displayName: { es: string; en: string },
): EcShopProduct {
  return {
    id,
    sku: `HTL-MC-${model.toUpperCase().replace(/\s+/g, "-")}`,
    mpn: model,
    brand: "MiR",
    name: displayName,
    summary: {
      es: `Mobile cobot ${model} sobre base MiR250 con brazo Universal Robots.`,
      en: `Mobile cobot ${model} on MiR250 base with Universal Robots arm.`,
    },
    category: "cobots",
    stock: "quote",
    leadTimeDays: 28,
    minQty: 1,
    unit: { es: "unidad", en: "unit" },
    specs: [
      {
        label: { es: "Carga útil (brazo)", en: "Arm payload" },
        value: armPayload,
      },
      {
        label: { es: "Alcance máximo", en: "Max reach" },
        value: armReach,
      },
      {
        label: { es: "No. de producto", en: "Product no." },
        value: productNumber,
      },
      {
        label: { es: "Huella del pie", en: "Footprint" },
        value: "80 × 58 cm",
      },
      {
        label: { es: "Espacio de carga", en: "Load space" },
        value: "51,6 × 56 cm",
      },
      {
        label: { es: "Peso", en: "Weight" },
        value: "209–229 kg",
      },
      {
        label: { es: "Carga útil de transporte", en: "Transport payload" },
        value: { es: "Hasta 165 kg", en: "Up to 165 kg" },
      },
      {
        label: { es: "Velocidad máx. conducción", en: "Max drive speed" },
        value: "2 m/s",
      },
    ],
    specSections: mcCollapsibleSections(
      { es: "8 h (100 % – 10 %)", en: "8 h (100 % – 10 %)" },
      { es: "20 h por día", en: "20 hrs per day" },
      {
        es: "IP21 (brazo y torre IP54)",
        en: "IP21 (arm and tower IP54)",
      },
    ),
    tags: ["mir", "mc", "er-flex", model.toLowerCase(), "mc250"],
    imageSrc: mirImage(imageFile),
    imageEsdSrc: mirEsdImage(imageFile),
    mirLine: true,
    mirKind: "mc",
    mirMcFamily: "er-flex",
    applications: {
      es: [
        "Mantenimiento de máquinas",
        "Manipulación de materiales",
        "Pick & place móvil",
        "Tareas repetitivas en producción",
      ],
      en: [
        "Machine tending",
        "Material handling",
        "Mobile pick & place",
        "Repetitive production tasks",
      ],
    },
    advantages: mcFeatureAdvantages,
  };
}

function mcErMax(
  id: string,
  model: string,
  imageFile: string,
  armPayload: string,
  armReach: string,
  displayName: { es: string; en: string },
): EcShopProduct {
  return {
    id,
    sku: `HTL-MC-${model.toUpperCase().replace(/\s+/g, "-")}`,
    mpn: model,
    brand: "MiR",
    name: displayName,
    summary: {
      es: `Mobile cobot ${model} sobre plataforma MiR600 con brazo Universal Robots.`,
      en: `Mobile cobot ${model} on MiR600 platform with Universal Robots arm.`,
    },
    category: "cobots",
    stock: "quote",
    leadTimeDays: 28,
    minQty: 1,
    unit: { es: "unidad", en: "unit" },
    specs: [
      {
        label: { es: "Carga útil (brazo)", en: "Arm payload" },
        value: armPayload,
      },
      {
        label: { es: "Alcance máximo", en: "Max reach" },
        value: armReach,
      },
      {
        label: { es: "Huella del pie", en: "Footprint" },
        value: "135 × 91 cm",
      },
      {
        label: { es: "Espacio de carga", en: "Load space" },
        value: "103 × 86 cm",
      },
      {
        label: { es: "Peso", en: "Weight" },
        value: "460 kg",
      },
      {
        label: { es: "Carga útil de transporte", en: "Transport payload" },
        value: "380 kg",
      },
      {
        label: { es: "Velocidad máx. conducción", en: "Max drive speed" },
        value: "2 m/s",
      },
    ],
    specSections: mcErMaxCollapsibleSections(
      { es: "4 h (100 % – 10 %)", en: "4 h (100 % – 10 %)" },
      { es: "20½ h por día", en: "20½ hrs per day" },
    ),
    tags: ["mir", "mc", "er-max", model.toLowerCase(), "mc600"],
    imageSrc: mirImage(imageFile),
    mirLine: true,
    mirKind: "mc",
    mirMcFamily: "er-max",
    applications: {
      es: [
        "Manipulación de cargas pesadas",
        "Logística y fabricación",
        "Integración con flujos de producción",
      ],
      en: [
        "Heavy-load manipulation",
        "Manufacturing and logistics",
        "Production workflow integration",
      ],
    },
    advantages: mcFeatureAdvantages,
  };
}

/** Soluciones para AMR MiR600 / MiR1350 y mobile cobots ER-FLEX / ER-MAX. */
export const ecMirExtensionsCatalog: readonly EcShopProduct[] = [
  mirSolution(
    "mir-250-shelf-carrier",
    "MiR250 Shelf Carrier",
    "mir250 shelf carrier.svg",
    {
      es: "MiR250 Shelf Carrier",
      en: "MiR250 Shelf Carrier",
    },
    {
      es: "Módulo para transportar estanterías, cajas, anaqueles o carros con el MiR250.",
      en: "Module to transport shelving, boxes, racks, or carts with the MiR250.",
    },
    [
      {
        label: { es: "Velocidad máxima", en: "Max speed" },
        value: "1,2 m/s",
      },
      {
        label: { es: "Tiempo de ejecución", en: "Runtime" },
        value: "10 h",
      },
      {
        label: { es: "Carga útil", en: "Payload" },
        value: "300 kg (661 lb)",
      },
    ],
    {
      es: [
        "Versatilidad: estanterías, cajas, anaqueles o carros",
        "Cargas útiles elevadas: hasta 300 kg (661 lb)",
        "Eficiencia: reasigna empleados a actividades de mayor valor",
        "Seguridad: desplazamiento seguro entre personas y obstáculos",
        "Productividad: sin límite en el número de carros transportables",
      ],
      en: [
        "Versatility: shelving, boxes, racks, or carts",
        "High payloads: up to 300 kg (661 lb)",
        "Efficiency: free staff for higher-value tasks",
        "Safety: safe movement around people and obstacles",
        "Productivity: no limit on how many carts the robot can handle",
      ],
    },
    "mir250",
    {
      specSections: [
        mirCharacteristicsSection(
          { es: "Características", en: "Features" },
          [
            {
              es: "Módulo estándar adaptable al MiR250",
              en: "Standard module for the MiR250",
            },
            {
              es: "Recoge y entrega estantes, carros y otros objetos",
              en: "Picks up and delivers shelves, carts, and other objects",
            },
            {
              es: "Distribuye varios carros y estantes en sus instalaciones",
              en: "Distributes multiple carts and shelves across your facility",
            },
            {
              es: "Optimiza el uso de los robots MiR250",
              en: "Optimizes use of MiR250 robots",
            },
            {
              es: "Supera limitaciones de estantes fijos montados en el robot",
              en: "Overcomes limits of fixed shelves mounted on the robot",
            },
          ],
        ),
      ],
    },
  ),
  mirSolution(
    "mir-250-hook",
    "MiR250 Hook",
    "mir250 hook.svg",
    {
      es: "MiR250 Hook",
      en: "MiR250 Hook",
    },
    {
      es: "Solución de remolque para carros y cargas diversas con el MiR250.",
      en: "Towing solution for carts and varied loads with the MiR250.",
    },
    [
      {
        label: { es: "Velocidad máxima", en: "Max speed" },
        value: "2,0 m/s",
      },
      {
        label: { es: "Tiempo de ejecución", en: "Runtime" },
        value: "10 h",
      },
      {
        label: { es: "Carga útil", en: "Payload" },
        value: "500 kg (1100 lb)",
      },
    ],
    {
      es: [
        "Eficiencia: optimiza el remolque de cargas y carros",
        "Seguridad: evita personas y obstáculos",
        "Alta carga útil: hasta 500 kg (1100 lb)",
        "Software AMR de alto rendimiento",
        "Autonomía: reconocimiento AprilTag para recogida eficiente",
      ],
      en: [
        "Efficiency: optimizes towing of loads and carts",
        "Safety: navigates around people and obstacles",
        "High payload: up to 500 kg (1100 lb)",
        "High-performance AMR software",
        "Autonomy: AprilTag recognition for efficient pickup",
      ],
    },
    "mir250",
    {
      specSections: [
        mirCharacteristicsSection(
          { es: "Características", en: "Features" },
          [
            {
              es: "Ayuda a alcanzar la máxima eficiencia",
              en: "Helps achieve maximum efficiency",
            },
            {
              es: "Diseño patentado de carga útil extendida",
              en: "Patented extended payload design",
            },
            {
              es: "Fácil de usar y de alta eficiencia",
              en: "Easy to use and highly efficient",
            },
            {
              es: "Recoge y remolca carros en producción, logística y salud",
              en: "Picks up and tows carts in production, logistics, and healthcare",
            },
            {
              es: "Identifica carros mediante etiquetas AprilTag",
              en: "Identifies carts via AprilTags",
            },
            {
              es: "Recoge carros a distintas alturas y los transporta de forma autónoma",
              en: "Picks carts at various heights and transports them autonomously",
            },
          ],
        ),
      ],
    },
  ),
  mirSolution(
    "mir-charge-48v",
    "MiR Charge 48V",
    "mir charger 48v.svg",
    {
      es: "MiR Charge 48V",
      en: "MiR Charge 48V",
    },
    {
      es: "Estación de carga totalmente automática para robots MiR.",
      en: "Fully automatic charging station for MiR robots.",
    },
    [
      bilSpec(
        { es: "Instalación", en: "Installation" },
        "Fácil de instalar, ocupa poco espacio",
        "Easy to install, compact footprint",
      ),
      bilSpec(
        { es: "MiR Fleet", en: "MiR Fleet" },
        "Evalúa niveles de batería de la flota para optimizar tiempos de carga",
        "Monitors fleet battery levels to optimize charging",
      ),
      bilSpec(
        { es: "Disponibilidad", en: "Availability" },
        "Robots cargados y operativos 24/7",
        "Robots charged and running 24/7",
      ),
    ],
    undefined,
    "mir-fleet",
    {
      extraTags: ["mir250", "mir600", "mir1350", "charging"],
      specSections: [
        mirCharacteristicsSection(
          { es: "Características", en: "Features" },
          [
            {
              es: "Recarga automática para MiR250, MiR600 y MiR1350 según necesidad",
              en: "Automatic charging for MiR250, MiR600, and MiR1350 as needed",
            },
            {
              es: "Utiliza alimentación estándar",
              en: "Uses standard power supply",
            },
            {
              es: "Disponibilidad del robot 24/7",
              en: "24/7 robot availability",
            },
            {
              es: "Integración con MiR Fleet",
              en: "MiR Fleet integration",
            },
            {
              es: "Construido para entornos exigentes",
              en: "Built for demanding environments",
            },
            {
              es: "Compacto y fácil de instalar",
              en: "Compact and easy to install",
            },
          ],
        ),
      ],
    },
  ),
  mirSolution(
    "mir-fleet-enterprise",
    "MiR Fleet Enterprise",
    "mir fleet software.svg",
    {
      es: "MiR Fleet Enterprise",
      en: "MiR Fleet Enterprise",
    },
    {
      es: "Software de gestión escalable y segura para flotas de AMR.",
      en: "Scalable, secure fleet management software for AMR fleets.",
    },
    [
      bilSpec(
        { es: "Entorno compatible", en: "Compatible environment" },
        "Windows, nube y virtualización",
        "Windows, cloud, and virtualization",
      ),
      bilSpec(
        { es: "Arquitectura de red", en: "Network architecture" },
        "Publicación-suscripción (Pub-Sub)",
        "Publish-subscribe (Pub-Sub)",
      ),
      {
        label: { es: "Seguridad", en: "Security" },
        value: "IEC 62443 Part 4-2 (SL-C 3)",
      },
      {
        label: { es: "Capacidad de flota", en: "Fleet capacity" },
        value: { es: "Más de 100 AMR", en: "100+ AMRs" },
      },
    ],
    {
      es: [
        "Escalabilidad sin saturar la red corporativa",
        "Operaciones protegidas frente a ciberamenazas",
        "Integración con infraestructura TI moderna",
        "Máxima productividad y menos cuellos de botella",
      ],
      en: [
        "Scale the fleet without overloading corporate networks",
        "Operations hardened against cyber threats",
        "Integrates with modern IT infrastructure",
        "Maximum productivity, fewer bottlenecks",
      ],
    },
    "mir-fleet",
    {
      extraTags: ["software", "fleet", "enterprise"],
      category: "automation",
      specSections: [
        mirCharacteristicsSection(
          { es: "Características principales", en: "Key features" },
          [
            {
              es: "SSO, auditoría detallada y control de permisos",
              en: "SSO, detailed audit logs, and permission control",
            },
            {
              es: "Plataforma modular para nuevas funciones y actualizaciones",
              en: "Modular platform for new features and updates",
            },
            {
              es: "Control de tráfico avanzado y coordinación de rutas AMR",
              en: "Advanced traffic control and AMR route coordination",
            },
            {
              es: "Configuración alineada con políticas de TI empresariales",
              en: "Configuration aligned with enterprise IT policies",
            },
          ],
        ),
      ],
    },
  ),
  mirSolution(
    "mir-600-pallet-lift",
    "MiR600 Pallet Lift",
    "mir600 pallet lift.svg",
    {
      es: "MiR 600 Pallet Lift",
      en: "MiR 600 Pallet Lift",
    },
    {
      es: "Sistema que capacita al MiR600 para elevar y transportar de forma autónoma palés EU.",
      en: "Enables the MiR600 to autonomously lift and transport EU pallets.",
    },
    [
      {
        label: { es: "Velocidad máxima", en: "Max speed" },
        value: "2,0 m/s",
      },
      {
        label: { es: "Tiempo de funcionamiento", en: "Operating time" },
        value: "10,5 h",
      },
      {
        label: { es: "Carga útil", en: "Payload" },
        value: "600 kg",
      },
    ],
    {
      es: [
        "Manipulación estable con cargas útiles de hasta 500 kg",
        "Optimización del transporte de palés sin esfuerzo",
        "Compatible con MiR600",
      ],
      en: [
        "Stable handling with payloads up to 500 kg",
        "Effortless pallet transport optimization",
        "Compatible with MiR600",
      ],
    },
    "mir600",
  ),
  mirSolution(
    "mir-600-eu-pallet-lift",
    "MiR600 EU Pallet Lift",
    "mir600 eu pallet lift.svg",
    {
      es: "MiR 600 EU Pallet Lift",
      en: "MiR 600 EU Pallet Lift",
    },
    {
      es: "Solución EU Pallet Lift para MiR600: transporte autónomo de palés EU sin modificar instalaciones.",
      en: "EU Pallet Lift solution for MiR600: autonomous EU pallet transport without facility changes.",
    },
    [
      {
        label: { es: "Velocidad máxima", en: "Max speed" },
        value: "2,0 m/s",
      },
      {
        label: { es: "Tiempo de funcionamiento", en: "Operating time" },
        value: "10,5 h",
      },
      {
        label: { es: "Carga útil", en: "Payload" },
        value: "600 kg",
      },
    ],
    {
      es: [
        "Eleva y transporta palés EU de forma autónoma",
        "Sin necesidad de modificar la disposición de sus instalaciones",
        "Compatible con MiR600 AMR",
      ],
      en: [
        "Autonomously lifts and transports EU pallets",
        "No need to change facility layout",
        "Compatible with MiR600 AMR",
      ],
    },
    "mir600",
  ),
  mirSolution(
    "mir-600-shelf-lift",
    "MiR600 Shelf Lift",
    "mir600 shelf lift.svg",
    {
      es: "MiR600 Shelf Lift",
      en: "MiR600 Shelf Lift",
    },
    {
      es: "¿Busca optimizar el transporte de cargas pesadas? Elevador de estantes para MiR600 y MiR1350.",
      en: "Looking to optimize heavy-load transport? Shelf lift for MiR600 and MiR1350.",
    },
    [
      bilSpec(
        { es: "Aplicación", en: "Application" },
        "MiR Shelf Lift para MiR600 y MiR1350",
        "MiR Shelf Lift for MiR600 and MiR1350",
      ),
      bilSpec(
        { es: "Carga útil", en: "Payload" },
        "Hasta 500 kg (MiR600); hasta 1250 kg (MiR1350)",
        "Up to 500 kg (MiR600); up to 1250 kg (MiR1350)",
      ),
      bilSpec(
        { es: "Carritos", en: "Carts" },
        "Un robot puede manejar varios carritos",
        "One robot can handle multiple carts",
      ),
      bilSpec(
        { es: "Navegación", en: "Navigation" },
        "Autónoma, sin modificar instalaciones",
        "Autonomous, no facility changes",
      ),
      bilSpec(
        { es: "Seguridad", en: "Safety" },
        "Operación segura en entornos dinámicos",
        "Safe operation in dynamic environments",
      ),
    ],
    {
      es: [
        "Recoge y entrega carros y estanterías de forma autónoma",
        "Flexibilidad en cargas de diversos tamaños",
        "Transporte de cargas pesadas optimizado",
      ],
      en: [
        "Autonomously picks up and delivers carts and shelving",
        "Flexibility for various load sizes",
        "Optimized heavy-load transport",
      ],
    },
    "mir600",
  ),
  mirSolution(
    "mir-1350-pallet-lift",
    "MiR1350 Pallet Lift",
    "mir1350 pallet lift.svg",
    {
      es: "MiR1350 Pallet Lift",
      en: "MiR1350 Pallet Lift",
    },
    {
      es: "Transporte de palés de distintos tamaños, incluidos 40″ × 48″, con carga útil hasta 1250 kg.",
      en: "Pallet transport in various sizes, including 40″ × 48″, with up to 1250 kg payload.",
    },
    [
      {
        label: { es: "Velocidad máxima", en: "Max speed" },
        value: "1,2 m/s",
      },
      {
        label: { es: "Tiempo de funcionamiento", en: "Operating time" },
        value: "10,5 h",
      },
      {
        label: { es: "Carga útil", en: "Payload" },
        value: "1250 kg",
      },
    ],
    {
      es: [
        "Eleva y baja palés en estantería MiR Pallet Rack",
        "Estabilidad con cargas hasta 1250 kg",
        "Integración con MiR1350 y MiR Fleet",
      ],
      en: [
        "Lifts and lowers pallets on MiR Pallet Rack",
        "Stability with loads up to 1250 kg",
        "Integrates with MiR1350 and MiR Fleet",
      ],
    },
    "mir1350",
  ),
  mirSolution(
    "mir-1350-eu-pallet-lift",
    "MiR1350 EU Pallet Lift",
    "mir1350 eu pallet lift.svg",
    {
      es: "MiR1350 EU Pallet Lift",
      en: "MiR1350 EU Pallet Lift",
    },
    {
      es: "Manipulación y transporte estable de palés EU con el MiR1350.",
      en: "Stable EU pallet handling and transport with MiR1350.",
    },
    [
      {
        label: { es: "Velocidad máxima", en: "Max speed" },
        value: "1,2 m/s",
      },
      {
        label: { es: "Autonomía", en: "Runtime" },
        value: "10,5 h",
      },
      {
        label: { es: "Carga útil", en: "Payload" },
        value: "1250 kg",
      },
    ],
    {
      es: [
        "Eleva palés de forma autónoma desde MiR EU Pallet Rack",
        "Recoge, transporta y descarga palés sin intervención manual",
        "Libera al personal para tareas de mayor valor",
      ],
      en: [
        "Autonomously lifts pallets from MiR EU Pallet Rack",
        "Picks, transports, and unloads pallets without manual handling",
        "Frees staff for higher-value tasks",
      ],
    },
    "mir1350",
  ),
  mirSolution(
    "mir-1350-shelf-lift",
    "MiR1350 Shelf Lift",
    "mir1350 shelf lift.svg",
    {
      es: "MiR1350 Shelf Lift",
      en: "MiR1350 Shelf Lift",
    },
    {
      es: "¿Busca optimizar el transporte de cargas pesadas? Módulo MiR Shelf Lift para MiR600 y MiR1350.",
      en: "Looking to optimize heavy-load transport? MiR Shelf Lift module for MiR600 and MiR1350.",
    },
    [
      bilSpec(
        { es: "Aplicación", en: "Application" },
        "MiR Shelf Lift para MiR600 y MiR1350",
        "MiR Shelf Lift for MiR600 and MiR1350",
      ),
      bilSpec(
        { es: "Carga útil", en: "Payload" },
        "Hasta 500 kg (MiR600); hasta 1250 kg (MiR1350)",
        "Up to 500 kg (MiR600); up to 1250 kg (MiR1350)",
      ),
      bilSpec(
        { es: "Carros", en: "Carts" },
        "Un robot puede manipular varios carros",
        "One robot can handle multiple carts",
      ),
      bilSpec(
        { es: "Navegación", en: "Navigation" },
        "Autónoma, sin modificar instalaciones",
        "Autonomous, no facility changes",
      ),
      bilSpec(
        { es: "Seguridad", en: "Safety" },
        "Operación segura en entornos dinámicos",
        "Safe operation in dynamic environments",
      ),
    ],
    {
      es: [
        "Transporte optimizado de cargas pesadas",
        "Recogida y entrega autónoma de carros y estanterías",
        "Flexibilidad para diversos tamaños de carga",
      ],
      en: [
        "Optimized heavy-load transport",
        "Autonomous cart and shelf pick-up and delivery",
        "Flexibility for various load sizes",
      ],
    },
    "mir1350",
  ),
  mcErFlex(
    "mc250-7e",
    "MC250-7e",
    "102250",
    "mc250 7e.svg",
    "7,5 kg",
    "850 mm",
    {
      es: "MC250-7e",
      en: "MC250-7e",
    },
  ),
  mcErFlex(
    "mc250-12e",
    "MC250-12e",
    "102450",
    "mc250 12e.svg",
    "12,5 kg",
    "1300 mm",
    {
      es: "MC250-12e",
      en: "MC250-12e",
    },
  ),
  mcErFlex(
    "mc250-16e",
    "MC250-16e",
    "102650",
    "mc250 16e.svg",
    "16 kg",
    "900 mm",
    {
      es: "MC250-16e",
      en: "MC250-16e",
    },
  ),
  mcErFlex(
    "mc250-15",
    "MC250-15",
    "102850",
    "mc250 15.svg",
    "17,5 kg",
    "1300 mm",
    {
      es: "MC250-15",
      en: "MC250-15",
    },
  ),
  mcErFlex(
    "mc250-8-long",
    "MC250-8 Long",
    "103050",
    "mc250 8 long.svg",
    "10 kg",
    "1750 mm",
    {
      es: "MC250-8 Long",
      en: "MC250-8 Long",
    },
  ),
  mcErMax(
    "mc600-20",
    "MC600-20",
    "mc600 20.svg",
    "25 kg",
    "1750 mm",
    {
      es: "MC600-20",
      en: "MC600-20",
    },
  ),
  mcErMax(
    "mc600-30",
    "MC600-30",
    "mc600 30.svg",
    "35 kg",
    "1300 mm",
    {
      es: "MC600-30",
      en: "MC600-30",
    },
  ),
] as const;
