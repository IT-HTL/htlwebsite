/**
 * Copy de la home (`HeroSection`, `FeaturedServices`, `PartnersShowcase`).
 * Estructura anidada por sección; claves alineadas con uso en componentes cliente.
 */

export const homeCopy = {
  hero: {
    eyebrow: {
      es: "HTL Electronics",
      en: "HTL Electronics",
    },
    titleLine1: {
      es: "Tecnologías colaborativas",
      en: "Collaborative technologies",
    },
    titleLine2: {
      es: "e intralogística autónoma.",
      en: "and autonomous intralogistics.",
    },
    subtitle: {
      es: "Distribución, integración y soporte local de cobots, AMR, herramientas Robotiq y componentes electrónicos — de la viabilidad técnica a la continuidad operativa.",
      en: "Local distribution, integration and support for cobots, AMRs, Robotiq tooling and electronic components—from technical feasibility through operational continuity.",
    },
    ctaPrimary: { es: "Solicitar asesoría", en: "Request a consultation" },
    ctaSecondary: { es: "Ver recursos", en: "Explore resources" },
  },
  services: {
    title: { es: "Recursos destacados", en: "Featured resources" },
    subtitle: {
      es: "Ingeniería, simulación y formación para que tu planta escale con seguridad y velocidad.",
      en: "Engineering, simulation and training so your plant scales with safety and speed.",
    },
    cta: { es: "Ver todos los recursos", en: "View all resources" },
  },
  partners: {
    title: { es: "Partners de confianza", en: "Trusted partners" },
    subtitle: {
      es: "Universal Robots, MiR, Robotiq y wheel.me — ecosistema colaborativo respaldado localmente por HTL.",
      en: "Universal Robots, MiR, Robotiq and wheel.me—a collaborative ecosystem backed locally by HTL.",
    },
    dragHint: { es: "Desliza", en: "Swipe" },
  },
} as const;
