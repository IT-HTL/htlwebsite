/**
 * Páginas de servicios bajo `/soluciones/[slug]` (menú Servicios).
 */

import type { Locale } from "@/data/navigation";
import type { BentoCell } from "@/data/training-center-content";
import type { ServiceLandingSlug } from "@/lib/service-landing-routes";

export type ServiceLandingPageContent = {
  slug: ServiceLandingSlug;
  seo: {
    title: Record<Locale, string>;
    description: Record<Locale, string>;
    /** Meta keywords / search terms (HTML keywords + búsqueda del sitio). */
    keywords?: Record<Locale, readonly string[]>;
  };
  headline: Record<Locale, string>;
  subhead: Record<Locale, string>;
  intro: Record<Locale, string>;
  heroHighlights: Record<Locale, string>[];
  cells: BentoCell[];
  preAnchors: { id: string; label: Record<Locale, string> }[];
  postAnchors: { id: string; label: Record<Locale, string> }[];
  relatedSectionTitle: Record<Locale, string>;
  relatedSolutions: {
    slug: ServiceLandingSlug;
    title: Record<Locale, string>;
    description: Record<Locale, string>;
    cta: Record<Locale, string>;
  }[];
  closingCta: {
    title: Record<Locale, string>;
    body: Record<Locale, string>;
    button: Record<Locale, string>;
  };
};

const sharedRelated = {
  paletizadores: {
    slug: "paletizadores" as const,
    title: { es: "Paletizadores", en: "Palletizing" },
    description: {
      es: "Tecnología de paletizado colaborativo Robotiq para cumplir la NOM-036-1-STPS-2018 con ergonomía, seguridad y eficiencia en tu línea de producción.",
      en: "Robotiq collaborative palletizing technology to meet NOM-036-1-STPS-2018 with ergonomics, safety and efficiency on your production line.",
    },
    cta: { es: "Más información", en: "Learn more" },
  },
  collaborativeStation: {
    slug: "collaborative-station" as const,
    title: { es: "Collaborative Station", en: "Collaborative Station" },
    description: {
      es: "Estaciones colaborativas con robot Universal Robots preprogramado, EOAT a medida y estructura optimizada para tu aplicación.",
      en: "Collaborative stations with pre-programmed Universal Robots, custom EOAT and optimized structure for your application.",
    },
    cta: { es: "Más información", en: "Learn more" },
  },
  internalLogistics: {
    slug: "internal-logistics" as const,
    title: { es: "Internal Logistics", en: "Internal Logistics" },
    description: {
      es: "Como distribuidores autorizados MiR, potenciamos tu logística interna con AMR autónomos, levantamiento de datos y servicio integral.",
      en: "As authorized MiR distributors, we boost your internal logistics with autonomous AMRs, site surveys and end-to-end service.",
    },
    cta: { es: "Más información", en: "Learn more" },
  },
};

const pages: ServiceLandingPageContent[] = [
  {
    slug: "paletizadores",
    seo: {
      title: {
        es: "HTL Palletizer Solution | Paletizado colaborativo",
        en: "HTL Palletizer Solution | Collaborative palletizing",
      },
      description: {
        es: "6 configuraciones colaborativas (PE, AX, PalReady), conveyors HTL, EOAT e integración local. Encuentre su configuración o evalúe su aplicación.",
        en: "6 collaborative configurations (PE, AX, PalReady), HTL conveyors, EOAT, and local integration. Find your configuration or evaluate your application.",
      },
      keywords: {
        es: [
          "robot paletizador",
          "paletizador colaborativo",
          "cobot paletizador",
          "celda de paletizado",
          "paletizado automático",
          "paletizadora automática para cajas",
          "robot para estibar cajas",
          "estibado automático en tarima",
          "robot paletizador precio",
          "Universal Robots paletizado",
          "UR20 paletizador",
          "UR30 paletizado",
        ],
        en: [
          "palletizing robot",
          "collaborative palletizer",
          "cobot palletizer",
          "palletizing cell",
          "automatic palletizing",
          "automatic case palletizer",
          "robot for stacking boxes",
          "automatic pallet stacking",
          "palletizing robot price",
          "Universal Robots palletizing",
          "UR20 palletizer",
          "UR30 palletizing",
        ],
      },
    },
    headline: { es: "Robot Paletizador", en: "Palletizing Robot" },
    subhead: {
      es: "Robotiq · Ergonomía · NOM-036 · Paletizado automático",
      en: "Robotiq · Ergonomics · NOM-036 · Automated palletizing",
    },
    intro: {
      es: "Te invitamos a explorar la solución de paletizado que se destaca como líder en ergonomía gracias a Robotiq. En un mercado dinámico y en constante evolución, la ergonomía se ha convertido en un factor crítico para el bienestar de los trabajadores y la eficiencia de las operaciones de producción por medio de un robot paletizador.",
      en: "Explore the palletizing solution that leads in ergonomics thanks to Robotiq. In a dynamic, evolving market, ergonomics has become critical for worker wellbeing and production efficiency through a palletizing robot.",
    },
    heroHighlights: [
      { es: "Robotiq · programación sencilla", en: "Robotiq · easy programming" },
      { es: "NOM-036-1-STPS-2018", en: "NOM-036-1-STPS-2018" },
      { es: "Paletizado seguro y preciso", en: "Safe, precise palletizing" },
    ],
    preAnchors: [
      { id: "bento-grid", label: { es: "Ventajas", en: "Benefits" } },
    ],
    postAnchors: [
      { id: "servicio-relacionados", label: { es: "Otras soluciones", en: "Other solutions" } },
      { id: "servicio-cta", label: { es: "Contacto", en: "Contact" } },
    ],
    cells: [
      {
        id: "nom-036",
        gridClass: "md:col-span-2 md:row-span-2",
        icon: "scan",
        variant: "accent",
        title: {
          es: "Cumplimiento NOM-036",
          en: "NOM-036 compliance",
        },
        description: {
          es: "Ayudan a las empresas a cumplir con las nuevas normas de ergonomía. Al día con la NOM-036-1-STPS-2018, brindando una solución segura y eficiente.",
          en: "Help companies meet new ergonomics standards. Aligned with NOM-036-1-STPS-2018 for a safe, efficient solution.",
        },
      },
      {
        id: "productivity",
        gridClass: "md:col-span-2",
        icon: "arrowRight",
        variant: "ember",
        title: {
          es: "Productividad y bienestar",
          en: "Productivity and wellbeing",
        },
        description: {
          es: "Aumentan productividad y protegen la salud y bienestar de tus trabajadores.",
          en: "Increase productivity while protecting your workers' health and wellbeing.",
        },
      },
      {
        id: "ergonomics",
        gridClass: "md:col-span-2",
        icon: "users",
        variant: "violet",
        title: {
          es: "Menos carga física",
          en: "Less physical strain",
        },
        description: {
          es: "Reducen la carga física y minimizan riesgos de lesiones en tareas repetitivas de paletizado.",
          en: "Reduce physical load and minimize injury risk in repetitive palletizing tasks.",
        },
      },
      {
        id: "auto-palletizer",
        gridClass: "md:col-span-2 md:row-span-2",
        icon: "boxes",
        variant: "default",
        title: {
          es: "Paletizadora automática Robotiq",
          en: "Robotiq automatic palletizer",
        },
        description: {
          es: "Incorpora un robot colaborativo previamente programado de Robotiq. Con herramientas de fácil programación, implementa rápidamente esta solución en tu planta y disfruta de un proceso seguro, rápido y preciso.",
          en: "Integrates a pre-programmed collaborative robot from Robotiq. With easy programming tools, deploy quickly on your floor for a safe, fast and precise process.",
        },
      },
      {
        id: "box-palletizing",
        gridClass: "md:col-span-2",
        icon: "packageOpen",
        variant: "accent",
        title: {
          es: "Paletizado de cajas",
          en: "Box palletizing",
        },
        description: {
          es: "Uno de los usos más comunes de la paletizadora automática es el paletizado de cajas mediante el robot paletizador.",
          en: "A common use of the automatic palletizer is box palletizing with the palletizing robot.",
        },
      },
    ],
    relatedSectionTitle: {
      es: "¿Requieres de otras soluciones?",
      en: "Need other solutions?",
    },
    relatedSolutions: [
      sharedRelated.internalLogistics,
      sharedRelated.collaborativeStation,
    ],
    closingCta: {
      title: {
        es: "¡Nuestra solución de paletizadora automática de Robotiq mejorará la ergonomía y eficiencia en tu empresa!",
        en: "Our Robotiq automatic palletizer will improve ergonomics and efficiency in your plant!",
      },
      body: {
        es: "Descubre cómo el robot paletizador puede transformar tu línea de producción. Contáctanos hoy mismo para obtener más información y dar el primer paso hacia un paletizado más seguro y eficiente.",
        en: "Discover how a palletizing robot can transform your production line. Contact us today for more information and take the first step toward safer, more efficient palletizing.",
      },
      button: { es: "Contáctanos", en: "Contact us" },
    },
  },
  {
    slug: "collaborative-station",
    seo: {
      title: {
        es: "Collaborative Station — Estaciones UR | HTL Electronics",
        en: "Collaborative Station — UR Stations | HTL Electronics",
      },
      description: {
        es: "Estaciones colaborativas con robot Universal Robots preprogramado, EOAT personalizados y estructura optimizada. Soldadura, inspección, ensamble y más.",
        en: "Collaborative stations with pre-programmed Universal Robots, custom EOAT and optimized structure. Welding, inspection, assembly and more.",
      },
    },
    headline: { es: "Collaborative Station", en: "Collaborative Station" },
    subhead: {
      es: "Universal Robots · EOAT · Soldadura · Inspección · Ensamble",
      en: "Universal Robots · EOAT · Welding · Inspection · Assembly",
    },
    intro: {
      es: "Diseñadas para ofrecer lo mejor en tecnología y eficiencia. Cada estación incluye un robot preprogramado de la reconocida marca Universal Robots, listo para trabajar en tu aplicación específica.",
      en: "Designed to deliver the best in technology and efficiency. Each station includes a pre-programmed robot from Universal Robots, ready for your specific application.",
    },
    heroHighlights: [
      { es: "Universal Robots preprogramado", en: "Pre-programmed Universal Robots" },
      { es: "EOAT de línea o a medida", en: "Standard or custom EOAT" },
      { es: "Celda lista para producción", en: "Production-ready cell" },
    ],
    preAnchors: [
      { id: "bento-grid", label: { es: "Aplicaciones", en: "Applications" } },
    ],
    postAnchors: [
      { id: "servicio-relacionados", label: { es: "Otras soluciones", en: "Other solutions" } },
      { id: "servicio-cta", label: { es: "Contacto", en: "Contact" } },
    ],
    cells: [
      {
        id: "eoat",
        gridClass: "md:col-span-2 md:row-span-2",
        icon: "wrench",
        variant: "accent",
        title: { es: "EOAT a tu medida", en: "EOAT tailored to you" },
        description: {
          es: "Amplia gama de EOAT (End of Arm Tool) de línea o personalizados según tus requerimientos, para manipulación precisa y segura de tus productos.",
          en: "Wide range of standard or custom End-of-Arm Tools for precise, safe handling of your products.",
        },
      },
      {
        id: "structure",
        gridClass: "md:col-span-2",
        icon: "layers",
        variant: "default",
        title: {
          es: "Estructura optimizada",
          en: "Optimized structure",
        },
        description: {
          es: "Estructura especialmente diseñada para alojar el robot de manera óptima, asegurando la máxima funcionalidad en tu línea de producción.",
          en: "Purpose-built structure to house the robot optimally, ensuring maximum functionality on your production line.",
        },
      },
      {
        id: "welding",
        gridClass: "md:col-span-2",
        icon: "flame",
        variant: "ember",
        title: { es: "Soldadura", en: "Welding" },
        description: {
          es: "Robot colaborativo para soldadura asistida con repetibilidad y trazabilidad en línea.",
          en: "Collaborative robot for assisted welding with repeatability and in-line traceability.",
        },
      },
      {
        id: "inspection",
        gridClass: "md:col-span-2",
        icon: "scan",
        variant: "violet",
        title: { es: "Inspección", en: "Inspection" },
        description: {
          es: "Secuencias de inspección y medición en línea con visión y registro de calidad.",
          en: "In-line inspection and measurement sequences with vision and quality logging.",
        },
      },
      {
        id: "insertion",
        gridClass: "md:col-span-2",
        icon: "packageOpen",
        variant: "default",
        title: { es: "Inserción", en: "Insertion" },
        description: {
          es: "Ensamble de insertos y componentes delicados con fuerza controlada.",
          en: "Delicate inserts and components with controlled force.",
        },
      },
      {
        id: "screw",
        gridClass: "md:col-span-2",
        icon: "nut",
        variant: "accent",
        title: { es: "Atornillado", en: "Screwdriving" },
        description: {
          es: "Atornillado con torque y ángulo controlados, trazabilidad por estación.",
          en: "Screwdriving with controlled torque and angle, per-station traceability.",
        },
      },
      {
        id: "finishing",
        gridClass: "md:col-span-2",
        icon: "scan",
        variant: "ember",
        title: { es: "Terminado", en: "Finishing" },
        description: {
          es: "Operaciones de terminado y acabado con consistencia y menor variabilidad.",
          en: "Finishing operations with consistency and lower variability.",
        },
      },
      {
        id: "assembly",
        gridClass: "md:col-span-2",
        icon: "boxes",
        variant: "violet",
        title: { es: "Ensamble", en: "Assembly" },
        description: {
          es: "Ensamble de subconjuntos con guiado por fuerza y secuencias repetibles.",
          en: "Sub-assembly with force guidance and repeatable sequences.",
        },
      },
      {
        id: "labeling",
        gridClass: "md:col-span-2",
        icon: "tag",
        variant: "default",
        title: { es: "Etiquetado", en: "Labeling" },
        description: {
          es: "Aplicación de etiquetas en línea con alineación y verificación.",
          en: "In-line label application with alignment and verification.",
        },
      },
      {
        id: "engraving",
        gridClass: "md:col-span-2",
        icon: "tag",
        variant: "accent",
        title: { es: "Grabado", en: "Engraving" },
        description: {
          es: "Grabado y marcado de piezas con posicionamiento preciso.",
          en: "Part engraving and marking with precise positioning.",
        },
      },
    ],
    relatedSectionTitle: {
      es: "¿Requieres de otras soluciones?",
      en: "Need other solutions?",
    },
    relatedSolutions: [
      sharedRelated.paletizadores,
      sharedRelated.internalLogistics,
    ],
    closingCta: {
      title: {
        es: "¡Estamos emocionados de ser tu aliado en la automatización del futuro!",
        en: "We're excited to be your partner in the automation of the future!",
      },
      body: {
        es: "Puedes adquirir la estación colaborativa completa o los componentes de manera individual. Descubre cómo nuestras estaciones pueden mejorar la productividad y eficiencia en tu empresa. Contáctanos hoy mismo.",
        en: "Purchase the full collaborative station or individual components. Discover how our stations can improve productivity and efficiency. Contact us today.",
      },
      button: { es: "Contáctanos", en: "Contact us" },
    },
  },
  {
    slug: "internal-logistics",
    seo: {
      title: {
        es: "Logística interna con AMR MiR | HTL Electronics",
        en: "Internal logistics with MiR AMRs | HTL Electronics",
      },
      description: {
        es: "Distribuidores autorizados MiR. Soluciones de logística interna con AMR autónomos, levantamiento de datos y servicio integral de conceptualización a implementación.",
        en: "Authorized MiR distributors. Internal logistics with autonomous AMRs, site surveys and full service from concept to deployment.",
      },
    },
    headline: { es: "Logística interna con AMR", en: "Internal logistics with AMRs" },
    subhead: {
      es: "MiR · AMR · Logística interna · Transporte autónomo",
      en: "MiR · AMR · Internal logistics · Autonomous transport",
    },
    intro: {
      es: "Como distribuidores autorizados, estamos comprometidos a brindarte las mejores soluciones para optimizar tu logística interna. Desde el primer paso, nos aseguramos de acompañarte en todo el proceso. Nuestro equipo de expertos realiza un levantamiento de datos completo, comprendiendo tus necesidades específicas y desafíos logísticos.",
      en: "As authorized distributors, we are committed to providing the best solutions to optimize your internal logistics. From day one, we support you through the entire process. Our experts conduct a full site survey to understand your specific needs and logistics challenges.",
    },
    heroHighlights: [
      { es: "Distribuidor autorizado MiR", en: "Authorized MiR distributor" },
      { es: "AMR autónomos industriales", en: "Industrial autonomous AMRs" },
      { es: "Servicio integral HTL", en: "End-to-end HTL service" },
    ],
    preAnchors: [
      { id: "bento-grid", label: { es: "Capacidades", en: "Capabilities" } },
    ],
    postAnchors: [
      { id: "servicio-relacionados", label: { es: "Otras soluciones", en: "Other solutions" } },
      { id: "servicio-cta", label: { es: "Contacto", en: "Contact" } },
    ],
    cells: [
      {
        id: "mir-amr",
        gridClass: "md:col-span-2 md:row-span-2",
        icon: "boxes",
        variant: "accent",
        title: {
          es: "Soluciones MiR",
          en: "MiR solutions",
        },
        description: {
          es: "Los productos MiR nos permiten ofrecer una amplia variedad de soluciones de logística, desde el transporte de paletas y materiales hasta la entrega de suministros en entornos industriales. Robots móviles autónomos diseñados para operar de manera segura y eficiente.",
          en: "MiR products enable a wide range of logistics solutions—from pallet and material transport to supply delivery in industrial environments. Autonomous mobile robots built for safe, efficient operation.",
        },
      },
      {
        id: "survey",
        gridClass: "md:col-span-2",
        icon: "book",
        variant: "default",
        title: {
          es: "Levantamiento de datos",
          en: "Site survey",
        },
        description: {
          es: "Análisis completo de tus necesidades y desafíos logísticos antes de diseñar la solución.",
          en: "Full analysis of your needs and logistics challenges before designing the solution.",
        },
      },
      {
        id: "custom",
        gridClass: "md:col-span-2",
        icon: "wrench",
        variant: "violet",
        title: {
          es: "Solución personalizada",
          en: "Custom solution",
        },
        description: {
          es: "Diseñamos una solución personalizada adaptada perfectamente a tu industria.",
          en: "We design a custom solution tailored to your industry.",
        },
      },
      {
        id: "projects",
        gridClass: "md:col-span-2",
        icon: "arrowRight",
        variant: "ember",
        title: {
          es: "Metodología de implementación",
          en: "Implementation methodology",
        },
        description: {
          es: "Metodología estructurada para evaluar layout, flujos, throughput e integraciones antes del despliegue en planta.",
          en: "Structured methodology to assess layout, flows, throughput and integrations before on-site deployment.",
        },
      },
      {
        id: "full-service",
        gridClass: "md:col-span-2 md:row-span-2",
        icon: "layers",
        variant: "accent",
        title: {
          es: "Servicio integral",
          en: "End-to-end service",
        },
        description: {
          es: "Brindamos un servicio integral, desde conceptualización hasta la realización e implementación en planta.",
          en: "Full service from concept through realization and on-site implementation.",
        },
        bullets: {
          es: [
            "Reducción de tiempos de espera",
            "Mayor productividad en planta",
            "Operación segura en entornos dinámicos",
          ],
          en: [
            "Reduced wait times",
            "Higher plant productivity",
            "Safe operation in dynamic environments",
          ],
        },
      },
    ],
    relatedSectionTitle: {
      es: "¿Requieres de otras soluciones?",
      en: "Need other solutions?",
    },
    relatedSolutions: [
      sharedRelated.paletizadores,
      sharedRelated.collaborativeStation,
    ],
    closingCta: {
      title: {
        es: "Evalúe su logística interna con AMR MiR",
        en: "Assess your internal logistics with MiR AMRs",
      },
      body: {
        es: "Comparta layout, cargas, throughput e integraciones. Nuestro equipo dimensiona flota, rutas y viabilidad técnica con metodología HTL y soporte local en México.",
        en: "Share layout, loads, throughput and integrations. Our team sizes fleet, routes and technical feasibility using HTL methodology and local support in Mexico.",
      },
      button: { es: "Contáctanos", en: "Contact us" },
    },
  },
];

export function getServiceLandingPage(
  slug: string,
): ServiceLandingPageContent | undefined {
  return pages.find((p) => p.slug === slug);
}

export function getAllServiceLandingPages(): ServiceLandingPageContent[] {
  return pages;
}
