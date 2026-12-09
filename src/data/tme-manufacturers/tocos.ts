import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · TOCOS */
export const tocosManufacturerPage = {
  slug: "tocos",
  tmeSearchName: "TOCOS",
  brandAliases: ["tocos", "tokyo cosmos"],
  displayName: "TOCOS",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/tocos.webp",
  heroAccent: "#003366",
  website: "https://www.tocos-j.co.jp",
  seo: {
    title: {
      es: "TOCOS — Catálogo TME con HTL",
      en: "TOCOS — TME catalog with HTL",
    },
    description: {
      es: "TOCOS (Tokyo Cosmos Electric) fabrica potenciómetros de ajuste, de panel y sensores de posición para electrónica industrial y de consumo. HTL abre su catálogo TME con cotización e importación a México.",
      en: "TOCOS (Tokyo Cosmos Electric) manufactures trimmers, panel potentiometers, and position sensors for industrial and consumer electronics. HTL opens its TME catalog with quoting and import into Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "TOCOS",
    en: "TOCOS",
  },
  subhead: {
    es: "Potenciómetros · Ajuste, panel y sensado de posición",
    en: "Potentiometers · Trimmers, panel and position sensing",
  },
  intro: {
    es: "TOCOS (Tokyo Cosmos Electric) fabrica potenciómetros de ajuste, de panel y sensores de posición para electrónica industrial y de consumo. HTL abre su catálogo TME con cotización e importación a México.",
    en: "TOCOS (Tokyo Cosmos Electric) manufactures trimmers, panel potentiometers, and position sensors for industrial and consumer electronics. HTL opens its TME catalog with quoting and import into Mexico.",
  },
  highlights: [
    { es: "Ajuste y posición", en: "Adjustment and position" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "La firma japonesa es un clásico en potenciómetros de carbón y cermet, tanto de un solo giro como multivuelta. El filtro de fabricante en TME es TOCOS.",
    en: "The Japanese firm is a classic in carbon and cermet potentiometers, both single-turn and multiturn. The TME manufacturer filter is TOCOS.",
  },
  strengthsTitle: {
    es: "Por qué cotizar TOCOS con HTL",
    en: "Why quote TOCOS with HTL",
  },
  strengths: [
    {
      title: { es: "Potenciómetros", en: "Potentiometers" },
      body: { es: "Busca TOCOS por valor, montaje o MPN y valida stock TME.", en: "Search TOCOS by value, mounting, or MPN and validate TME stock." },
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
    es: "Categorías TOCOS en TME",
    en: "TOCOS categories on TME",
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
    es: "Una selección en vivo del catálogo TME de TOCOS, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the TOCOS TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo TOCOS en TME",
    en: "TOCOS catalog on TME",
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
    es: "Buscar dentro de TOCOS: MPN, símbolo, descripción…",
    en: "Search within TOCOS: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de TOCOS",
    en: "View TOCOS products",
  },
} as const satisfies TmeManufacturerPageContent<"tocos">;
