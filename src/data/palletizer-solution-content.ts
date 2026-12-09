/**
 * Copy bilingüe — landing HTL Palletizer Solution (propuesta Stitch).
 * Usa tokens de tema del sitio (oscuro/claro).
 */

export type LocaleCopy = { es: string; en: string };

export const PALLETIZER_CONFIGURATOR_SECTION_ID = "configurador";
export const PALLETIZER_CONFIGURATOR_HREF = `#${PALLETIZER_CONFIGURATOR_SECTION_ID}`;
export const PALLETIZER_CONFIGS_SECTION_ID = "configuraciones";
export const PALLETIZER_CONFIGS_HREF = `#${PALLETIZER_CONFIGS_SECTION_ID}`;

export const palletizerSolution = {
  hero: {
    kicker: {
      es: "HTL Palletizer Solution",
      en: "HTL Palletizer Solution",
    },
    title: {
      es: "Paletizado colaborativo al final de su línea",
      en: "Collaborative palletizing at the end of your line",
    },
    subtitle: {
      es: "Tecnología Robotiq, robots Universal Robots, conveyors y herramentales desarrollados por HTL.",
      en: "Robotiq technology, Universal Robots arms, conveyors and tooling engineered by HTL.",
    },
    ctaPrimary: {
      es: "Encontrar configuración",
      en: "Find your configuration",
    },
    ctaSecondary: {
      es: "Evaluar mi aplicación",
      en: "Evaluate my application",
    },
    visualBadge: {
      es: "PE20 + UR20",
      en: "PE20 + UR20",
    },
    visualLabel: {
      es: "Configuración principal",
      en: "Primary configuration",
    },
    stats: [
      {
        id: "configs",
        value: { es: "6", en: "6" },
        label: { es: "configuraciones", en: "configurations" },
        icon: "grid" as const,
      },
      {
        id: "payload",
        value: { es: "11.5 – 32 kg", en: "11.5 – 32 kg" },
        label: { es: "rango de carga", en: "payload range" },
        icon: "scale" as const,
      },
      {
        id: "cycles",
        value: { es: "Hasta 13", en: "Up to 13" },
        label: { es: "ciclos/min", en: "cycles/min" },
        icon: "clock" as const,
      },
    ],
  },

  criteria: {
    title: {
      es: "La configuración correcta depende del producto y del proceso, no sólo del peso.",
      en: "The right configuration depends on product and process — not weight alone.",
    },
    body: {
      es: "Cada línea es diferente. Analizamos su producto, patrón de paletizado, condiciones de infeed y espacio disponible para recomendar la solución que mejor se ajuste a sus necesidades.",
      en: "Every line is different. We analyze your product, pallet pattern, infeed conditions, and available space to recommend the solution that fits best.",
    },
    items: [
      {
        id: "product",
        title: { es: "Producto", en: "Product" },
        body: {
          es: "Tamaño, peso, estabilidad",
          en: "Size, weight, stability",
        },
        icon: "box" as const,
      },
      {
        id: "pattern",
        title: { es: "Patrón", en: "Pattern" },
        body: {
          es: "Tipo de pallet y acomodo",
          en: "Pallet type and layout",
        },
        icon: "layout" as const,
      },
      {
        id: "height",
        title: { es: "Altura", en: "Height" },
        body: {
          es: "Altura final del pallet",
          en: "Final pallet height",
        },
        icon: "height" as const,
      },
      {
        id: "cadence",
        title: { es: "Cadencia", en: "Cadence" },
        body: {
          es: "Ciclos requeridos",
          en: "Required cycles",
        },
        icon: "timer" as const,
      },
      {
        id: "space",
        title: { es: "Espacio", en: "Space" },
        body: {
          es: "Layout y área disponible",
          en: "Layout and floor space",
        },
        icon: "ruler" as const,
      },
      {
        id: "infeed",
        title: { es: "Infeed", en: "Infeed" },
        body: {
          es: "Condiciones del conveyor existente",
          en: "Existing conveyor conditions",
        },
        icon: "conveyor" as const,
      },
    ],
  },

  configurator: {
    title: {
      es: "Prepare su evaluación en menos de 2 minutos",
      en: "Prepare your evaluation in under 2 minutes",
    },
    subtitle: {
      es: "Comparta los datos de la aplicación. Mientras avanza, puede revisar las configuraciones publicadas. Al terminar, la selección queda en revisión de Ingeniería.",
      en: "Share the application data. While you advance, you can review the published configurations. When you finish, selection stays with Engineering review.",
    },
    steps: [
      { id: "product", label: { es: "Producto", en: "Product" } },
      { id: "pallet", label: { es: "Pallet", en: "Pallet" } },
      { id: "process", label: { es: "Proceso", en: "Process" } },
      { id: "result", label: { es: "Resultado", en: "Result" } },
    ],
    productForm: {
      heading: { es: "Datos del producto", en: "Product data" },
      type: { es: "Tipo de producto", en: "Product type" },
      typeOptions: [
        {
          value: "caja",
          label: {
            es: "Caja de cartón estándar / corrugada",
            en: "Standard / corrugated carton",
          },
        },
        {
          value: "saco",
          label: { es: "Saco / Bolsa", en: "Bag / sack" },
        },
        {
          value: "charola",
          label: {
            es: "Charola termoformada",
            en: "Thermoformed tray",
          },
        },
        {
          value: "paquete",
          label: {
            es: "Paquete termoencogible",
            en: "Shrink-wrapped pack",
          },
        },
      ],
      length: { es: "Largo (L)", en: "Length (L)" },
      width: { es: "Ancho (W)", en: "Width (W)" },
      height: { es: "Alto (H)", en: "Height (H)" },
      weight: { es: "Peso por unidad", en: "Unit weight" },
      orientation: {
        es: "Orientación de llegada",
        en: "Infeed orientation",
      },
      orientationOptions: [
        { value: "short", label: { es: "Lado corto", en: "Short side" } },
        { value: "long", label: { es: "Lado largo", en: "Long side" } },
        {
          value: "variable",
          label: { es: "Variable / Rotada", en: "Variable / rotated" },
        },
      ],
      cadence: { es: "Cadencia objetivo", en: "Target cadence" },
      unitIn: { es: "in", en: "in" },
      unitLb: { es: "lb", en: "lb" },
      unitCpm: { es: "ciclos/min", en: "cycles/min" },
      diagramArrive: { es: "Llegada", en: "Arrival" },
      diagramInfeed: { es: "Infeed conveyor", en: "Infeed conveyor" },
    },
    palletForm: {
      heading: { es: "Datos del pallet", en: "Pallet data" },
      size: { es: "Tamaño de pallet", en: "Pallet size" },
      sizeOptions: [
        { value: "48x40", label: { es: '48" × 40" (GMA)', en: '48" × 40" (GMA)' } },
        { value: "1200x1000", label: { es: "1200 × 1000 mm", en: "1200 × 1000 mm" } },
        { value: "1200x800", label: { es: "1200 × 800 mm", en: "1200 × 800 mm" } },
        { value: "other", label: { es: "Otro / especial", en: "Other / custom" } },
      ],
      maxHeight: {
        es: "Altura máxima de estiba",
        en: "Max stack height",
      },
      unitMm: { es: "mm", en: "mm" },
      slipSheets: {
        es: "¿Usa slip sheets o intercaladores?",
        en: "Slip sheets or tier sheets?",
      },
      slipOptions: [
        { value: "no", label: { es: "No", en: "No" } },
        { value: "yes", label: { es: "Sí", en: "Yes" } },
        { value: "tbd", label: { es: "Por definir", en: "TBD" } },
      ],
    },
    processForm: {
      heading: { es: "Proceso y layout", en: "Process & layout" },
      stations: {
        es: "Posiciones de pallet",
        en: "Pallet positions",
      },
      stationOptions: [
        { value: "1", label: { es: "Una posición", en: "One position" } },
        { value: "2", label: { es: "Dos posiciones", en: "Two positions" } },
      ],
      pattern: { es: "Patrón de apilado", en: "Stacking pattern" },
      patternOptions: [
        {
          value: "column",
          label: { es: "Columnar / mismo acomodo", en: "Column / same layout" },
        },
        {
          value: "interlock",
          label: { es: "Entrelazado", en: "Interlocked" },
        },
        {
          value: "custom",
          label: { es: "Patrón personalizado", en: "Custom pattern" },
        },
      ],
      space: {
        es: "Espacio disponible aproximado",
        en: "Approximate available space",
      },
      spaceOptions: [
        {
          value: "compact",
          label: { es: "Compacto (< 10 m²)", en: "Compact (< 10 m²)" },
        },
        {
          value: "standard",
          label: { es: "Estándar (10–20 m²)", en: "Standard (10–20 m²)" },
        },
        {
          value: "open",
          label: { es: "Amplio (> 20 m²)", en: "Open (> 20 m²)" },
        },
      ],
      infeedExisting: {
        es: "¿Conservará su conveyor de infeed?",
        en: "Will you keep your infeed conveyor?",
      },
      infeedOptions: [
        { value: "yes", label: { es: "Sí, validar existente", en: "Yes, validate existing" } },
        { value: "htl", label: { es: "Preferimos conveyor HTL", en: "Prefer HTL conveyor" } },
        { value: "unsure", label: { es: "No estoy seguro", en: "Not sure yet" } },
      ],
    },
    recommendation: {
      heading: {
        es: "Evaluación técnica",
        en: "Technical evaluation",
      },
      conveyorNote: {
        es: "Conveyor HTL por validar",
        en: "HTL conveyor pending validation",
      },
      checks: {
        payloadOk: {
          es: "Carga dentro del rango admisible",
          en: "Payload within admissible range",
        },
        cadenceOk: {
          es: "Altura y cadencia compatibles",
          en: "Height and cadence compatible",
        },
        infeedReview: {
          es: "Validar condiciones de infeed previo",
          en: "Validate existing infeed conditions",
        },
      },
      disclaimer: {
        es: "La compatibilidad automática está suspendida hasta contar con las reglas aprobadas por Ingeniería. La selección continúa en la evaluación técnica.",
        en: "Automatic compatibility is suspended until Engineering approves the selection rules. Selection continues in the technical evaluation.",
      },
      continue: {
        es: "Continuar configuración",
        en: "Continue configuration",
      },
      specialist: {
        es: "Prefiero hablar con un especialista",
        en: "I’d rather talk to a specialist",
      },
      back: { es: "Anterior", en: "Back" },
      next: { es: "Continuar", en: "Continue" },
      submitEval: {
        es: "Enviar a evaluación técnica",
        en: "Send to technical evaluation",
      },
      contact: {
        title: { es: "Datos de contacto", en: "Contact details" },
        body: {
          es: "Para incluir esta configuración en la evaluación técnica, indique cómo puede comunicarse Ingeniería.",
          en: "To include this configuration in the technical evaluation, tell Engineering how to reach you.",
        },
        name: { es: "Nombre", en: "Name" },
        phone: { es: "Teléfono", en: "Phone" },
        extension: { es: "Extensión", en: "Extension" },
        optional: { es: "Opcional", en: "Optional" },
        email: { es: "Correo", en: "Email" },
        submit: { es: "Enviar evaluación", en: "Send evaluation" },
        cancel: { es: "Cancelar", en: "Cancel" },
        sending: { es: "Enviando…", en: "Sending…" },
        successTitle: { es: "Solicitud enviada", en: "Request sent" },
        successBody: {
          es: "Ingeniería recibió la configuración del configurador y sus datos de contacto.",
          en: "Engineering received the configurator data and your contact details.",
        },
        close: { es: "Cerrar", en: "Close" },
        error: {
          es: "No fue posible enviar la solicitud. Intente de nuevo en un momento.",
          en: "The request could not be sent. Please try again in a moment.",
        },
        invalidName: { es: "Escriba su nombre.", en: "Enter your name." },
        invalidPhone: { es: "Escriba un teléfono válido.", en: "Enter a valid phone number." },
        invalidEmail: { es: "Escriba un correo válido.", en: "Enter a valid email." },
        invalidExtension: {
          es: "La extensión solo admite números.",
          en: "The extension accepts numbers only.",
        },
      },
      resultTitle: {
        es: "Se requiere revisión de Ingeniería",
        en: "Engineering review is required",
      },
      resultBody: {
        es: "Los datos ingresados no producen una compatibilidad automática ni una configuración sugerida. Ingeniería revisa robot, herramienta y producto.",
        en: "The entered data does not produce automatic compatibility or a suggested configuration. Engineering reviews robot, tooling, and product.",
      },
      portfolioHeading: {
        es: "Configuraciones disponibles",
        en: "Available configurations",
      },
      portfolioNote: {
        es: "Catálogo publicado. Esta vista no asigna un modelo a la aplicación.",
        en: "Published catalog. This view does not assign a model to the application.",
      },
      slidePrev: {
        es: "Configuración anterior",
        en: "Previous configuration",
      },
      slideNext: {
        es: "Configuración siguiente",
        en: "Next configuration",
      },
      summaryHeading: {
        es: "Resumen de la solicitud",
        en: "Request summary",
      },
      summaryBody: {
        es: "Confirme los datos. El panel de evaluación indica el siguiente paso: la selección queda en revisión de Ingeniería.",
        en: "Confirm the data. The evaluation panel states the next step: selection stays with Engineering review.",
      },
      captured: {
        es: "Datos que pasan a revisión",
        en: "Data sent for review",
      },
      withinRange: {
        es: "Los datos quedan dentro de las capacidades nominales publicadas. La selección del modelo sigue en revisión de Ingeniería.",
        en: "The data stays within the published nominal capacities. Model selection still requires Engineering review.",
      },
      limitingHeading: {
        es: "Datos limitantes",
        en: "Limiting data",
      },
      nominalHeading: {
        es: "Máximos nominales publicados",
        en: "Published nominal maxima",
      },
      nextStep: { es: "Siguiente paso", en: "Next step" },
      nextStepBody: {
        es: "Envíe la solicitud. Ingeniería contrasta robot, herramienta y producto. El sitio no confirma compatibilidad.",
        en: "Send the request. Engineering compares robot, tooling, and product. The site does not confirm compatibility.",
      },
    },
    stepHints: [
      {
        n: 2,
        title: { es: "Pallet", en: "Pallet" },
        body: {
          es: "Tamaño de pallet y altura final.",
          en: "Pallet size and final height.",
        },
      },
      {
        n: 3,
        title: { es: "Proceso", en: "Process" },
        body: {
          es: "Una o dos posiciones de pallet y patrón de apilado.",
          en: "One or two pallet positions and stacking pattern.",
        },
      },
      {
        n: 4,
        title: { es: "Resultado", en: "Result" },
        body: {
          es: "Espacio disponible, infeed existente y ciclos requeridos.",
          en: "Available space, existing infeed, and required cycles.",
        },
      },
    ],
  },

  catalog: {
    eyebrow: {
      es: "Serie AX / Serie PE / PalReady",
      en: "AX Series / PE Series / PalReady",
    },
    title: {
      es: "Compare todas las configuraciones",
      en: "Compare all configurations",
    },
    subtitle: {
      es: "Misma confiabilidad. Diferentes capacidades. La configuración ideal para cada aplicación.",
      en: "Same reliability. Different capacities. The right fit for every application.",
    },
    filters: [
      { id: "all", label: { es: "Todas", en: "All" } },
      { id: "ax", label: { es: "AX Series", en: "AX Series" } },
      { id: "pe", label: { es: "PE Series", en: "PE Series" } },
      { id: "palready", label: { es: "PalReady", en: "PalReady" } },
    ],
    disclaimer: {
      es: "Las capacidades mostradas son valores nominales. El rendimiento real depende del producto, patrón de paletizado, condiciones de infeed y aplicación.",
      en: "Shown capacities are nominal. Real performance depends on product, pallet pattern, infeed conditions, and application.",
    },
    items: [
      {
        id: "pe20",
        series: "pe" as const,
        name: "PE20",
        badge: {
          es: "Configuración principal HTL",
          en: "HTL primary configuration",
        },
        highlight: true,
        payloadKg: 23,
        heightMm: 2150,
        cyclesMin: 13,
        mono: "Payload: 20–23 kg",
        body: {
          es: "Solución eficiente para mediana cadencia y máxima flexibilidad.",
          en: "Efficient solution for mid cadence and maximum flexibility.",
        },
        image: "/media/palletizer/system.png",
      },
      {
        id: "pe10",
        series: "pe" as const,
        name: "PE10",
        badge: {
          es: "Entrada compacta",
          en: "Compact entry",
        },
        highlight: false,
        payloadKg: 11.5,
        heightMm: 1550,
        cyclesMin: 13,
        mono: "Payload: 11.5 kg",
        body: {
          es: "Entrada ideal para aplicaciones de menor volumen y huella reducida.",
          en: "Ideal entry for lower volume and a reduced footprint.",
        },
        image: "/media/palletizer/eol-cell.webp",
      },
      {
        id: "ax30",
        series: "ax" as const,
        name: "AX30",
        badge: {
          es: "Mayor capacidad",
          en: "Highest capacity",
        },
        highlight: false,
        payloadKg: 32,
        heightMm: 2750,
        cyclesMin: 10,
        mono: "Payload: 32 kg",
        body: {
          es: "Máxima capacidad de carga para aplicaciones demandantes pesadas.",
          en: "Maximum payload for demanding heavy applications.",
        },
        image: "/media/palletizer/dual-pallet.jpg",
      },
      {
        id: "ax20",
        series: "ax" as const,
        name: "AX20",
        badge: {
          es: "Mayor alcance",
          en: "Extended reach",
        },
        highlight: false,
        payloadKg: 23,
        heightMm: 3000,
        cyclesMin: 10,
        mono: "Reach: 3000 mm",
        body: {
          es: "Versátil, mayor altura de trabajo para más flexibilidad de estiba.",
          en: "Versatile, taller working height for stacking flexibility.",
        },
        image: "/media/palletizer/end-of-line.jpg",
      },
      {
        id: "ax10",
        series: "ax" as const,
        name: "AX10",
        badge: {
          es: "Huella reducida",
          en: "Small footprint",
        },
        highlight: false,
        payloadKg: 11.5,
        heightMm: 2750,
        cyclesMin: 13,
        mono: "Payload: 11.5 kg",
        body: {
          es: "Solución compacta para volúmenes bajos y áreas reducidas.",
          en: "Compact solution for lower volumes and tight areas.",
        },
        image: "/media/palletizer/eoat-detail.jpg",
      },
      {
        id: "palready",
        series: "palready" as const,
        name: "PalReady",
        badge: {
          es: "Instalación rápida",
          en: "Fast install",
        },
        highlight: false,
        payloadKg: 21,
        heightMm: 2200,
        cyclesMin: 13,
        mono: "Pre-assembled",
        body: {
          es: "Sistema completo y preensamblado diseñado para instalaciones ultra-rápidas.",
          en: "Complete pre-assembled system designed for ultra-fast installs.",
        },
        image: "/media/palletizer/hero-still.jpg",
      },
    ],
  },

  conveyors: {
    eyebrow: { es: "Conveyors HTL", en: "HTL Conveyors" },
    title: {
      es: "Si el producto no llega como el paletizador lo necesita, HTL diseña la solución.",
      en: "If the product doesn’t arrive the way the palletizer needs, HTL designs the solution.",
    },
    titleAccent: {
      es: "HTL diseña la solución.",
      en: "HTL designs the solution.",
    },
    body: {
      es: "Diseñamos y fabricamos conveyors estándar y personalizados para garantizar la alimentación, orientación y separación correcta del producto, asegurando un paletizado confiable y continuo.",
      en: "We design and build standard and custom conveyors to guarantee correct feeding, orientation, and product separation for reliable, continuous palletizing.",
    },
    aside: {
      title: { es: "Conveyors diseñados", en: "Conveyors designed" },
      body: {
        es: "para su producto específico",
        en: "for your specific product",
      },
    },
    stages: [
      {
        n: 1,
        title: {
          es: "Integración al conveyor existente",
          en: "Integrate with existing conveyor",
        },
        body: {
          es: "Adaptamos y validamos su conveyor actual para asegurar alimentación uniforme.",
          en: "We adapt and validate your current conveyor for uniform feeding.",
        },
        icon: "link" as const,
        image: "/media/palletizer/conveyor.png",
      },
      {
        n: 2,
        title: {
          es: "Acondicionamiento y dosificación",
          en: "Conditioning and metering",
        },
        body: {
          es: "Sistemas para orientar, separar y estabilizar el producto antes del pick.",
          en: "Systems to orient, separate, and stabilize product before the pick.",
        },
        icon: "arrows" as const,
        image: "/media/palletizer/eoat-detail.jpg",
      },
      {
        n: 3,
        title: {
          es: "Conveyor estándar HTL",
          en: "HTL standard conveyor",
        },
        body: {
          es: "Soluciones modulares, robustas y de entrega rápida altamente confiables.",
          en: "Modular, robust, fast-delivery solutions built for reliability.",
        },
        icon: "stack" as const,
        image: "/media/palletizer/end-of-line.jpg",
      },
      {
        n: 4,
        title: {
          es: "Conveyor personalizado",
          en: "Custom conveyor",
        },
        body: {
          es: "Diseño a la medida de su línea, trayectoria, espacio y curvas complejas.",
          en: "Built around your line, path, space, and complex curves.",
        },
        icon: "curve" as const,
        image: "/media/palletizer/dual-pallet.jpg",
      },
    ],
    paramsLabel: {
      es: "Parámetros que podemos ajustar según su aplicación:",
      en: "Parameters we can tune to your application:",
    },
    params: [
      { id: "h", label: { es: "Altura", en: "Height" }, icon: "height" as const },
      { id: "w", label: { es: "Ancho", en: "Width" }, icon: "width" as const },
      {
        id: "l",
        label: { es: "Longitud", en: "Length" },
        icon: "length" as const,
      },
      {
        id: "v",
        label: { es: "Velocidad", en: "Speed" },
        icon: "gauge" as const,
      },
      {
        id: "m",
        label: { es: "Material", en: "Material" },
        icon: "package" as const,
      },
      {
        id: "a",
        label: { es: "Acumulación", en: "Accumulation" },
        icon: "layers" as const,
      },
      {
        id: "s",
        label: { es: "Sensores", en: "Sensors" },
        icon: "sliders" as const,
      },
      {
        id: "p",
        label: { es: "PLC Interface", en: "PLC interface" },
        icon: "cpu" as const,
      },
    ],
  },

  infeed: {
    eyebrow: {
      es: "Validación de Infeed",
      en: "Infeed validation",
    },
    title: {
      es: "Qué revisamos antes de definir el paletizador",
      en: "What we review before defining the palletizer",
    },
    subtitle: {
      es: "Para asegurar un arranque exitoso y un rendimiento confiable.",
      en: "To ensure a successful start-up and reliable performance.",
    },
    visualCaption: {
      es: "Un infeed bien diseñado hace la diferencia.",
      en: "A well-designed infeed makes the difference.",
    },
    checks: [
      {
        n: 1,
        text: {
          es: "Condiciones del producto (dimensiones, peso, estabilidad).",
          en: "Product conditions (dimensions, weight, stability).",
        },
      },
      {
        n: 2,
        text: {
          es: "Altura y posición del infeed respecto al paletizador.",
          en: "Infeed height and position relative to the palletizer.",
        },
      },
      {
        n: 3,
        text: {
          es: "Separación y cadencia del producto.",
          en: "Product spacing and cadence.",
        },
      },
      {
        n: 4,
        text: {
          es: "Orientación y repetibilidad.",
          en: "Orientation and repeatability.",
        },
      },
      {
        n: 5,
        text: {
          es: "Estado general del conveyor existente.",
          en: "Overall condition of the existing conveyor.",
        },
      },
      {
        n: 6,
        text: {
          es: "Espacio disponible y consideraciones de seguridad.",
          en: "Available space and safety considerations.",
        },
      },
    ],
    warning: {
      es: "Si se conserva un conveyor existente, sus condiciones de altura, repetibilidad, cadencia y posición del producto deberán mantenerse dentro de los parámetros acordados.",
      en: "If an existing conveyor is kept, its height, repeatability, cadence, and product position must stay within the agreed parameters.",
    },
  },

  cta: {
    eyebrow: {
      es: "Listos para su aplicación",
      en: "Ready for your application",
    },
    title: {
      es: "Comparta su producto, pallet, layout y cadencia objetivo.",
      en: "Share your product, pallet, layout, and target cadence.",
    },
    body: {
      es: "Nuestro equipo de ingeniería le ayudará a encontrar la mejor configuración y diseñar la solución completa.",
      en: "Our engineering team will help you find the best configuration and design the complete solution.",
    },
    button: {
      es: "Evaluar mi aplicación",
      en: "Evaluate my application",
    },
  },

  partners: [
    {
      id: "teradyne",
      title: { es: "TERADYNE", en: "TERADYNE" },
      body: {
        es: "Robotics CS Integrator",
        en: "Robotics CS Integrator",
      },
    },
    {
      id: "robotiq",
      title: { es: "ROBOTIQ", en: "ROBOTIQ" },
      body: {
        es: "Expert Partner Palletizing",
        en: "Expert Partner Palletizing",
      },
    },
    {
      id: "local",
      title: { es: "Soporte Local", en: "Local Support" },
      body: {
        es: "Ingeniería & Servicio en México",
        en: "Engineering & service in Mexico",
      },
    },
  ],
} as const;

export type PalletizerSolution = typeof palletizerSolution;

/** Configs disponibles para el motor de recomendación del wizard. */
export const CONFIG_RECOMMENDATIONS = palletizerSolution.catalog.items;
