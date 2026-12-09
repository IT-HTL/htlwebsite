import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · Crouzet */
export const crouzetManufacturerPage = {
  slug: "crouzet",
  tmeSearchName: "CROUZET",
  brandAliases: ["crouzet"],
  displayName: "Crouzet",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/crouzet.webp",
  heroAccent: "#e30613",
  website: "https://www.crouzet.com",
  seo: {
    title: {
      es: "Crouzet — Catálogo TME con HTL",
      en: "Crouzet — TME catalog with HTL",
    },
    description: {
      es: "Crouzet integra control, micromotores, interruptores y sensórica para maquinaria, transporte y equipo especializado. HTL pone su catálogo TME a la mano, con stock en vivo y importación a México.",
      en: "Crouzet integrates control, micromotors, switches, and sensing for machinery, transport, and specialized equipment. HTL puts its TME catalog in reach, with live stock and import into Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "Crouzet",
    en: "Crouzet",
  },
  subhead: {
    es: "Automatización · Control, micromotores y sensórica",
    en: "Automation · Control, micromotors and sensing",
  },
  intro: {
    es: "Crouzet integra control, micromotores, interruptores y sensórica para maquinaria, transporte y equipo especializado. HTL pone su catálogo TME a la mano, con stock en vivo y importación a México.",
    en: "Crouzet integrates control, micromotors, switches, and sensing for machinery, transport, and specialized equipment. HTL puts its TME catalog in reach, with live stock and import into Mexico.",
  },
  highlights: [
    { es: "Control y mecatrónica para OEMs", en: "Control and mechatronics for OEMs" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "El fabricante francés combina automatización y mecatrónica: relés de control, temporizadores, actuadores y componentes para OEMs que necesitan funciones listas para integrar. La búsqueda en esta landing queda limitada a Crouzet.",
    en: "The French manufacturer combines automation and mechatronics: control relays, timers, actuators, and components for OEMs that need functions ready to integrate. Search on this landing stays limited to Crouzet.",
  },
  strengthsTitle: {
    es: "Por qué cotizar Crouzet con HTL",
    en: "Why quote Crouzet with HTL",
  },
  strengths: [
    {
      title: { es: "Relés, motores y detección", en: "Relays, motors and detection" },
      body: { es: "Explora familias Crouzet y abre el catálogo ya filtrado a la serie que ocupa la máquina.", en: "Browse Crouzet families and open the catalog already filtered to the series the machine uses." },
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
    es: "Categorías Crouzet en TME",
    en: "Crouzet categories on TME",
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
    es: "Una selección en vivo del catálogo TME de Crouzet, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the Crouzet TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo Crouzet en TME",
    en: "Crouzet catalog on TME",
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
    es: "Buscar dentro de Crouzet: MPN, símbolo, descripción…",
    en: "Search within Crouzet: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de Crouzet",
    en: "View Crouzet products",
  },
} as const satisfies TmeManufacturerPageContent<"crouzet">;
