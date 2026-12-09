/**
 * Contenido `/sobre-nosotros` y `/en/about`.
 * Fuente: HTL_Modificaciones_Estructura_Sitio_Web_2026.docx — §5 Nosotros.
 */

export type LocaleCopy = { es: string; en: string };

export const ABOUT_RED = "#C41E24";

export const aboutCopy = {
  metaTitle: { es: "Sobre nosotros", en: "About us" },
  metaDescription: {
    es: "Misión, visión, valores e historia de HTL Electronics: integración colaborativa, componentes y soporte local en México.",
    en: "HTL Electronics mission, vision, values and history: collaborative integration, components and local support in Mexico.",
  },

  hero: {
    kicker: { es: "QUIÉNES SOMOS", en: "WHO WE ARE" },
    title: { es: "Sobre nosotros", en: "About us" },
    intro: {
      es: "HTL Electronics integra tecnologías colaborativas y componentes electrónicos con ingeniería, suministro y soporte local en México — desde la viabilidad técnica hasta la continuidad operativa.",
      en: "HTL Electronics integrates collaborative technologies and electronic components with engineering, supply and local support in Mexico — from technical feasibility through operational continuity.",
    },
    tagline: {
      es: "Convertimos tecnologías colaborativas y componentes globales en soluciones industriales seguras, productivas y sostenibles, respaldadas localmente.",
      en: "We turn collaborative technologies and global components into safe, productive and sustainable industrial solutions, backed locally.",
    },
  },

  mission: {
    title: { es: "Misión", en: "Mission" },
    body: {
      es: "Transformar los retos operativos de nuestros clientes en soluciones colaborativas seguras, viables y medibles, integrando tecnología de clase mundial con suministro, ingeniería, capacitación y soporte local durante todo el ciclo de vida del proyecto.",
      en: "Transform our customers' operational challenges into safe, viable and measurable collaborative solutions, integrating world-class technology with supply, engineering, training and local support throughout the project lifecycle.",
    },
    short: {
      es: "Convertimos tecnologías colaborativas y componentes globales en soluciones industriales seguras, productivas y sostenibles, respaldadas localmente.",
      en: "We turn collaborative technologies and global components into safe, productive and sustainable industrial solutions, backed locally.",
    },
  },

  vision: {
    title: { es: "Visión", en: "Vision" },
    eyebrow: {
      es: "Crecimiento sostenido",
      en: "Sustained growth",
    },
    body: {
      es: "Consolidar a HTL como la plataforma de distribución, integración y servicio de mayor crecimiento en México para tecnologías colaborativas y componentes electrónicos, ampliando nuestra cobertura, capacidades y portafolio sin perder la cercanía, especialización y continuidad operativa que distinguen a un socio local.",
      en: "Establish HTL as Mexico's fastest-growing distribution, integration and service platform for collaborative technologies and electronic components, expanding our coverage, capabilities and portfolio without losing the proximity, specialization and operational continuity that define a local partner.",
    },
  },

  values: {
    title: {
      es: "VALORES HTL",
      en: "HTL VALUES",
    },
    items: [
      {
        id: "viability",
        title: {
          es: "Viabilidad antes que promesas",
          en: "Viability over promises",
        },
        body: {
          es: "Recomendamos únicamente lo que puede sostenerse técnica, operativa y económicamente.",
          en: "We recommend only what can be sustained technically, operationally and economically.",
        },
        icon: "viability" as const,
      },
      {
        id: "lifecycle",
        title: {
          es: "Responsabilidad de ciclo completo",
          en: "Full lifecycle responsibility",
        },
        body: {
          es: "Acompañamos suministro, integración, capacitación, garantía, refacciones y soporte.",
          en: "We support supply, integration, training, warranty, spare parts and service.",
        },
        icon: "lifecycle" as const,
      },
      {
        id: "confidentiality",
        title: {
          es: "Confidencialidad",
          en: "Confidentiality",
        },
        body: {
          es: "Protegemos por separado la información técnica y comercial de cada cuenta.",
          en: "We protect each account's technical and commercial information separately.",
        },
        icon: "confidentiality" as const,
      },
      {
        id: "specialization",
        title: {
          es: "Especialización",
          en: "Specialization",
        },
        body: {
          es: "Desarrollamos conocimiento profundo en tecnologías colaborativas y productos representados.",
          en: "We develop deep expertise in collaborative technologies and represented products.",
        },
        icon: "specialization" as const,
      },
      {
        id: "growth",
        title: {
          es: "Crecimiento sostenible",
          en: "Sustainable growth",
        },
        body: {
          es: "Escalamos soluciones, capacidades y cobertura sin comprometer calidad ni servicio.",
          en: "We scale solutions, capabilities and coverage without compromising quality or service.",
        },
        icon: "growth" as const,
      },
      {
        id: "clarity",
        title: {
          es: "Claridad comercial",
          en: "Commercial clarity",
        },
        body: {
          es: "Comunicamos alcance, limitaciones, costos y condiciones sin ambigüedad.",
          en: "We communicate scope, limitations, costs and conditions without ambiguity.",
        },
        icon: "clarity" as const,
      },
    ],
  },

  history: {
    title: {
      es: "NUESTRA HISTORIA",
      en: "OUR HISTORY",
    },
    milestones: [
      {
        year: "2009",
        icon: "components" as const,
        title: {
          es: "Origen en componentes",
          en: "Components origin",
        },
        body: {
          es: "Inicio de la importación y suministro de componentes electrónicos.",
          en: "Start of electronic components import and supply.",
        },
      },
      {
        year: "2016",
        icon: "collaborative" as const,
        title: {
          es: "Especialización colaborativa",
          en: "Collaborative focus",
        },
        body: {
          es: "Inicio de la especialización en tecnologías colaborativas.",
          en: "Start of specialization in collaborative technologies.",
        },
      },
      {
        year: "",
        icon: "integration" as const,
        label: { es: "Evolución", en: "Evolution" },
        title: {
          es: "Integración y continuidad",
          en: "Integration and continuity",
        },
        body: {
          es: "Distribución, integración, capacitación, soporte y continuidad operativa para cobots y AMR.",
          en: "Distribution, integration, training, support and operational continuity for cobots and AMRs.",
        },
      },
      {
        year: "",
        icon: "expansion" as const,
        label: { es: "Actualidad", en: "Today" },
        title: {
          es: "Expansión y estandarización",
          en: "Expansion and standardization",
        },
        body: {
          es: "Expansión del canal de componentes mediante TME y crecimiento de soluciones corporativas estandarizadas.",
          en: "Expansion of the components channel through TME and growth of standardized corporate solutions.",
        },
      },
    ],
  },

  cta: {
    title: {
      es: "Hablemos de su siguiente proyecto",
      en: "Let's discuss your next project",
    },
    body: {
      es: "Agende una sesión con nuestro equipo para validar viabilidad, simular escenarios o definir una hoja de ruta de integración.",
      en: "Book time with our team to validate feasibility, simulate scenarios or define an integration roadmap.",
    },
    primary: { es: "Contactar a HTL", en: "Contact HTL" },
    secondary: { es: "Volver al inicio", en: "Back to home" },
  },
} as const;

export const aboutSectionAnchors = {
  mission: "mision",
  vision: "vision",
  values: "valores",
  history: "historia",
} as const;

export type AboutCopy = typeof aboutCopy;
