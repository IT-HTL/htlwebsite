/**
 * Copy bilingüe de la landing principal (Paletizador Colaborativo HTL).
 * Fuente: DOCX ES/EN + mockup definitivo.
 */

export type LocaleCopy = { es: string; en: string };

export const PALLETIZER_RED = "#C41E24";

/** Ancla de la sección «¿SU APLICACIÓN ES VIABLE?» (formulario de evaluación). */
export const PALLETIZER_EVALUATION_SECTION_ID = "evaluacion";
export const PALLETIZER_EVALUATION_HREF = `#${PALLETIZER_EVALUATION_SECTION_ID}`;

export const palletizerSeo = {
  title: {
    es: "Paletizador colaborativo en México | Robotiq PE20 + HTL",
    en: "Collaborative palletizer in Mexico | Robotiq PE20 + HTL",
  },
  description: {
    es: "Paletizador colaborativo PE20 con UR20, conveyors a medida, EOAT HTL, seguridad, instalación, capacitación, refacciones y soporte local en México.",
    en: "PE20 collaborative palletizer with UR20, custom conveyors, HTL EOAT, safety, installation, training, spare parts, and local support in Mexico.",
  },
};

export const palletizerLanding = {
  hero: {
    kicker: {
      es: "PALETIZADO COLABORATIVO DE FIN DE LÍNEA",
      en: "COLLABORATIVE END-OF-LINE PALLETIZING",
    },
    titleLines: {
      es: ["Paletizado colaborativo", "diseñado alrededor", "de su línea"],
      en: ["Collaborative palletizing", "designed around", "your line"],
    },
    title: {
      es: "Paletizado colaborativo diseñado alrededor de su línea",
      en: "Collaborative palletizing designed around your line",
    },
    subtitle: {
      es: "Tecnología Robotiq PE20, conveyors fabricados a medida y herramientas de fin de línea diseñadas por HTL para su producto, ritmo y espacio.",
      en: "Robotiq PE20 technology, custom-built conveyors, and end-of-line tooling designed by HTL for your product, rate, and available space.",
    },
    ctaPrimary: {
      es: "Evaluar mi aplicación",
      en: "Evaluate my application",
    },
    ctaSecondary: {
      es: "Configurar paletizador",
      en: "Configure the palletizer",
    },
    microcopy: {
      es: "Comparta peso, dimensiones, patrón, altura de pallet, velocidad y layout.",
      en: "Share weight, dimensions, pattern, pallet height, line rate, and layout.",
    },
    microIcons: {
      es: "Conveyor, EOAT, software, seguridad e integración.",
      en: "Conveyor, EOAT, software, safety, and integration.",
    },
  },

  stats: {
    items: [
      {
        id: "weight",
        prefix: { es: "Hasta", en: "Up to" },
        value: { es: "20 kg", en: "20 kg" },
        label: { es: "Producto", en: "Product" },
        icon: "weight" as const,
        countTo: 20,
      },
      {
        id: "rate",
        prefix: { es: "Hasta", en: "Up to" },
        value: { es: "13 cajas/min", en: "13 boxes/min" },
        label: { es: "Rendimiento", en: "Throughput" },
        icon: "boxes" as const,
        countTo: 13,
      },
      {
        id: "height",
        prefix: { es: "Hasta", en: "Up to" },
        value: { es: "2,200 mm", en: "2,200 mm" },
        label: { es: "Altura de pallet", en: "Pallet height" },
        icon: "height" as const,
        countTo: 2200,
      },
      {
        id: "delivery",
        prefix: { es: "", en: "" },
        value: { es: "6–10 semanas", en: "6–10 weeks" },
        label: { es: "Entrega estimada", en: "Estimated delivery" },
        icon: "calendar" as const,
        countTo: null,
      },
    ],
    disclaimer: {
      es: "Capacidades sujetas a producto, EOAT, patrón, trayectoria y condiciones de línea.",
      en: "Capacities subject to product, EOAT, pattern, trajectory, and line conditions.",
    },
  },

  endOfLine: {
    eyebrow: {
      es: "SOLUCIÓN DE FIN DE LÍNEA",
      en: "END-OF-LINE SOLUTION",
    },
    titleLines: {
      es: [
        "No vendemos sólo el robot.",
        "Entregamos el final de línea completo.",
      ],
      en: [
        "We don’t just sell the robot.",
        "We deliver the complete end-of-line.",
      ],
    },
    title: {
      es: "No vendemos sólo el robot. Entregamos el final de línea completo.",
      en: "We don’t just sell the robot. We deliver the complete end-of-line.",
    },
    body: {
      es: "Integramos robot, conveyors, EOAT, controles y seguridad en una celda probada y documentada. Un solo integrador local, un solo responsable, un solo objetivo: tu producción.",
      en: "We integrate robot, conveyors, EOAT, controls, and safety into a proven, documented cell. One local integrator, one owner, one goal: your production.",
    },
    bodyParagraphs: {
      es: [
        "Integramos robot, conveyors, EOAT, controles y seguridad en una celda probada y documentada.",
        "Un solo integrador local, un solo responsable, un solo objetivo: tu producción.",
      ],
      en: [
        "We integrate robot, conveyors, EOAT, controls, and safety into a proven, documented cell.",
        "One local integrator, one owner, one goal: your production.",
      ],
    },
    pillars: {
      es: ["UN SOLO INTEGRADOR", "UNA SOLA RESPONSABILIDAD", "UNA SOLUCIÓN COMPLETA"],
      en: ["ONE INTEGRATOR", "ONE RESPONSIBILITY", "ONE COMPLETE SOLUTION"],
    },
    higherLoadQ: {
      es: "¿Necesita mayor carga?",
      en: "Need higher payload?",
    },
    higherLoad: {
      es: "Consulte otras configuraciones →",
      en: "See other configurations →",
    },
    /** Posiciones % sobre el render (desktop) — callouts del mockup */
    annotations: [
      {
        n: 1,
        label: { es: "Robotiq PE20 + UR20", en: "Robotiq PE20 + UR20" },
        top: "8%",
        left: "58%",
        side: "right" as const,
      },
      {
        n: 2,
        label: {
          es: "Conveyor HTL a medida",
          en: "Custom HTL conveyor",
        },
        top: "22%",
        left: "62%",
        side: "right" as const,
      },
      {
        n: 3,
        label: {
          es: "EOAT diseñado para el producto",
          en: "EOAT designed for the product",
        },
        top: "38%",
        left: "68%",
        side: "right" as const,
      },
      {
        n: 4,
        label: {
          es: "Detección y posicionamiento",
          en: "Detection and positioning",
        },
        top: "48%",
        left: "70%",
        side: "right" as const,
      },
      {
        n: 5,
        label: { es: "Seguridad funcional", en: "Functional safety" },
        top: "58%",
        left: "72%",
        side: "right" as const,
      },
      {
        n: 6,
        label: { es: "PLC, HMI e interfaces", en: "PLC, HMI and interfaces" },
        top: "70%",
        left: "68%",
        side: "right" as const,
      },
      {
        n: 7,
        label: {
          es: "Una o dos zonas de pallet",
          en: "One or two pallet zones",
        },
        top: "84%",
        left: "55%",
        side: "right" as const,
      },
    ],
  },

  twoRoutes: {
    title: {
      es: "DOS RUTAS, UN SOLO INTEGRADOR",
      en: "TWO ROUTES, ONE INTEGRATOR",
    },
    robotiq: {
      title: { es: "Plataforma Robotiq PE20", en: "Robotiq PE20 platform" },
      subtitle: {
        es: "Arquitectura estandarizada, software de patrones, PowerPick y rápida implementación.",
        en: "Standardized architecture, pattern software, PowerPick, and fast implementation.",
      },
      bullets: [
        {
          es: "Robot ligero, preciso y colaborativo",
          en: "Light, precise, collaborative robot",
        },
        {
          es: "Software de patrones y HMI intuitiva",
          en: "Pattern software and intuitive HMI",
        },
        {
          es: "Ecosistema Robotiq validado",
          en: "Validated Robotiq ecosystem",
        },
      ],
    },
    htl: {
      title: { es: "Ingeniería local HTL", en: "HTL local engineering" },
      subtitle: {
        es: "Conveyors, EOAT, periferia, controles e interfaces configurados alrededor de la línea.",
        en: "Conveyors, EOAT, peripherals, controls, and interfaces configured around the line.",
      },
      bullets: [
        {
          es: "Conveyors a medida y layout flexible",
          en: "Custom conveyors and flexible layout",
        },
        {
          es: "EOAT diseñado para su producto",
          en: "EOAT designed for your product",
        },
        {
          es: "Integración con PLC, redes y periféricos",
          en: "Integration with PLC, networks, and peripherals",
        },
      ],
    },
    closing: {
      es: "Seleccionamos tecnología estándar donde aporta velocidad e ingeniería local donde genera valor.",
      en: "We select standard technology where it provides speed and local engineering where it creates value.",
    },
  },

  conveyor: {
    title: {
      es: "EL CONVEYOR TAMBIÉN FORMA PARTE DEL CICLO",
      en: "THE CONVEYOR IS ALSO PART OF THE CYCLE",
    },
    bullets: [
      {
        es: "Alimentación y acumulación",
        en: "Feeding and accumulation",
      },
      {
        es: "Guías, topes y centrado",
        en: "Guides, stops, and centering",
      },
      {
        es: "Sensores e interlocks",
        en: "Sensors and interlocks",
      },
      {
        es: "Periferia compatible con la línea",
        en: "Line-compatible periphery",
      },
    ],
  },

  eoat: {
    title: {
      es: "UNA HERRAMIENTA DISEÑADA PARA EL PRODUCTO",
      en: "A TOOL DESIGNED FOR THE PRODUCT",
    },
    bullets: [
      {
        es: "Vacío de una o múltiples zonas",
        en: "Single- or multi-zone vacuum",
      },
      {
        es: "Multipick cuando es viable",
        en: "Multipick when viable",
      },
      {
        es: "Clamps o soluciones híbridas",
        en: "Clamps or hybrid solutions",
      },
      {
        es: "Materiales según el rubro",
        en: "Materials by industry",
      },
    ],
  },

  form: {
    title: {
      es: "¿SU APLICACIÓN ES VIABLE?",
      en: "IS YOUR APPLICATION VIABLE?",
    },
    body: {
      es: "Comparta los datos clave de su producto y línea para una evaluación técnica sin compromiso.",
      en: "Share key product and line data for a no-obligation technical evaluation.",
    },
    confidential: {
      es: "Su información se maneja de forma confidencial.",
      en: "Your information is handled confidentially.",
    },
    submit: {
      es: "Solicitar evaluación técnica",
      en: "Request technical evaluation",
    },
    success: {
      es: "Recibimos su solicitud. Un especialista HTL le contactará pronto.",
      en: "We received your request. An HTL specialist will contact you soon.",
    },
    error: {
      es: "No pudimos enviar la solicitud. Intente de nuevo o escriba a contacto.",
      en: "We could not send the request. Try again or email contact.",
    },
    fields: {
      name: { es: "Nombre", en: "Name" },
      email: { es: "Correo", en: "Email" },
      company: { es: "Empresa", en: "Company" },
      phone: { es: "Teléfono", en: "Phone" },
      product: { es: "Producto", en: "Product" },
      weight: { es: "Peso por unidad (kg)", en: "Unit weight (kg)" },
      dimensions: {
        es: "Dimensiones (L × A × H mm)",
        en: "Dimensions (L × W × H mm)",
      },
      boxesPerMin: { es: "Cajas por minuto", en: "Boxes per minute" },
      palletType: { es: "Tipo de pallet", en: "Pallet type" },
      pattern: { es: "Patrón de estiba", en: "Stacking pattern" },
      palletHeight: { es: "Altura de pallet (mm)", en: "Pallet height (mm)" },
      layout: {
        es: "Layout / Espacio disponible",
        en: "Layout / Available space",
      },
      file: {
        es: "Archivo adjunto (opcional)",
        en: "Attachment (optional)",
      },
      fileHint: {
        es: "Arrastra tu archivo o haz clic para seleccionar (PDF, DWG, JPG, PNG)",
        en: "Drag a file or click to select (PDF, DWG, JPG, PNG)",
      },
    },
    placeholders: {
      select: { es: "Seleccione", en: "Select" },
      weight: { es: "Ej. 5.0", en: "e.g. 5.0" },
      dimensions: { es: "Ej. 300 × 200 × 150", en: "e.g. 300 × 200 × 150" },
      boxes: { es: "Ej. 10", en: "e.g. 10" },
      height: { es: "Ej. 1800", en: "e.g. 1800" },
      layout: { es: "Describe tu layout", en: "Describe your layout" },
    },
    productOptions: [
      { value: "caja", es: "Caja", en: "Case / box" },
      { value: "saco", es: "Saco", en: "Bag" },
      { value: "cubeta", es: "Cubeta", en: "Pail" },
      { value: "charola", es: "Charola", en: "Tray" },
      { value: "otro", es: "Otro", en: "Other" },
    ],
    palletOptions: [
      { value: "1200x1000", es: "1200 × 1000", en: "1200 × 1000" },
      { value: "1200x800", es: "1200 × 800", en: "1200 × 800" },
      { value: "48x40", es: "48 × 40 in", en: "48 × 40 in" },
      { value: "otro", es: "Otro", en: "Other" },
    ],
    patternOptions: [
      { value: "column", es: "Columnar", en: "Column" },
      { value: "interlocked", es: "Entrelazado", en: "Interlocked" },
      { value: "custom", es: "Personalizado", en: "Custom" },
      { value: "unknown", es: "Por definir", en: "To be defined" },
    ],
  },

  process: {
    title: {
      es: "DE LA MUESTRA AL ARRANQUE, CON UN SOLO RESPONSABLE.",
      en: "FROM SAMPLE TO START-UP, WITH ONE OWNER.",
    },
    steps: [
      {
        n: 1,
        title: { es: "Diagnóstico", en: "Discovery" },
        desc: {
          es: "Revisamos datos, producto y línea.",
          en: "We review data, product, and line.",
        },
        icon: "diagnose" as const,
      },
      {
        n: 2,
        title: { es: "Prueba de agarre", en: "Grip test" },
        desc: {
          es: "Validamos EOAT y condiciones.",
          en: "We validate EOAT and conditions.",
        },
        icon: "grip" as const,
      },
      {
        n: 3,
        title: { es: "Simulación", en: "Simulation" },
        desc: {
          es: "Probamos patrón, ciclos y layout.",
          en: "We test pattern, cycles, and layout.",
        },
        icon: "simulate" as const,
      },
      {
        n: 4,
        title: { es: "Diseño", en: "Design" },
        desc: {
          es: "Ingeniería mecánica, eléctrica y controles.",
          en: "Mechanical, electrical, and controls engineering.",
        },
        icon: "design" as const,
      },
      {
        n: 5,
        title: { es: "FAT", en: "FAT" },
        desc: {
          es: "Pruebas en fábrica y documentación.",
          en: "Factory tests and documentation.",
        },
        icon: "fat" as const,
      },
      {
        n: 6,
        title: { es: "Instalación", en: "Installation" },
        desc: {
          es: "Montaje, integración y capacitación.",
          en: "Assembly, integration, and training.",
        },
        icon: "install" as const,
      },
      {
        n: 7,
        title: { es: "Continuidad", en: "Continuity" },
        desc: {
          es: "Soporte, refacciones y mejoras.",
          en: "Support, spare parts, and upgrades.",
        },
        icon: "continuity" as const,
      },
    ],
  },

  continuity: {
    title: {
      es: "CONTINUIDAD OPERATIVA Y COSTO TOTAL DE PROPIEDAD",
      en: "OPERATIONAL CONTINUITY AND TOTAL COST OF OWNERSHIP",
    },
    cards: [
      {
        icon: "shield" as const,
        title: {
          es: "Garantía y refacciones",
          en: "Warranty and spare parts",
        },
        body: {
          es: "Garantía de fábrica del robot, conveyors y EOAT diseñados por HTL.",
          en: "Factory warranty for the robot, conveyors, and HTL-designed EOAT.",
        },
      },
      {
        icon: "headset" as const,
        title: {
          es: "Soporte remoto y en planta",
          en: "Remote and on-site support",
        },
        body: {
          es: "Atención técnica remota y visitas programadas cuando lo requiera.",
          en: "Remote technical support and scheduled visits when required.",
        },
      },
      {
        icon: "tools" as const,
        title: {
          es: "Mantenimiento preventivo",
          en: "Preventive maintenance",
        },
        body: {
          es: "Programas anuales para maximizar disponibilidad y vida útil.",
          en: "Annual programs to maximize uptime and useful life.",
        },
      },
      {
        icon: "chart" as const,
        title: {
          es: "Escalación con UR + Robotiq",
          en: "Escalation with UR + Robotiq",
        },
        body: {
          es: "Actualice capacidades y herramientas sin reemplazar la celda.",
          en: "Upgrade capabilities and tools without replacing the cell.",
        },
      },
      {
        icon: "mexico" as const,
        title: {
          es: "Refacciones críticas disponibles en México",
          en: "Critical spare parts available in Mexico",
        },
        body: {
          es: "Inventario local para reducir tiempos de recuperación ante una falla.",
          en: "Local inventory to reduce recovery time after a fault.",
        },
      },
    ],
  },

  trust: [
    {
      icon: "gears" as const,
      label: {
        es: "Tecnologías colaborativas desde 2016",
        en: "Collaborative technologies since 2016",
      },
    },
    {
      icon: "users" as const,
      label: {
        es: "Más de 400 cobots instalados",
        en: "More than 400 cobots installed",
      },
    },
    {
      icon: "robot" as const,
      label: {
        es: "GSI de Teradyne Robotics",
        en: "Teradyne Robotics GSI",
      },
    },
    {
      icon: "badge" as const,
      label: {
        es: "Robotiq Expert Partner 2026",
        en: "Robotiq Expert Partner 2026",
      },
    },
    {
      icon: "pin" as const,
      label: {
        es: "Ingeniería, capacitación y soporte en México",
        en: "Engineering, training, and support in Mexico",
      },
    },
  ],

  faq: {
    title: {
      es: "PREGUNTAS FRECUENTES SOBRE PALETIZADO COLABORATIVO",
      en: "FREQUENTLY ASKED QUESTIONS ABOUT COLLABORATIVE PALLETIZING",
    },
    items: [
      {
        q: {
          es: "¿Qué productos puede manipular?",
          en: "What products can it handle?",
        },
        a: {
          es: "La configuración principal está orientada a cajas y empaques de hasta 20 kg. También evaluamos charolas, sacos, cubetas y otros formatos mediante muestras, dimensiones, material y estabilidad.",
          en: "The primary configuration is oriented toward cases and packaging up to 20 kg. We also evaluate trays, bags, pails, and other formats through samples, dimensions, material, and stability.",
        },
      },
      {
        q: {
          es: "¿HTL fabrica el conveyor y el EOAT?",
          en: "Does HTL manufacture the conveyor and EOAT?",
        },
        a: {
          es: "Sí. Diseñamos conveyors, guías, topes, centradores, detección y herramientas de fin de brazo según producto, rubro, layout y estándar mecánico.",
          en: "Yes. We design conveyors, guides, stops, centering devices, sensing, and end-of-arm tooling based on product, industry, layout, and mechanical standard.",
        },
      },
      {
        q: {
          es: "¿Qué información necesito para evaluar mi aplicación?",
          en: "What information do I need to evaluate my application?",
        },
        a: {
          es: "Peso y dimensiones, fotografías o muestra, cajas por minuto, tipo y patrón de pallet, altura máxima, layout y estándar eléctrico o de comunicación.",
          en: "Weight and dimensions, photos or a sample, boxes per minute, pallet type and pattern, maximum height, layout, and electrical or communication standard.",
        },
      },
      {
        q: {
          es: "¿Cuántas cajas por minuto puede paletizar?",
          en: "How many boxes per minute can it palletize?",
        },
        a: {
          es: "Puede alcanzar hasta 13 cajas por minuto. El resultado final depende del patrón, distancia de toma, orientación, peso, altura y condiciones reales de la línea.",
          en: "It can reach up to 13 boxes per minute. The final result depends on pattern, pick distance, orientation, weight, height, and actual line conditions.",
        },
      },
      {
        q: {
          es: "¿Puede integrarse con mi PLC y línea actual?",
          en: "Can it integrate with my PLC and existing line?",
        },
        a: {
          es: "Sí. Definimos señales, interlocks, HMI y comunicaciones industriales con los equipos aguas arriba y aguas abajo.",
          en: "Yes. We define signals, interlocks, HMI, and industrial communications with upstream and downstream equipment.",
        },
      },
      {
        q: {
          es: "¿Qué garantía, soporte y refacciones ofrece HTL?",
          en: "What warranty, support, and spare parts does HTL offer?",
        },
        a: {
          es: "HTL es el punto de contacto local para diagnóstico, soporte, mantenimiento, garantía, refacciones y escalación con Universal Robots y Robotiq.",
          en: "HTL is the local point of contact for diagnostics, support, maintenance, warranty, spare parts, and escalation with Universal Robots and Robotiq.",
        },
      },
    ],
  },

  finalCta: {
    title: {
      es: "Envíenos una caja. Nosotros diseñamos el resto del final de línea.",
      en: "Send us one box. We will design the rest of the end-of-line.",
    },
    primary: {
      es: "Evaluar mi aplicación",
      en: "Evaluate my application",
    },
    secondary: {
      es: "Hablar con un especialista",
      en: "Talk to a specialist",
    },
  },

  media: {
    system: "/media/palletizer/system.png",
    dualPallet: "/media/palletizer/dual-pallet.jpg",
    eolCell: "/media/palletizer/eol-cell.webp",
    conveyor: "/media/palletizer/conveyor.png",
    heroStill: "/media/palletizer/hero-still.jpg",
  },
} as const;

export type PalletizerLanding = typeof palletizerLanding;
