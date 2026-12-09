/**
 * Celdas bento para `/soluciones/collaborative-station`.
 * Reutiliza `BentoCell` desde training-center para no duplicar el contrato grid/icon.
 */

import type { Locale } from "@/data/navigation";
import { PARTNER_UR_HREF } from "@/data/navigation";

import type { BentoCell } from "@/data/training-center-content";

export const collaborativeIntro: Record<Locale, string> = {
  es: "Estaciones colaborativas modulares sobre Universal Robots y periféricos Robotiq: misma plataforma, distintos procesos. Integramos diseño mecánico, seguridad y ciclo validado.",
  en: "Modular collaborative stations on Universal Robots and Robotiq peripherals: one platform, many processes. We integrate mechanical design, safety and a validated cycle.",
};

/** Viñetas bajo el hero (página enriquecida / barra de anclas). */
export const collaborativeHeroHighlights: Record<Locale, string>[] = [
  {
    es: "Misma plataforma UR + ecosistema Robotiq para varios procesos",
    en: "Same UR platform + Robotiq ecosystem for multiple processes",
  },
  {
    es: "Ingeniería de celda y validación ISO 10218 / ISO/TS 15066",
    en: "Cell engineering and ISO 10218 / ISO/TS 15066 validation",
  },
  {
    es: "Utillaje, ciclo y puesta en marcha con trazabilidad y formación",
    en: "Tooling, cycle and commissioning with traceability and training",
  },
];

/** Anclas previas a la rejilla de procesos (barra sticky). */
export const collaborativePreAnchors = [
  {
    id: "colab-metodologia",
    label: { es: "Metodología", en: "Methodology" },
  },
  {
    id: "colab-stack",
    label: { es: "Stack & normativa", en: "Stack & standards" },
  },
] as const;

/** Ancla tras la rejilla (vitrina / placeholders). */
export const collaborativePostAnchors = [
  {
    id: "colab-vitrina",
    label: { es: "Referencias", en: "References" },
  },
] as const;

export const collaborativeMethodology = {
  title: {
    es: "Cómo llevamos tu estación a producción",
    en: "How we take your station into production",
  },
  intro: {
    es: "Un recorrido claro de descubrimiento a operación estable: cada fase deja entregables revisables y reduce riesgo antes de que el cobot llegue a planta.",
    en: "A clear path from discovery to steady-state operation: each phase produces reviewable deliverables and reduces risk before the cobot hits the floor.",
  },
  steps: [
    {
      title: {
        es: "1 · Descubrimiento y alcance",
        en: "1 · Discovery & scope",
      },
      body: {
        es: "Taller con producción y mantenimiento: piezas, cadencia requerida, restricciones de layout, normativa local y expectativas de trazabilidad. Salida: alcance firmado y riesgos explícitos.",
        en: "Workshop with production and maintenance: parts, required cadence, layout constraints, local standards and traceability expectations. Outcome: signed scope and explicit risks.",
      },
    },
    {
      title: {
        es: "2 · Ingeniería y mock-up",
        en: "2 · Engineering & mock-up",
      },
      body: {
        es: "Diseño mecánico del utillaje, comprobación del alcance del robot en modelo digital, secuencia nominal en simulación y primeros ciclos en banco antes de congelar hardware.",
        en: "Mechanical design of tooling, robot reach verified in a digital model, nominal sequence in simulation and first cycles on a bench before freezing hardware.",
      },
    },
    {
      title: {
        es: "3 · Seguridad y validación",
        en: "3 · Safety & validation",
      },
      body: {
        es: "Estudio ISO 10218 / ISO/TS 15066, zonas y modos reducidos, procedimientos de bloqueo de energía donde aplique, validación de ciclo con lotes piloto y registro de parámetros para calidad.",
        en: "ISO 10218 / ISO/TS 15066 study, zones and reduced modes, energy isolation procedures where applicable, cycle validation with pilot runs and parameter logging for quality.",
      },
    },
    {
      title: {
        es: "4 · Puesta en marcha y soporte",
        en: "4 · Commissioning & support",
      },
      body: {
        es: "Entrega documentada, formación por roles, transferencia al equipo de mantenimiento y acuerdos de soporte remoto o en planta según criticidad.",
        en: "Documented delivery, role-based training, transfer to the maintenance team and remote or on-site support agreements based on criticality.",
      },
    },
  ],
} as const;

export const collaborativeStackSection = {
  title: {
    es: "Tecnología y marco normativo",
    en: "Technology and standards framework",
  },
  intro: {
    es: "Herramientas y estándares que solemos integrar en este tipo de proyectos.",
    en: "Tools and standards we commonly integrate in this type of project.",
  },
  tags: [
    { es: "Universal Robots", en: "Universal Robots" },
    { es: "Robotiq", en: "Robotiq" },
    { es: "PolyScope · URCap", en: "PolyScope · URCap" },
    { es: "ISO 10218", en: "ISO 10218" },
    { es: "ISO/TS 15066", en: "ISO/TS 15066" },
    { es: "Visión 2D/3D", en: "2D/3D vision" },
    { es: "EtherNet/IP · Profinet", en: "EtherNet/IP · Profinet" },
    { es: "DFMA · utillaje", en: "DFMA · tooling" },
    { es: "RoboDK / simulación", en: "RoboDK / simulation" },
    { es: "Trazabilidad MES", en: "MES traceability" },
  ],
} as const;

export const collaborativeShowcasePlaceholders = {
  title: {
    es: "Referencias visuales",
    en: "Visual references",
  },
  intro: {
    es: "Espacio reservado para material gráfico del proyecto.",
    en: "Reserved space for project graphics.",
  },
  items: [
    {
      id: "ph-1",
      label: { es: "Vídeo de ciclo", en: "Cycle video" },
      hint: {
        es: "Clip corto del robot en operación estable",
        en: "Short clip of the robot in steady operation",
      },
    },
    {
      id: "ph-2",
      label: { es: "Layout de celda", en: "Cell layout" },
      hint: {
        es: "Vista superior / isométrica con zonas de seguridad",
        en: "Top / isometric view with safety zones",
      },
    },
    {
      id: "ph-3",
      label: { es: "Detalle de utillaje", en: "Tooling detail" },
      hint: {
        es: "Primer plano de mecanizado y guías de pieza",
        en: "Machining and part-guiding close-up",
      },
    },
    {
      id: "ph-4",
      label: { es: "Panel de operador", en: "Operator panel" },
      hint: {
        es: "PolyScope / HMI y mensajes de estado",
        en: "PolyScope / HMI and status messaging",
      },
    },
  ],
} as const;

export const collaborativeStationCells: BentoCell[] = [
  {
    id: "welding",
    gridClass: "md:col-span-2 md:row-span-2",
    icon: "flame",
    variant: "ember",
    title: { es: "Soldadura", en: "Welding" },
    description: {
      es: "MIG/TIG asistidos por cobot: repetibilidad, trazabilidad de parámetros y menos retrabajos frente a puestos manuales.",
      en: "Cobot-assisted MIG/TIG: repeatability, parameter traceability and less rework vs. manual stations.",
    },
  },
  {
    id: "inspection",
    gridClass: "md:col-span-2",
    icon: "scan",
    variant: "accent",
    title: { es: "Inspección", en: "Inspection" },
    description: {
      es: "Visión 2D/3D y secuencias de medición en línea con rechazo automático y registro para calidad.",
      en: "2D/3D vision and in-line measurement with auto reject and quality logging.",
    },
  },
  {
    id: "insertion",
    gridClass: "md:col-span-2",
    icon: "packageOpen",
    variant: "violet",
    title: { es: "Inserción", en: "Insertion" },
    description: {
      es: "Ensamble de insertos y componentes delicados con fuerza controlada y guiado por fuerza/torque.",
      en: "Delicate inserts and subassemblies with force control and guided force/torque.",
    },
  },
  {
    id: "screw",
    gridClass: "md:col-span-2",
    icon: "nut",
    variant: "default",
    title: { es: "Atornillado", en: "Screwdriving" },
    description: {
      es: "Avances con tornillo inteligente: torque, ángulo, trazabilidad por estación y alertas de Poka-Yoke.",
      en: "Smart fastening: torque, angle, per-station traceability and poka-yoke alerts.",
    },
  },
  {
    id: "assembly",
    gridClass: "md:col-span-2",
    icon: "boxes",
    variant: "default",
    title: { es: "Ensamble", en: "Assembly" },
    description: {
      es: "Secuencias multi-paso con utillajes modulares y validación en cada hito del subensamble.",
      en: "Multi-step sequences with modular tooling and validation at each subassembly milestone.",
    },
  },
  {
    id: "labeling",
    gridClass: "md:col-span-2",
    icon: "tag",
    variant: "accent",
    title: { es: "Etiquetado", en: "Labeling" },
    description: {
      es: "Aplicación de etiquetas y marcaje con verificación de lectura (cámara o escáner) antes de liberar pieza.",
      en: "Labeling and marking with read verification (camera or scanner) before part release.",
    },
  },
  {
    id: "cta-collab",
    gridClass: "md:col-span-4",
    icon: "arrowRight",
    variant: "accent",
    isCta: true,
    title: {
      es: "Diseñemos tu estación colaborativa",
      en: "Let's design your collaborative station",
    },
    description: {
      es: "Mock-up digital, DFMA, estudio de seguridad ISO 10218 / ISO/TS 15066 y entrega llave en mano con training incluido.",
      en: "Digital mock-up, DFMA, ISO 10218 / ISO/TS 15066 safety study and turnkey delivery with training included.",
    },
    ctaLinks: [
      {
        href: PARTNER_UR_HREF,
        label: {
          es: "Universal Robots",
          en: "Universal Robots",
        },
      },
      {
        href: "/partners/robotiq",
        label: { es: "Robotiq", en: "Robotiq" },
      },
    ],
  },
];
