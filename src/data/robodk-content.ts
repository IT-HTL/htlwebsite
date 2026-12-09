/**
 * Contenido bento para `/soluciones/robodk` — simulación y programación asistida.
 */

import type { Locale } from "@/data/navigation";
import type { BentoCell } from "@/data/training-center-content";

export const robodkIntro: Record<Locale, string> = {
  es: "Con RoboDK modelamos tu celda, validamos secuencias y aceleramos la puesta en marcha antes de ocupar el robot físico. HTL integra simulación con Universal Robots, otros brazos compatibles y el resto de tu proyecto de automatización.",
  en: "With RoboDK we model your cell, validate sequences and speed up commissioning before tying up the physical robot. HTL integrates simulation with Universal Robots, other supported arms and the rest of your automation project.",
};

export const robodkHeroHighlights: Record<Locale, string>[] = [
  {
    es: "Celda digital y calendario de ciclo revisable con el equipo de producción",
    en: "Digital cell and cycle timeline you can review with production",
  },
  {
    es: "Menos pruebas a ciegas en planta y decisiones informadas sobre layout",
    en: "Fewer blind shop-floor trials and data-informed layout decisions",
  },
  {
    es: "Continuidad hasta programas finales y puesta en marcha asistida por HTL",
    en: "Continuity through final programs and HTL-assisted commissioning",
  },
];

/** Anclas previas a la rejilla bento (barra sticky). */
export const robodkPreAnchors = [
  {
    id: "robodk-metodologia",
    label: { es: "Metodología", en: "Methodology" },
  },
  {
    id: "robodk-stack",
    label: { es: "Stack técnico", en: "Technical stack" },
  },
] as const;

/** Ancla tras la rejilla (vitrina). */
export const robodkPostAnchors = [
  {
    id: "robodk-referencias",
    label: { es: "Referencias", en: "References" },
  },
] as const;

export const robodkMethodology = {
  title: {
    es: "De la idea al programa listo para planta",
    en: "From concept to shop-floor-ready programs",
  },
  intro: {
    es: "Cuatro fases con entregables claros: modelamos, simulamos y documentamos antes de ocupar el robot físico.",
    en: "Four phases with clear deliverables: we model, simulate and document before tying up the physical robot.",
  },
  steps: [
    {
      title: {
        es: "1 · Alcance y datos de entrada",
        en: "1 · Scope & inputs",
      },
      body: {
        es: "Revisión de piezas, ritmo objetivo, layout disponible y restricciones. Acordamos qué validar en simulación y qué quedará para prueba en robot.",
        en: "Review parts, target rate, available layout and constraints. We agree what to validate in simulation and what stays for on-robot prove-out.",
      },
    },
    {
      title: {
        es: "2 · Celda 3D y línea de base",
        en: "2 · 3D cell & baseline",
      },
      body: {
        es: "Construcción del modelo en RoboDK: robot, utillaje, estaciones y periféricos. Primera comprobación de alcance y choques.",
        en: "Build the RoboDK model: robot, tooling, stations and peripherals. First pass on reach and collisions.",
      },
    },
    {
      title: {
        es: "3 · Secuencias y escenarios",
        en: "3 · Sequences & scenarios",
      },
      body: {
        es: "Programación fuera de línea, variantes de ciclo y comparación de opciones (layout o herramienta). Registro de tiempos y supuestos para tu equipo.",
        en: "Offline programming, cycle variants and comparison of options (layout or tool). Logged timings and assumptions for your team.",
      },
    },
    {
      title: {
        es: "4 · Puesta en marcha en planta",
        en: "4 · Shop-floor commissioning",
      },
      body: {
        es: "Exportación o transferencia al controlador, checklist de arranque y soporte HTL durante los primeros lotes.",
        en: "Export or transfer to the controller, startup checklist and HTL support during early production runs.",
      },
    },
  ],
} as const;

export const robodkStackSection = {
  title: {
    es: "Herramientas y entorno",
    en: "Tools & environment",
  },
  intro: {
    es: "Piezas típicas del entorno de simulación que combinamos en proyectos RoboDK con HTL.",
    en: "Typical pieces of the simulation stack we combine on RoboDK projects with HTL.",
  },
  tags: [
    { es: "RoboDK", en: "RoboDK" },
    { es: "Universal Robots", en: "Universal Robots" },
    { es: "Importación CAD", en: "CAD import" },
    { es: "Detección de colisiones", en: "Collision detection" },
    { es: "Python / API", en: "Python / API" },
    { es: "Post-procesadores", en: "Post processors" },
    { es: "Calendario de ciclo", en: "Cycle timeline" },
    { es: "Simulación y planta", en: "Simulation & floor" },
  ],
} as const;

export const robodkShowcasePlaceholders = {
  title: {
    es: "Referencias visuales",
    en: "Visual references",
  },
  intro: {
    es: "Espacio para capturas de simulación, vídeos de celda y material de proyecto.",
    en: "Space for simulation screen grabs, cell videos and project visuals.",
  },
  items: [
    {
      id: "rd-ph-1",
      label: { es: "Vídeo de secuencia", en: "Sequence video" },
      hint: {
        es: "Clip del ciclo en RoboDK",
        en: "RoboDK cycle clip",
      },
    },
    {
      id: "rd-ph-2",
      label: { es: "Vista 3D de celda", en: "3D cell view" },
      hint: {
        es: "Isometría con zona de trabajo",
        en: "Isometric work envelope",
      },
    },
    {
      id: "rd-ph-3",
      label: { es: "Línea de tiempo", en: "Timeline" },
      hint: {
        es: "Movimientos y tiempos por fase",
        en: "Motions and times by phase",
      },
    },
    {
      id: "rd-ph-4",
      label: { es: "Programa generado", en: "Generated program" },
      hint: {
        es: "Extracto revisable con el cliente",
        en: "Client-reviewable excerpt",
      },
    },
  ],
} as const;

export const robodkCells: BentoCell[] = [
  {
    id: "olp",
    gridClass: "md:col-span-2 md:row-span-2",
    icon: "monitor",
    variant: "accent",
    title: {
      es: "Simulación y programación fuera de línea",
      en: "Simulation & offline programming",
    },
    description: {
      es: "Entorno RoboDK para ensayar movimientos, puntos de proceso y alternativas de herramienta sin detener líneas.",
      en: "RoboDK environment to trial motions, process points and tooling options without stopping lines.",
    },
    bullets: {
      es: [
        "Secuencias nominales y variantes de ciclo",
        "Exportación al controlador cuando proceda",
        "Documentación compartible con integración y mantenimiento",
      ],
      en: [
        "Nominal sequences and cycle variants",
        "Export to the controller when applicable",
        "Documentation integration and maintenance can share",
      ],
    },
  },
  {
    id: "layout",
    gridClass: "md:col-span-2",
    icon: "boxes",
    variant: "default",
    title: {
      es: "Layout y alcance en modelo 3D",
      en: "Layout & reach in 3D",
    },
    description: {
      es: "Comprobación de límites, interferencias y ubicación de periféricos antes de fijar chapas y utillaje.",
      en: "Check limits, clashes and peripheral placement before locking plates and tooling.",
    },
  },
  {
    id: "prove",
    gridClass: "md:col-span-2",
    icon: "scan",
    variant: "ember",
    title: {
      es: "Validar antes de invertir en hardware",
      en: "Prove before hardware spend",
    },
    description: {
      es: "Escenarios comparados (dos layouts, dos robots o dos ritmos) para alinear expectativas con capacidad real.",
      en: "Compared scenarios (two layouts, two robots or two rates) to align expectations with real capacity.",
    },
  },
  {
    id: "integration",
    gridClass: "md:col-span-2",
    icon: "wrench",
    variant: "violet",
    title: {
      es: "Integración con tu proyecto HTL",
      en: "Integration with your HTL project",
    },
    description: {
      es: "Misma hoja de ruta que celdas colaborativas, visión o AMR: simulación alimenta la validación ISO y la formación.",
      en: "Same roadmap as cobot, vision or AMR projects: simulation feeds ISO validation readiness and training.",
    },
  },
  {
    id: "cta-robodk",
    gridClass: "md:col-span-4",
    icon: "arrowRight",
    variant: "accent",
    isCta: true,
    title: {
      es: "Hablemos de tu aplicación en RoboDK",
      en: "Let's talk about your RoboDK application",
    },
    description: {
      es: "Desde un estudio puntual hasta el proyecto completo: te proponemos el alcance adecuado.",
      en: "From a focused study to a full project—we propose the right scope.",
    },
    ctaLinks: [
      {
        href: "/contacto",
        label: { es: "Contacto", en: "Contact" },
      },
      {
        href: "/servicios/simulations-capability",
        label: {
          es: "Capacidad de simulación",
          en: "Simulation capability",
        },
      },
    ],
  },
];
