import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · Winsen */
export const winsenManufacturerPage = {
  slug: "winsen",
  tmeSearchName: "WINSEN",
  brandAliases: ["winsen"],
  displayName: "Winsen",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/winsen.webp",
  heroAccent: "#0072bc",
  website: "https://www.winsen-sensor.com",
  seo: {
    title: {
      es: "Winsen — Catálogo TME con HTL",
      en: "Winsen — TME catalog with HTL",
    },
    description: {
      es: "Winsen fabrica sensores de gas semiconductores, electroquímicos, catalíticos y NDIR para CO2, metano, combustibles y calidad de aire. HTL abre su catálogo TME con stock, cotización e importación a México.",
      en: "Winsen manufactures semiconductor, electrochemical, catalytic, and NDIR gas sensors for CO2, methane, combustibles, and air quality. HTL opens its TME catalog with stock, quoting, and import into Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "Winsen",
    en: "Winsen",
  },
  subhead: {
    es: "Sensores de gas · CO2, combustibles y calidad de aire",
    en: "Gas sensors · CO2, combustibles and air quality",
  },
  intro: {
    es: "Winsen fabrica sensores de gas semiconductores, electroquímicos, catalíticos y NDIR para CO2, metano, combustibles y calidad de aire. HTL abre su catálogo TME con stock, cotización e importación a México.",
    en: "Winsen manufactures semiconductor, electrochemical, catalytic, and NDIR gas sensors for CO2, methane, combustibles, and air quality. HTL opens its TME catalog with stock, quoting, and import into Mexico.",
  },
  highlights: [
    { es: "Detección de gases", en: "Gas detection" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "Zhengzhou Winsen es un especialista en detección de gases con más de tres décadas de fabricación, desde módulos para producto OEM hasta sensores de proceso. En TME se consulta como WINSEN.",
    en: "Zhengzhou Winsen is a gas-detection specialist with more than three decades of manufacturing, from OEM modules to process sensors. On TME it is queried as WINSEN.",
  },
  strengthsTitle: {
    es: "Por qué cotizar Winsen con HTL",
    en: "Why quote Winsen with HTL",
  },
  strengths: [
    {
      title: { es: "Sensores y módulos", en: "Sensors and modules" },
      body: { es: "Filtra Winsen por gas objetivo o MPN y revisa stock antes de integrar.", en: "Filter Winsen by target gas or MPN and check stock before integrating." },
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
    es: "Categorías Winsen en TME",
    en: "Winsen categories on TME",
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
    es: "Una selección en vivo del catálogo TME de Winsen, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the Winsen TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo Winsen en TME",
    en: "Winsen catalog on TME",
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
    es: "Buscar dentro de Winsen: MPN, símbolo, descripción…",
    en: "Search within Winsen: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de Winsen",
    en: "View Winsen products",
  },
} as const satisfies TmeManufacturerPageContent<"winsen">;
