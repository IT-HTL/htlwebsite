import type { Locale } from "@/data/navigation";

export type LandingCopy = { es: string; en: string };

export const mainLandingSeo = {
  title: {
    es: "Automatización y robótica colaborativa | HTL",
    en: "Collaborative automation and robotics | HTL",
  },
  description: {
    es: "HTL convierte tecnología colaborativa en soluciones industriales: paletizado, cobots, AMR, integración, capacitación y componentes, con soporte en México.",
    en: "HTL turns collaborative technology into industrial solutions: palletizing, cobots, AMRs, integration, training, and components, with support in Mexico.",
  },
};

export const mainLanding = {
  hero: {
    title: {
      es: "Convertimos tecnología colaborativa en soluciones industriales",
      en: "We turn collaborative technology into industrial solutions",
    },
    subtitle: {
      es: "Distribución. Integración. Capacitación. Componentes industriales.",
      en: "Distribution. Integration. Training. Industrial components.",
    },
    ctaPrimary: { es: "Explorar soluciones", en: "Explore solutions" },
    ctaSecondary: { es: "Conocer HTL", en: "Meet HTL" },
  },
  partners: {
    gsi: { es: "Global System Integrator", en: "Global System Integrator" },
    robotiq: { es: "Expert Partner 2026", en: "Expert Partner 2026" },
    tme: { es: "Componentes industriales", en: "Industrial components" },
  },
  featured: {
    kicker: { es: "Solución destacada", en: "Featured solution" },
    title: { es: "HTL Palletizer Solution", en: "HTL Palletizer Solution" },
    body: {
      es: "Paletizado colaborativo al final de su línea, con tecnología Robotiq, conveyors y herramentales desarrollados por HTL.",
      en: "Collaborative palletizing at the end of your line, with Robotiq technology, conveyors, and end-of-arm tooling developed by HTL.",
    },
    cta: { es: "Conocer la solución", en: "See the solution" },
    tag: { es: "Celda de paletizado robótico", en: "Robotic palletizing cell" },
    tagSub: { es: "Ciclo continuo · Alta repetibilidad", en: "Continuous cycle · High repeatability" },
    badge: { es: "Grado industrial", en: "Industrial grade" },
    pillars: [
      {
        title: { es: "Configuraciones", en: "Configurations" },
        body: { es: "Según carga y altura", en: "By payload and height" },
      },
      {
        title: { es: "Conveyor", en: "Conveyor" },
        body: { es: "Estándar o a medida", en: "Standard or custom" },
      },
      {
        title: { es: "EOAT diseñado", en: "Designed EOAT" },
        body: { es: "Para el producto específico", en: "For the specific product" },
      },
      {
        title: { es: "Instalación y soporte", en: "Install and support" },
        body: { es: "Capacitación técnica en planta", en: "On-site technical training" },
      },
    ] as const,
  },
  solutions: {
    title: {
      es: "Soluciones para transformar su operación",
      en: "Solutions to transform your operation",
    },
    subtitle: {
      es: "Tecnologías llave en mano adaptadas a la demanda productiva.",
      en: "Turnkey technologies adapted to production demand.",
    },
  },
  brandsKicker: {
    es: "Tecnología que integramos",
    en: "Technology we integrate",
  },
  process: {
    title: {
      es: "De la evaluación a la continuidad operativa",
      en: "From evaluation to operational continuity",
    },
    steps: [
      {
        title: { es: "Ingeniería de aplicación", en: "Application engineering" },
        body: { es: "Del concepto a la solución.", en: "From concept to solution." },
      },
      {
        title: { es: "Conveyors y EOAT", en: "Conveyors and EOAT" },
        body: { es: "Diseño y fabricación a la medida.", en: "Custom design and build." },
      },
      {
        title: { es: "Seguridad industrial", en: "Industrial safety" },
        body: { es: "Celdas seguras y cumplimiento.", en: "Safe cells and compliance." },
      },
      {
        title: { es: "Programación y puesta en marcha", en: "Programming and commissioning" },
        body: { es: "Integración rápida y confiable.", en: "Fast, reliable integration." },
      },
      {
        title: { es: "Capacitación certificada", en: "Certified training" },
        body: { es: "Equipos más productivos.", en: "More productive teams." },
      },
      {
        title: { es: "Refacciones y soporte", en: "Spares and support" },
        body: { es: "Disponibilidad y continuidad.", en: "Availability and continuity." },
      },
    ] as const,
  },
  continuity: {
    title: {
      es: "Más que equipos: continuidad operativa",
      en: "More than equipment: operational continuity",
    },
    body: {
      es: "Le acompañamos en cada etapa, con un equipo técnico en México que entiende su industria.",
      en: "We stay with you at every stage, with a technical team in Mexico that understands your industry.",
    },
    items: [
      { es: "Soporte en México", en: "Support in Mexico" },
      { es: "Refacciones originales", en: "Genuine spare parts" },
      { es: "Capacitación técnica", en: "Technical training" },
      { es: "Servicio remoto y en sitio", en: "Remote and on-site service" },
      { es: "Acompañamiento durante todo el ciclo de vida", en: "Support across the full lifecycle" },
    ] as const,
    badge: { es: "Equipo técnico certificado", en: "Certified technical team" },
  },
  reach: {
    title: [
      { es: "Experiencia local.", en: "Local experience." },
      { es: "Alcance global.", en: "Global reach." },
    ] as const,
    body: {
      es: "Combinamos la cercanía y el conocimiento del mercado mexicano con el respaldo de las mejores tecnologías del mundo.",
      en: "We combine proximity and knowledge of the Mexican market with the backing of the world’s leading technologies.",
    },
    map: {
      es: "Mapa de Norteamérica que muestra la conexión entre Dallas, Texas y México.",
      en: "Map of North America showing the link between Dallas, Texas and Mexico.",
    },
    dallas: "Dallas, TX",
    mexico: { es: "México", en: "Mexico" },
    facts: [
      [
        { es: "Componentes industriales", en: "Industrial components" },
        { es: "desde 2009", en: "since 2009" },
      ],
      [
        { es: "Tecnologías colaborativas", en: "Collaborative technologies" },
        { es: "desde 2016", en: "since 2016" },
      ],
      [
        { es: "Centros de capacitación:", en: "Training centers:" },
        { es: "Guadalajara y Querétaro", en: "Guadalajara and Querétaro" },
      ],
    ] as const,
  },
  tme: {
    kicker: { es: "Componentes industriales", en: "Industrial components" },
    body: {
      es: "Un amplio portafolio de componentes para automatización industrial y control de movimiento.",
      en: "A broad portfolio of components for industrial automation and motion control.",
    },
    cta: { es: "Solicitar componentes", en: "Request components" },
    partsAlt: {
      es: "Componentes para automatización industrial",
      en: "Components for industrial automation",
    },
    integrator: { es: "Global System Integrator", en: "Global System Integrator" },
    robotiq: ["Robotiq", "Expert Partner", "2026"] as const,
    training: ["Authorized", "Training Centers"] as const,
  },
  form: {
    kicker: { es: "Evaluación técnica", en: "Technical evaluation" },
    title: { es: "Conversemos sobre su aplicación", en: "Let’s talk about your application" },
    body: {
      es: "Cuéntenos sobre su proceso y nuestro equipo de aplicación le ayudará a encontrar la solución técnica.",
      en: "Tell us about your process and our application team will help you find the right technical solution.",
    },
    notes: [
      { es: "Asesoría técnica sin compromiso", en: "Technical advice with no obligation" },
      { es: "Cálculo de retorno de inversión", en: "Return-on-investment estimate" },
      { es: "Demostración en sitio o showroom", en: "On-site or showroom demonstration" },
    ] as const,
    application: { es: "Aplicación", en: "Application" },
    applicationPh: { es: "Seleccione la aplicación", en: "Select the application" },
    apps: [
      { value: "paletizado", es: "Paletizado / despaletizado", en: "Palletizing / depalletizing" },
      { value: "amr", es: "Transporte intralogístico AMR", en: "AMR internal transport" },
      { value: "pick-place", es: "Pick and place / empaque", en: "Pick and place / packing" },
      { value: "integracion", es: "Integración a medida", en: "Custom integration" },
      { value: "componentes", es: "Refacciones y componentes", en: "Spares and components" },
    ] as const,
    product: { es: "Producto a manipular", en: "Product to handle" },
    productPh: { es: "Tipo de empaque / producto", en: "Package / product type" },
    products: [
      { value: "caja", es: "Caja de cartón", en: "Carton box" },
      { value: "saco", es: "Saco / bolsa flexible", en: "Sack / flexible bag" },
      { value: "cubeta", es: "Cubeta / tambor", en: "Pail / drum" },
      { value: "pieza", es: "Pieza o componente", en: "Part or component" },
    ] as const,
    weight: { es: "Peso estimado", en: "Estimated weight" },
    cadence: { es: "Cadencia requerida", en: "Required rate" },
    company: { es: "Empresa", en: "Company" },
    companyPh: { es: "Nombre de su organización", en: "Your organization" },
    contact: { es: "Contacto", en: "Contact" },
    contactPh: { es: "nombre@empresa.com", en: "name@company.com" },
    emailHint: {
      es: "Use un correo para que el equipo pueda responder.",
      en: "Use an email so the team can reply.",
    },
    submit: { es: "Solicitar evaluación", en: "Request evaluation" },
    sending: { es: "Enviando…", en: "Sending…" },
    ok: {
      es: "Recibimos su solicitud. El equipo de aplicación le contactará.",
      en: "We received your request. The application team will contact you.",
    },
    err: {
      es: "No pudimos enviar la solicitud. Intente de nuevo.",
      en: "We couldn’t send the request. Please try again.",
    },
  },
} as const;

export function pick(copy: LandingCopy, locale: Locale): string {
  return locale === "en" ? copy.en : copy.es;
}
