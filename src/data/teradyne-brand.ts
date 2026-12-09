import type { Locale } from "@/data/navigation";

/** Copy marca Teradyne para `/partners/teradyne-robotics`. */

export const teradyneBrandTitle: Record<Locale, string> = {
  es: "Teradyne Robotics",
  en: "Teradyne Robotics",
};

export const teradyneBrandTagline: Record<Locale, string> = {
  es: "Liderazgo en automatización industrial y pruebas electrónicas",
  en: "Leadership in industrial automation and electronic test",
};

export const teradyneBrandBadge: Record<Locale, string> = {
  es: "Partner de confianza de HTL Electronics",
  en: "Trusted partner of HTL Electronics",
};

export const teradyneBrandBody: Record<Locale, string[]> = {
  es: [
    "Conoce a una de las empresas líderes en el mercado robótico gracias a sus grandes soluciones en automatización industrial y referente de cientos de pruebas electrónicas. Teradyne Robotics fue fundada sobre sólidos principios y responsabilidad personal, donde todo lo que se invierte y se crea está orientado a ayudar a las organizaciones a ofrecer productos de la más alta calidad y lanzarlos al mercado rápidamente.",
    "Con clientes empresa de todos los tamaños y de diversos mercados confiándole a Teradyne la automatización y pruebas avanzadas de su organización gracias a su trabajo e innovación.",
  ],
  en: [
    "Meet one of the market leaders in robotics through its powerful industrial automation solutions and as a benchmark in electronic test. Teradyne Robotics was founded on solid principles and personal responsibility—everything invested and created is aimed at helping organizations deliver the highest-quality products and bring them to market quickly.",
    "Companies of every size and across diverse markets trust Teradyne with advanced automation and test for their operations, backed by continuous innovation.",
  ],
};

export type TeradyneValueKey =
  | "honesty"
  | "commitment"
  | "teamwork"
  | "csr";

export const teradyneValues: Record<
  TeradyneValueKey,
  { title: Record<Locale, string>; body: Record<Locale, string> }
> = {
  honesty: {
    title: {
      es: "Honestidad e integridad",
      en: "Honesty & integrity",
    },
    body: {
      es: "Comprometida con la honestidad y la integridad en todo lo que ejecuta, basada en la integridad para entregar siempre lo mejor a clientes, accionistas, comunidades y más.",
      en: "Committed to honesty and integrity in everything it does, delivering the best to customers, shareholders, communities and beyond.",
    },
  },
  commitment: {
    title: {
      es: "Compromiso",
      en: "Commitment",
    },
    body: {
      es: "Una solución para todo tipo de clientes que buscan innovar en automatización industrial; Teradyne Robotics hace todo lo posible para garantizar el éxito de sus clientes.",
      en: "A solution for every customer seeking industrial automation innovation—Teradyne Robotics does everything possible to ensure client success.",
    },
  },
  teamwork: {
    title: {
      es: "Trabajo en equipo",
      en: "Teamwork",
    },
    body: {
      es: "Una empresa sin puertas, donde la duda no es una incomodidad y la sabiduría no es una limitación. La máxima comunicación es clave para Teradyne y el cumplimiento de sus objetivos de servicio al cliente.",
      en: "An open company where questions are welcome and wisdom is shared. Clear communication is essential to Teradyne and to meeting its customer-service goals.",
    },
  },
  csr: {
    title: {
      es: "Responsabilidad social corporativa",
      en: "Corporate social responsibility",
    },
    body: {
      es: "Teradyne sostiene el compromiso de seguir las mejores prácticas en materia ambiental, social y de gobernanza, con alto reconocimiento sobre sus oportunidades, responsabilidades y aplicaciones de esta tecnología para el progreso de la sociedad.",
      en: "Teradyne upholds best practices in environmental, social and governance matters, with a strong focus on how this technology can advance society responsibly.",
    },
  },
};

export const teradyneLema: Record<
  Locale,
  { headline: string; body: string }
> = {
  es: {
    headline:
      "Desde la idea hasta el producto final: probado y automatizado",
    body: "Teradyne es fundamental en la creación y testeo de los productos más innovadores del mundo, con sistemas de prueba de vanguardia que garantizan el éxito en el funcionamiento de sus productos. Cuenta con una cartera de soluciones robóticas que ayuda a los fabricantes a desarrollar y lanzar nuevos productos de forma rápida, eficiente y rentable.",
  },
  en: {
    headline:
      "From idea to final product—tested and automated",
    body: "Teradyne is essential to creating and testing the world's most innovative products, with state-of-the-art test systems that ensure reliable performance. Its robotics portfolio helps manufacturers develop and launch new products quickly, efficiently and profitably.",
  },
};

export const teradyneExecutions: Record<
  Locale,
  {
    automationTitle: string;
    automationBody: string;
    testingTitle: string;
    testingBody: string;
    markets: { label: Record<Locale, string> }[];
  }
> = {
  es: {
    automationTitle: "Automatización de tareas",
    automationBody:
      "Robots móviles autónomos y robots colaborativos automatizando tareas con un alto retorno de inversión y permitiendo al personal alcanzar su máximo potencial en actividades que no son repetitivas ni de alto esfuerzo.",
    testingTitle: "Pruebas electrónicas",
    testingBody:
      "Equipos de pruebas automatizados que aceleran el tiempo de comercialización de nuevos productos electrónicos en sus correspondientes mercados, asegurando tanto la fiabilidad como el rendimiento. Entre sus principales pruebas destacan:",
    markets: [
      { label: { es: "Defensa aeroespacial", en: "Aerospace & defense" } },
      { label: { es: "Tablero de producción", en: "Production board" } },
      { label: { es: "Almacenamiento", en: "Storage" } },
      { label: { es: "Semiconductor", en: "Semiconductor" } },
      { label: { es: "Memoria", en: "Memory" } },
    ],
  },
  en: {
    automationTitle: "Task automation",
    automationBody:
      "Autonomous mobile robots and collaborative robots automating tasks with strong ROI, freeing people to focus on work that is neither repetitive nor physically demanding.",
    testingTitle: "Electronic test",
    testingBody:
      "Automated test equipment that shortens time-to-market for new electronic products across their target markets, ensuring both reliability and performance. Key test domains include:",
    markets: [
      { label: { es: "Defensa aeroespacial", en: "Aerospace & defense" } },
      { label: { es: "Tablero de producción", en: "Production board" } },
      { label: { es: "Almacenamiento", en: "Storage" } },
      { label: { es: "Semiconductor", en: "Semiconductor" } },
      { label: { es: "Memoria", en: "Memory" } },
    ],
  },
};

export const teradyneCta: Record<
  Locale,
  { title: string; body: string; button: string }
> = {
  es: {
    title: "Conoce más de Teradyne",
    body: "Si estás interesado en conocer más acerca de nuestros socios, visita teradyne.com y amplía tu conocimiento con información al respecto: productos, soluciones, casos de uso e información referente a una de las marcas líderes con quien trabajamos.",
    button: "Visitar teradyne.com",
  },
  en: {
    title: "Learn more about Teradyne",
    body: "Interested in our partners? Visit teradyne.com for products, solutions, use cases and more about one of the leading brands we work with.",
    button: "Visit teradyne.com",
  },
};

export const TERADYNE_EXTERNAL_URL = "https://www.teradyne.com/";
