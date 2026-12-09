import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · MEDER */
export const mederManufacturerPage = {
  slug: "meder",
  tmeSearchName: "MEDER",
  brandAliases: ["meder", "standex meder", "standex-meder"],
  displayName: "MEDER",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/meder.webp",
  heroAccent: "#003366",
  website: "https://www.standexelectronics.com",
  seo: {
    title: {
      es: "MEDER — Catálogo TME con HTL",
      en: "MEDER — TME catalog with HTL",
    },
    description: {
      es: "MEDER, hoy parte de Standex Electronics, es especialista en interruptores reed, relés reed y sensores magnéticos herméticos. HTL abre su catálogo TME con cotización e importación a México.",
      en: "MEDER, now part of Standex Electronics, specializes in reed switches, reed relays, and hermetic magnetic sensors. HTL opens its TME catalog with quoting and import into Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "MEDER",
    en: "MEDER",
  },
  subhead: {
    es: "Reed y relés · Interruptores herméticos y sensado",
    en: "Reed and relays · Hermetic switches and sensing",
  },
  intro: {
    es: "MEDER, hoy parte de Standex Electronics, es especialista en interruptores reed, relés reed y sensores magnéticos herméticos. HTL abre su catálogo TME con cotización e importación a México.",
    en: "MEDER, now part of Standex Electronics, specializes in reed switches, reed relays, and hermetic magnetic sensors. HTL opens its TME catalog with quoting and import into Mexico.",
  },
  highlights: [
    { es: "Conmutación reed hermética", en: "Hermetic reed switching" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "Los contactos reed se usan donde hace falta aislamiento, larga vida y actuación magnética: seguridad, medición y conmutación de baja señal. En TME el fabricante sigue listado como MEDER.",
    en: "Reed contacts are used where isolation, long life, and magnetic actuation are required: safety, metering, and low-signal switching. On TME the manufacturer is still listed as MEDER.",
  },
  strengthsTitle: {
    es: "Por qué cotizar MEDER con HTL",
    en: "Why quote MEDER with HTL",
  },
  strengths: [
    {
      title: { es: "Reed switches y relés", en: "Reed switches and relays" },
      body: { es: "Busca contactos y relés MEDER por MPN y revisa disponibilidad en TME.", en: "Search MEDER contacts and relays by MPN and check availability on TME." },
    },
    {
      title: {
        es: "Categorías del fabricante",
        en: "Manufacturer categories",
      },
      body: {
        es: "Filtra por las categorías que este proveedor ofrece en TME y abre el catálogo ya acotado a esa familia.",
        en: "Filter by the categories this supplier offers on TME and open the catalog already scoped to that family.",
      },
    },
    {
      title: {
        es: "Operación local en México",
        en: "Local ops in Mexico",
      },
      body: {
        es: "Misma experiencia del catálogo TME: stock, precio, cotización e importación gestionada por HTL.",
        en: "Same TME catalog experience: stock, price, quoting, and import managed by HTL.",
      },
    },
  ],
  categoriesTitle: {
    es: "Categorías MEDER en TME",
    en: "MEDER categories on TME",
  },
  categoriesLead: {
    es: "Explora las familias de producto disponibles para este fabricante. Elige una categoría para filtrar el catálogo al instante.",
    en: "Browse the product families available for this manufacturer. Pick a category to filter the catalog instantly.",
  },
  popularTitle: {
    es: "Productos populares con stock",
    en: "Popular products in stock",
  },
  popularLead: {
    es: "Una selección en vivo del catálogo TME de MEDER, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the MEDER TME catalog, prioritizing availability to quote with HTL.",
  },
  browseCategoryCta: {
    es: "Ver en catálogo",
    en: "Browse in catalog",
  },
  viewAllCatalogCta: {
    es: "Explorar catálogo completo",
    en: "Browse full catalog",
  },
  catalogTitle: {
    es: "Catálogo MEDER en TME",
    en: "MEDER catalog on TME",
  },
  catalogLead: {
    es: "Busca por MPN, filtra por categoría o stock y abre fichas con precio en vivo. Misma operación HTL: cotización e importación a México.",
    en: "Search by MPN, filter by category or stock, and open live-priced product sheets. Same HTL ops: quoting and import into Mexico.",
  },
  loadCatalogCta: {
    es: "Abrir catálogo completo",
    en: "Open full catalog",
  },
  searchPlaceholder: {
    es: "Buscar dentro de MEDER: MPN, símbolo, descripción…",
    en: "Search within MEDER: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de MEDER",
    en: "View MEDER products",
  },
} as const satisfies TmeManufacturerPageContent<"meder">;
