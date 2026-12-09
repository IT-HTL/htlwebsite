import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · Telemecanique Sensors */
export const telemecaniqueManufacturerPage = {
  slug: "telemecanique",
  tmeSearchName: "TELEMECANIQUE SENSORS",
  brandAliases: ["telemecanique", "telemecanique sensors", "tesensors"],
  displayName: "Telemecanique Sensors",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/telemecanique.webp",
  heroAccent: "#3dcd58",
  website: "https://www.tesensors.com",
  seo: {
    title: {
      es: "Telemecanique Sensors — Catálogo TME con HTL",
      en: "Telemecanique Sensors — TME catalog with HTL",
    },
    description: {
      es: "Telemecanique Sensors, marca de Schneider Electric, fabrica sensores de presencia, presión, finales de carrera y detección para maquinaria. Desde HTL consultas su catálogo TME e importas a México.",
      en: "Telemecanique Sensors, a Schneider Electric brand, manufactures presence, pressure, limit-switch, and detection sensors for machinery. Through HTL you browse its TME catalog and import into Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "Telemecanique Sensors",
    en: "Telemecanique Sensors",
  },
  subhead: {
    es: "Sensores industriales · Presencia, presión y detección",
    en: "Industrial sensors · Presence, pressure and detection",
  },
  intro: {
    es: "Telemecanique Sensors, marca de Schneider Electric, fabrica sensores de presencia, presión, finales de carrera y detección para maquinaria. Desde HTL consultas su catálogo TME e importas a México.",
    en: "Telemecanique Sensors, a Schneider Electric brand, manufactures presence, pressure, limit-switch, and detection sensors for machinery. Through HTL you browse its TME catalog and import into Mexico.",
  },
  highlights: [
    { es: "Detección para la maquinaria", en: "Detection for machinery" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "La línea continúa el legado de detección industrial Telemecanique con sensores pensados para el entorno de máquina. En TME el fabricante se lista como TELEMECANIQUE SENSORS, distinto del catálogo general de Schneider Electric.",
    en: "The line continues the Telemecanique industrial detection legacy with sensors built for the machine environment. On TME the manufacturer is listed as TELEMECANIQUE SENSORS, separate from the general Schneider Electric catalog.",
  },
  strengthsTitle: {
    es: "Por qué cotizar Telemecanique Sensors con HTL",
    en: "Why quote Telemecanique Sensors with HTL",
  },
  strengths: [
    {
      title: { es: "Presencia y finales de carrera", en: "Presence and limit switches" },
      body: { es: "Filtra Telemecanique Sensors por tecnología o MPN y revisa stock.", en: "Filter Telemecanique Sensors by technology or MPN and check stock." },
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
    es: "Categorías Telemecanique Sensors en TME",
    en: "Telemecanique Sensors categories on TME",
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
    es: "Una selección en vivo del catálogo TME de Telemecanique Sensors, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the Telemecanique Sensors TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo Telemecanique Sensors en TME",
    en: "Telemecanique Sensors catalog on TME",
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
    es: "Buscar dentro de Telemecanique Sensors: MPN, símbolo, descripción…",
    en: "Search within Telemecanique Sensors: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de Telemecanique Sensors",
    en: "View Telemecanique Sensors products",
  },
} as const satisfies TmeManufacturerPageContent<"telemecanique">;
