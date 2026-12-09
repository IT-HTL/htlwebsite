/**
 * Landings informativas de partners bajo `/partners/[slug]`.
 */

import type { Locale } from "@/data/navigation";
import {
  PARTNER_MIR_HREF,
  PARTNER_UR_HREF,
} from "@/data/navigation";
import type { BentoIconId, BentoVariant } from "@/data/training-center-content";
import type { PartnerBrandSlug } from "@/lib/partner-routes";
import { PARTNER_BRAND_SLUGS } from "@/lib/partner-routes";

export type PartnerValueBlock = {
  id: string;
  icon: BentoIconId;
  variant: BentoVariant;
  title: Record<Locale, string>;
  body: Record<Locale, string>;
};

export type PartnerExecutionBlock = {
  id: string;
  icon: BentoIconId;
  title: Record<Locale, string>;
  body: Record<Locale, string>;
  bullets: Record<Locale, string[]>;
  bulletIcons?: BentoIconId[];
};

export type PartnerBrandPageContent = {
  slug: PartnerBrandSlug;
  seo: {
    title: Record<Locale, string>;
    description: Record<Locale, string>;
  };
  headline: Record<Locale, string>;
  subhead: Record<Locale, string>;
  intro: Record<Locale, string>;
  heroHighlights: Record<Locale, string>[];
  solutionFamilies: {
    label: Record<Locale, string>;
    shortLabel: Record<Locale, string>;
    links: { href: string; label: Record<Locale, string> }[];
  };
  values: PartnerValueBlock[];
  lema: {
    headline: Record<Locale, string>;
    body: Record<Locale, string>;
  };
  executions: PartnerExecutionBlock[];
  externalCta: {
    title: Record<Locale, string>;
    body: Record<Locale, string>;
    button: Record<Locale, string>;
    url: string;
  };
};

const pages: PartnerBrandPageContent[] = [
  {
    slug: "teradyne-robotics",
    seo: {
      title: {
        es: "Teradyne Robotics | Automatización Industrial y Pruebas Electrónicas",
        en: "Teradyne Robotics | Industrial Automation & Electronic Test",
      },
      description: {
        es: "Teradyne Robotics: liderazgo en automatización industrial, robots colaborativos, AMR y pruebas electrónicas. Partner HTL en México.",
        en: "Teradyne Robotics: leadership in industrial automation, collaborative robots, AMRs and electronic test. HTL partner in Mexico.",
      },
    },
    headline: { es: "Teradyne Robotics", en: "Teradyne Robotics" },
    subhead: {
      es: "Liderazgo en automatización industrial y pruebas electrónicas",
      en: "Leadership in industrial automation and electronic test",
    },
    intro: {
      es: "Conoce a una de las empresas líderes en el mercado robótico gracias a sus grandes soluciones en automatización industrial y referente de cientos de pruebas electrónicas. Teradyne Robotics fue fundada sobre sólidos principios y responsabilidad personal, donde todo lo que se invierte y se crea está orientado a ayudar a las organizaciones a ofrecer productos de la más alta calidad y lanzarlos al mercado rápidamente. Con clientes empresa de todos los tamaños y de diversos mercados confiándole a Teradyne la automatización y pruebas avanzadas de su organización gracias a su trabajo e innovación.",
      en: "Meet one of the market leaders in robotics through its powerful industrial automation solutions and as a benchmark in electronic test. Teradyne Robotics was founded on solid principles and personal responsibility—everything invested and created is aimed at helping organizations deliver the highest-quality products and bring them to market quickly. Companies of every size and across diverse markets trust Teradyne with advanced automation and test for their operations, backed by continuous innovation.",
    },
    heroHighlights: [
      { es: "MiR · AMR autónomos", en: "MiR · autonomous AMRs" },
      { es: "Universal Robots · cobots", en: "Universal Robots · cobots" },
      { es: "Pruebas electrónicas", en: "Electronic test" },
    ],
    solutionFamilies: {
      label: {
        es: "Familias robóticas de Teradyne",
        en: "Teradyne robotics families",
      },
      shortLabel: { es: "Familias", en: "Families" },
      links: [
        {
          href: PARTNER_MIR_HREF,
          label: {
            es: "Conocer más acerca de MiR",
            en: "Learn more about MiR",
          },
        },
        {
          href: PARTNER_UR_HREF,
          label: {
            es: "Conocer más acerca de Universal Robots",
            en: "Learn more about Universal Robots",
          },
        },
      ],
    },
    values: [
      {
        id: "teradyne-honesty",
        icon: "book",
        variant: "accent",
        title: { es: "Honestidad e integridad", en: "Honesty & integrity" },
        body: {
          es: "Comprometida con la honestidad y la integridad en todo lo que ejecuta, basada en la integridad para entregar siempre lo mejor a clientes, accionistas, comunidades y más.",
          en: "Committed to honesty and integrity in everything it does, delivering the best to customers, shareholders, communities and beyond.",
        },
      },
      {
        id: "teradyne-commitment",
        icon: "users",
        variant: "default",
        title: { es: "Compromiso", en: "Commitment" },
        body: {
          es: "Una solución para todo tipo de clientes que buscan innovar en automatización industrial; Teradyne Robotics hace todo lo posible para garantizar el éxito de sus clientes.",
          en: "A solution for every customer seeking industrial automation innovation—Teradyne Robotics does everything possible to ensure client success.",
        },
      },
      {
        id: "teradyne-teamwork",
        icon: "layers",
        variant: "violet",
        title: { es: "Trabajo en equipo", en: "Teamwork" },
        body: {
          es: "Una empresa sin puertas, donde la duda no es una incomodidad y la sabiduría no es una limitación. La máxima comunicación es clave para Teradyne y el cumplimiento de sus objetivos de servicio al cliente.",
          en: "An open company where questions are welcome and wisdom is shared. Clear communication is essential to Teradyne and to meeting its customer-service goals.",
        },
      },
      {
        id: "teradyne-csr",
        icon: "tag",
        variant: "ember",
        title: {
          es: "Responsabilidad social corporativa",
          en: "Corporate social responsibility",
        },
        body: {
          es: "Teradyne sostiene el compromiso de seguir las mejores prácticas en materia ambiental, social y de gobernanza, con alto reconocimiento sobre sus oportunidades, responsabilidades y aplicaciones de esta tecnología para el progreso de la sociedad.",
          en: "Teradyne upholds best practices in environmental, social and governance matters, with a strong focus on how this technology can advance society responsibly.",
        },
      },
    ],
    lema: {
      headline: {
        es: "Desde la idea hasta el producto final: probado y automatizado",
        en: "From idea to final product—tested and automated",
      },
      body: {
        es: "Teradyne es fundamental en la creación y testeo de los productos más innovadores del mundo, con sistemas de prueba de vanguardia que garantizan el éxito en el funcionamiento de sus productos. Cuenta con una cartera de soluciones robóticas que ayuda a los fabricantes a desarrollar y lanzar nuevos productos de forma rápida, eficiente y rentable.",
        en: "Teradyne is essential to creating and testing the world's most innovative products, with state-of-the-art test systems that ensure reliable performance. Its robotics portfolio helps manufacturers develop and launch new products quickly, efficiently and profitably.",
      },
    },
    executions: [
      {
        id: "teradyne-automation",
        icon: "boxes",
        title: { es: "Automatización de tareas", en: "Task automation" },
        body: {
          es: "Robots móviles autónomos y robots colaborativos automatizando tareas con un alto retorno de inversión y permitiendo al personal alcanzar su máximo potencial en actividades que no son repetitivas ni de alto esfuerzo. Entre sus principales aplicaciones destacan:",
          en: "Autonomous mobile robots and collaborative robots automating tasks with strong ROI, freeing people to focus on work that is neither repetitive nor physically demanding. Key applications include:",
        },
        bullets: {
          es: [
            "Paletizado",
            "Soldadura",
            "Montaje",
            "Logística intralogística",
            "Flujos pick & place entre estaciones",
            "Transporte interno de materiales",
          ],
          en: [
            "Palletizing",
            "Welding",
            "Assembly",
            "Intralogistics",
            "Pick & place flows between stations",
            "Internal material transport",
          ],
        },
        bulletIcons: ["boxes", "flame", "wrench", "layers", "packageOpen", "boxes"],
      },
      {
        id: "teradyne-testing",
        icon: "monitor",
        title: { es: "Pruebas electrónicas", en: "Electronic test" },
        body: {
          es: "Equipos de pruebas automatizados que aceleran el tiempo de comercialización de nuevos productos electrónicos en sus correspondientes mercados, asegurando tanto la fiabilidad como el rendimiento. Entre sus principales pruebas destacan:",
          en: "Automated test equipment that shortens time-to-market for new electronic products across their target markets, ensuring both reliability and performance. Key test domains include:",
        },
        bullets: {
          es: [
            "Defensa aeroespacial",
            "Tablero de producción",
            "Almacenamiento",
            "Semiconductor",
            "Memoria",
          ],
          en: [
            "Aerospace & defense",
            "Production board",
            "Storage",
            "Semiconductor",
            "Memory",
          ],
        },
        bulletIcons: ["layers", "monitor", "boxes", "scan", "tag"],
      },
    ],
    externalCta: {
      title: {
        es: "Conoce más de Teradyne",
        en: "Learn more about Teradyne",
      },
      body: {
        es: "Si estás interesado en conocer más acerca de nuestros socios, visita teradyne.com y amplía tu conocimiento con información al respecto: productos, soluciones, casos de uso e información referente a una de las marcas líderes con quien trabajamos.",
        en: "Interested in our partners? Visit teradyne.com for products, solutions, use cases and more about one of the leading brands we work with.",
      },
      button: { es: "Visitar teradyne.com", en: "Visit teradyne.com" },
      url: "https://www.teradyne.com/",
    },
  },
  {
    slug: "robotiq",
    seo: {
      title: {
        es: "Robotiq | Herramientas y Grippers para Robótica Colaborativa",
        en: "Robotiq | Tools & Grippers for Collaborative Robotics",
      },
      description: {
        es: "Robotiq: herramientas de fin de brazo Plug + Play, grippers inteligentes y soluciones de paletizado para cobots. Partner HTL en México.",
        en: "Robotiq: Plug + Play end-of-arm tools, smart grippers and palletizing solutions for cobots. HTL partner in Mexico.",
      },
    },
    headline: { es: "Robotiq", en: "Robotiq" },
    subhead: {
      es: 'Innovación en herramientas de fin de brazo y aplicaciones "Plug + Play" para cobots',
      en: 'Innovation in end-of-arm tools and "Plug + Play" applications for cobots',
    },
    intro: {
      es: 'Conoce a uno de los referentes mundiales en el ecosistema de la robótica colaborativa gracias a sus componentes flexibles y software intuitivo diseñados para liberar a las personas de las tareas repetitivas. Robotiq fue fundada con la visión de hacer la automatización accesible a fabricantes de todos los tamaños, garantizando que la integración de herramientas robóticas sea un proceso rápido, sencillo y altamente rentable. Con miles de empresas en todo el mundo optimizando sus líneas de producción, Robotiq se ha consolidado como el socio estratégico ideal para maximizar el potencial de los brazos robóticos industriales y colaborativos.',
      en: "Meet one of the world's leading names in collaborative robotics through flexible components and intuitive software designed to free people from repetitive tasks. Robotiq was founded to make automation accessible to manufacturers of every size, ensuring robotic tool integration is fast, simple and highly cost-effective. With thousands of companies worldwide optimizing their production lines, Robotiq has become the ideal strategic partner to maximize the potential of industrial and collaborative robot arms.",
    },
    heroHighlights: [
      { es: "Plug + Play", en: "Plug + Play" },
      { es: "Grippers inteligentes", en: "Smart grippers" },
      { es: "Paletizado automático", en: "Automated palletizing" },
    ],
    solutionFamilies: {
      label: {
        es: "Familias de soluciones de Robotiq",
        en: "Robotiq solution families",
      },
      shortLabel: { es: "Familias", en: "Families" },
      links: [
        {
          href: "https://robotiq.com/products",
          label: {
            es: "Conocer más acerca de Grippers Inteligentes",
            en: "Learn more about Smart Grippers",
          },
        },
        {
          href: "/soluciones/paletizadores",
          label: {
            es: "Conocer más acerca de Soluciones de Paletizado",
            en: "Learn more about Palletizing Solutions",
          },
        },
      ],
    },
    values: [
      {
        id: "robotiq-simplicity",
        icon: "wrench",
        variant: "accent",
        title: { es: "Simplicidad y accesibilidad", en: "Simplicity & accessibility" },
        body: {
          es: 'Diseño enfocado en soluciones "Plug + Play" que eliminan la complejidad de la programación tradicional, permitiendo que cualquier equipo pueda configurar un robot en cuestión de minutos.',
          en: 'Design focused on "Plug + Play" solutions that remove the complexity of traditional programming, letting any team configure a robot in minutes.',
        },
      },
      {
        id: "robotiq-customer",
        icon: "users",
        variant: "default",
        title: { es: "Enfoque al cliente", en: "Customer focus" },
        body: {
          es: "Cada producto de Robotiq nace para resolver un dolor de cabeza real en el suelo de fábrica, asegurando un retorno de inversión rápido y un soporte técnico de excelencia.",
          en: "Every Robotiq product is built to solve a real pain point on the shop floor, ensuring fast ROI and excellent technical support.",
        },
      },
      {
        id: "robotiq-innovation",
        icon: "scan",
        variant: "violet",
        title: { es: "Innovación constante", en: "Continuous innovation" },
        body: {
          es: "Evolución continua de tecnologías de detección de fuerza, visión artificial y sistemas de agarre para adaptarse a las cambiantes necesidades de la manufactura global.",
          en: "Continuous evolution of force sensing, machine vision and gripping systems to meet the changing needs of global manufacturing.",
        },
      },
      {
        id: "robotiq-collaboration",
        icon: "layers",
        variant: "ember",
        title: { es: "Colaboración humana", en: "Human collaboration" },
        body: {
          es: "Firme convicción de que la tecnología debe trabajar codo con codo con el personal humano, asumiendo las tareas peligrosas o monótonas para mejorar el entorno laboral.",
          en: "A firm belief that technology should work side by side with people, taking on dangerous or monotonous tasks to improve the workplace.",
        },
      },
    ],
    lema: {
      headline: {
        es: "Desde la flexibilidad hasta la productividad: Automatización al alcance",
        en: "From flexibility to productivity: automation within reach",
      },
      body: {
        es: "Robotiq transforma los brazos robóticos en herramientas multifuncionales capaces de realizar tareas de alta precisión. Sus sistemas listos para usar reducen drásticamente los costes de ingeniería y los tiempos de despliegue, permitiendo a las organizaciones adaptarse rápidamente a las demandas del mercado con una flexibilidad sin precedentes.",
        en: "Robotiq turns robot arms into multifunctional tools capable of high-precision tasks. Its ready-to-use systems drastically cut engineering costs and deployment time, helping organizations adapt quickly to market demands with unprecedented flexibility.",
      },
    },
    executions: [
      {
        id: "robotiq-gripping",
        icon: "packageOpen",
        title: {
          es: "Automatización de tareas de agarre y fin de línea",
          en: "Gripping & end-of-line automation",
        },
        body: {
          es: "Componentes mecánicos y de vacío avanzados que permiten manipular una infinita variedad de piezas, optimizando la productividad y la seguridad de la planta. Entre sus principales aplicaciones destacan:",
          en: "Advanced mechanical and vacuum components that handle a vast variety of parts, optimizing productivity and plant safety. Key applications include:",
        },
        bullets: {
          es: [
            "Paletizado y despaletizado automático",
            "Flujos de Pick & Place de alta velocidad",
            "Alimentación de maquinaria (Machine Tending)",
            "Empaque y embalaje de productos",
          ],
          en: [
            "Automatic palletizing & depalletizing",
            "High-speed pick & place flows",
            "Machine tending",
            "Product packaging",
          ],
        },
        bulletIcons: ["boxes", "packageOpen", "wrench", "tag"],
      },
      {
        id: "robotiq-precision",
        icon: "nut",
        title: {
          es: "Procesos de precisión y ensamblaje",
          en: "Precision & assembly processes",
        },
        body: {
          es: "Sistemas equipados con sensores de fuerza-par y software especializado que guían al robot en tareas que requieren una alta sensibilidad táctil. Entre sus principales aplicaciones destacan:",
          en: "Systems with force-torque sensors and specialized software that guide the robot in tasks requiring high tactile sensitivity. Key applications include:",
        },
        bullets: {
          es: [
            "Atornillado y fijación de componentes",
            "Montaje y ensamblaje de piezas electrónicas o mecánicas",
            "Acabado de superficies (lijado, pulido y desbarbado)",
            "Inspección de calidad por contacto",
          ],
          en: [
            "Screwdriving & component fastening",
            "Assembly of electronic or mechanical parts",
            "Surface finishing (sanding, polishing & deburring)",
            "Contact quality inspection",
          ],
        },
        bulletIcons: ["wrench", "layers", "flame", "scan"],
      },
    ],
    externalCta: {
      title: { es: "Conoce más de Robotiq", en: "Learn more about Robotiq" },
      body: {
        es: "Si estás interesado en conocer más acerca de nuestros socios, visita robotiq.com y amplía tu conocimiento con información al respecto: productos, soluciones, casos de uso e información referente a una de las marcas líderes con quien trabajamos.",
        en: "Interested in our partners? Visit robotiq.com for products, solutions, use cases and more about one of the leading brands we work with.",
      },
      button: { es: "Visitar robotiq.com", en: "Visit robotiq.com" },
      url: "https://robotiq.com/",
    },
  },
  {
    slug: "wheel-me",
    seo: {
      title: {
        es: "wheel.me | Ruedas Robóticas Autónomas e Intralogística Inteligente",
        en: "wheel.me | Autonomous Robotic Wheels & Smart Intralogistics",
      },
      description: {
        es: "wheel.me: la primera rueda autónoma del mundo para convertir cualquier objeto en un robot móvil. Partner HTL en México.",
        en: "wheel.me: the world's first autonomous wheel to turn any object into a mobile robot. HTL partner in Mexico.",
      },
    },
    headline: { es: "wheel.me", en: "wheel.me" },
    subhead: {
      es: "Transformando la movilidad industrial mediante la primera rueda autónoma del mundo",
      en: "Transforming industrial mobility with the world's first autonomous wheel",
    },
    intro: {
      es: "Conoce a la compañía pionera que está revolucionando la logística interna de las organizaciones al convertir cualquier objeto existente en un robot móvil autónomo (AMR). wheel.me se fundó bajo el concepto de innovación disruptiva y mínima intervención, permitiendo a las empresas automatizar el transporte de materiales sin necesidad de cambiar su infraestructura, carros o estanterías actuales. Su tecnología única redefine la flexibilidad del movimiento de cargas, optimizando flujos de trabajo de manera inmediata. Desde plantas de manufactura hasta centros de distribución global, la tecnología de wheel.me ayuda a optimizar las operaciones intralogísticas diarias de forma limpia, escalable y con un impacto mínimo en la inversión de capital.",
      en: "Meet the pioneer company revolutionizing internal logistics by turning any existing object into an autonomous mobile robot (AMR). wheel.me was founded on disruptive innovation with minimal intervention—letting companies automate material transport without changing infrastructure, carts or existing shelving. Its unique technology redefines load movement flexibility, optimizing workflows immediately. From manufacturing plants to global distribution centers, wheel.me technology helps optimize daily intralogistics cleanly, scalably and with minimal capital impact.",
    },
    heroHighlights: [
      { es: "Ruedas autónomas Genius", en: "Genius autonomous wheels" },
      { es: "Sin cambiar infraestructura", en: "No infrastructure change" },
      { es: "Escalabilidad modular", en: "Modular scalability" },
    ],
    solutionFamilies: {
      label: {
        es: "Familias de soluciones de wheel.me",
        en: "wheel.me solution families",
      },
      shortLabel: { es: "Familias", en: "Families" },
      links: [
        {
          href: "https://wheel.me/",
          label: {
            es: "Conocer más acerca de Genius Wheels",
            en: "Learn more about Genius Wheels",
          },
        },
        {
          href: "https://wheel.me/",
          label: {
            es: "Conocer más acerca de Sistemas de Navegación Autónoma",
            en: "Learn more about Autonomous Navigation Systems",
          },
        },
      ],
    },
    values: [
      {
        id: "wheelme-disruption",
        icon: "boxes",
        variant: "accent",
        title: { es: "Disrupción sin fricción", en: "Frictionless disruption" },
        body: {
          es: "Capacidad de automatizar procesos logísticos respetando la infraestructura y las herramientas de trabajo actuales de los clientes, sin reformas costosas.",
          en: "Automate logistics processes while respecting existing infrastructure and work tools—without costly renovations.",
        },
      },
      {
        id: "wheelme-scale",
        icon: "layers",
        variant: "default",
        title: { es: "Escalabilidad ágil", en: "Agile scalability" },
        body: {
          es: "Permite a las empresas empezar automatizando un solo carro e ir escalando su flota de manera modular según crezcan sus necesidades operativas.",
          en: "Start by automating a single cart and scale the fleet modularly as operational needs grow.",
        },
      },
      {
        id: "wheelme-engineering",
        icon: "nut",
        variant: "violet",
        title: { es: "Ingeniería de precisión", en: "Precision engineering" },
        body: {
          es: "Ruedas inteligentes que integran motores, baterías, sensores y conectividad en un espacio milimétrico, garantizando una alta capacidad de carga y autonomía.",
          en: "Smart wheels integrating motors, batteries, sensors and connectivity in a compact space, ensuring high load capacity and autonomy.",
        },
      },
      {
        id: "wheelme-sustainability",
        icon: "tag",
        variant: "ember",
        title: {
          es: "Sostenibilidad y eficiencia",
          en: "Sustainability & efficiency",
        },
        body: {
          es: "Optimización del uso de recursos y del espacio en planta, reduciendo los tiempos muertos de transporte y promoviendo operaciones más seguras y fluidas.",
          en: "Optimize resource and floor-space use, reduce transport downtime and promote safer, smoother operations.",
        },
      },
    ],
    lema: {
      headline: {
        es: "Movilidad inteligente sin cambiar tu infraestructura",
        en: "Smart mobility without changing your infrastructure",
      },
      body: {
        es: "wheel.me elimina las barreras de entrada para la adopción de robótica móvil. Al instalar sus ruedas inteligentes en tus propios carros de transporte, la logística interna se automatiza por completo. Gracias a su software de gestión centralizado, las organizaciones pueden programar, controlar y optimizar el transporte de materiales de forma remota y predictiva.",
        en: "wheel.me removes barriers to mobile robotics adoption. By installing smart wheels on your own transport carts, internal logistics is fully automated. With centralized management software, organizations can schedule, control and optimize material transport remotely and predictively.",
      },
    },
    executions: [
      {
        id: "wheelme-intralogistics",
        icon: "packageOpen",
        title: {
          es: "Intralogística y transporte autónomo de materiales",
          en: "Intralogistics & autonomous material transport",
        },
        body: {
          es: "Transformación de carros de transporte tradicionales en vehículos autónomos inteligentes que trasladan materiales de forma segura entre diferentes áreas de trabajo. Entre sus principales aplicaciones destacan:",
          en: "Transform traditional transport carts into smart autonomous vehicles that move materials safely between work areas. Key applications include:",
        },
        bullets: {
          es: [
            "Transporte interno de componentes en líneas de producción",
            "Automatización de carros de picking en almacenes",
            "Movimiento de materiales pesados o voluminosos en planta",
            "Flujos logísticos justo a tiempo (Just-In-Time)",
          ],
          en: [
            "Internal transport of components on production lines",
            "Automating picking carts in warehouses",
            "Moving heavy or bulky materials on the shop floor",
            "Just-in-time logistics flows",
          ],
        },
        bulletIcons: ["boxes", "packageOpen", "nut", "layers"],
      },
      {
        id: "wheelme-flex-space",
        icon: "wrench",
        title: {
          es: "Flexibilización de espacios y almacenamiento",
          en: "Space & storage flexibilization",
        },
        body: {
          es: "Sistemas de movimiento autónomo aplicados a estanterías y mobiliario industrial para optimizar el espacio disponible y mejorar la ergonomía operativa. Entre sus principales aplicaciones destacan:",
          en: "Autonomous movement systems applied to shelving and industrial furniture to optimize available space and improve operational ergonomics. Key applications include:",
        },
        bullets: {
          es: [
            "Estanterías dinámicas autopropulsadas",
            "Reconfiguración automática de layouts en líneas de montaje",
            "Gestión y movimiento de inventario intermedio (WIP)",
            "Optimización de flujos logísticos en sectores de retail y manufactura",
          ],
          en: [
            "Self-propelled dynamic shelving",
            "Automatic layout reconfiguration on assembly lines",
            "Work-in-progress inventory management & movement",
            "Logistics flow optimization in retail & manufacturing",
          ],
        },
        bulletIcons: ["layers", "wrench", "boxes", "tag"],
      },
    ],
    externalCta: {
      title: { es: "Conoce más de wheel.me", en: "Learn more about wheel.me" },
      body: {
        es: "Si estás interesado en conocer más acerca de nuestros socios, visita wheel.me y amplía tu conocimiento con información al respecto: productos, soluciones, casos de uso e información referente a una de las marcas líderes con quien trabajamos.",
        en: "Interested in our partners? Visit wheel.me for products, solutions, use cases and more about one of the leading brands we work with.",
      },
      button: { es: "Visitar wheel.me", en: "Visit wheel.me" },
      url: "https://wheel.me/",
    },
  },
];

export function getPartnerBrandPage(
  slug: string,
): PartnerBrandPageContent | undefined {
  return pages.find((p) => p.slug === slug);
}

export function getAllPartnerBrandPages(): PartnerBrandPageContent[] {
  return pages;
}

export { PARTNER_BRAND_SLUGS };
