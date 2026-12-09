/**
 * `/contacto`: copy del formulario, intereses y tarjeta de canales.
 * `ContactInterestKey` deriva de `interests` — al añadir opción, actualizar handlers en cliente.
 */

export const contactCopy = {
  metaTitle: { es: "Contacto", en: "Contact" },
  metaDescription: {
    es: "Habla con HTL Electronics: selección de tecnologías colaborativas, AMR, herramientas Robotiq, soporte y componentes en México.",
    en: "Reach HTL Electronics: collaborative technologies, AMRs, Robotiq tooling, support and components in Mexico.",
  },
  eyebrow: {
    es: "¿Que tienes en mente?",
    en: "What do you have in mind?",
  },
  title: { es: "Contacto", en: "Contact" },
  subtitle: {
    es: "Te asesoraremos con tecnologías colaborativas, intralogística autónoma, herramientas Robotiq, soporte y componentes electrónicos.",
    en: "We will advise you on collaborative technologies, autonomous intralogistics, Robotiq tooling, support and electronic components.",
  },
  form: {
    name: { es: "Nombre completo", en: "Full name" },
    company: { es: "Empresa", en: "Company" },
    email: { es: "Correo electrónico", en: "Email" },
    phone: { es: "Teléfono (opcional)", en: "Phone (optional)" },
    interest: { es: "Me interesa", en: "I'm interested in" },
    interestPlaceholder: {
      es: "Selecciona una opción",
      en: "Select an option",
    },
    message: { es: "Mensaje", en: "Message" },
    messagePlaceholder: {
      es: "Describe brevemente línea, volumen, robots actuales o plazo…",
      en: "Briefly describe line, volume, existing robots or timeline…",
    },
    submit: { es: "Enviar solicitud", en: "Send request" },
    sending: { es: "Enviando…", en: "Sending…" },
    successTitle: { es: "Solicitud registrada", en: "Request registered" },
    successBody: {
      es: "La solicitud quedó registrada. El equipo de HTL dará seguimiento con los datos enviados.",
      en: "The request is registered. The HTL team will follow up with the details sent.",
    },
    retry: { es: "No fue posible registrar la solicitud. Los datos se conservan para reintentar.", en: "The request could not be registered. The details are kept so you can try again." },
    invalidName: { es: "Indique el nombre.", en: "Enter the name." },
    invalidEmail: { es: "Indique un correo válido.", en: "Enter a valid email." },
    privacy: {
      es: "Los datos se usan para responder esta solicitud. El correo directo sigue disponible como canal alterno.",
      en: "The details are used to answer this request. Direct email remains available as an alternate channel.",
    },
  },
  interests: {
    amr: { es: "AMR / logística interna", en: "AMR / internal logistics" },
    cobots: {
      es: "Cobots Universal Robots / Robotiq",
      en: "Universal Robots / Robotiq cobots",
    },
    palletizers: { es: "Paletizadores", en: "Palletizers" },
    simulation: { es: "Simulación / RoboDK", en: "Simulation / RoboDK" },
    training: { es: "Training Center", en: "Training Center" },
    certificaciones: { es: "Certificaciones", en: "Certifications" },
    components: {
      es: "Componentes electrónicos / TME",
      en: "Electronic components / TME",
    },
    safety: { es: "Seguridad / normativa", en: "Safety / compliance" },
    other: { es: "Otro", en: "Other" },
  },
  channels: {
    title: { es: "Canales directos", en: "Direct channels" },
    whatsapp: { es: "WhatsApp", en: "WhatsApp" },
    email: { es: "Correo", en: "Email" },
    phone: { es: "Teléfono", en: "Phone" },
    location: { es: "Cobertura", en: "Coverage" },
    locationValue: {
      es: "México y servicios regionales — agenda visita o llamada técnica.",
      en: "Mexico and regional services—schedule a visit or technical call.",
    },
    hours: { es: "Horario", en: "Hours" },
    hoursValue: {
      es: "Lun–Vie · 8:00 – 17:00 (hora Centro México)",
      en: "Mon–Fri · 8:00 – 17:00 (Mexico Central Time)",
    },
  },
} as const;

export type ContactInterestKey = keyof typeof contactCopy.interests;
