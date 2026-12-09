import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · Hope Microelectronics */
export const hopeManufacturerPage = {
  slug: "hope",
  tmeSearchName: "HOPE MICROELECTRONICS",
  brandAliases: ["hope microelectronics", "hope", "hoperf", "hope rf"],
  displayName: "Hope Microelectronics",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/hope.webp",
  heroAccent: "#00a0e9",
  website: "https://www.hoperf.com",
  seo: {
    title: {
      es: "Hope Microelectronics — Catálogo TME con HTL",
      en: "Hope Microelectronics — TME catalog with HTL",
    },
    description: {
      es: "Hope Microelectronics (HOPERF) diseña circuitos y módulos de radio sub-GHz, LoRa y sensores para medición, alarmas y control inalámbrico. HTL abre su catálogo TME con stock, cotización e importación a México.",
      en: "Hope Microelectronics (HOPERF) designs sub-GHz radio ICs and modules, LoRa, and sensors for metering, alarms, and wireless control. HTL opens its TME catalog with stock, quoting, and import into Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "Hope Microelectronics",
    en: "Hope Microelectronics",
  },
  subhead: {
    es: "Radio sub-GHz y sensores · Módulos LoRa y RF",
    en: "Sub-GHz radio and sensors · LoRa and RF modules",
  },
  intro: {
    es: "Hope Microelectronics (HOPERF) diseña circuitos y módulos de radio sub-GHz, LoRa y sensores para medición, alarmas y control inalámbrico. HTL abre su catálogo TME con stock, cotización e importación a México.",
    en: "Hope Microelectronics (HOPERF) designs sub-GHz radio ICs and modules, LoRa, and sensors for metering, alarms, and wireless control. HTL opens its TME catalog with stock, quoting, and import into Mexico.",
  },
  highlights: [
    { es: "Radio de largo alcance y bajo consumo", en: "Long-range, low-power radio" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "Desde Shenzhen, HOPERF desarrolla transceptores y módulos como las familias RFM para enlaces de largo alcance con bajo consumo. En TME el fabricante se consulta como HOPE MICROELECTRONICS.",
    en: "From Shenzhen, HOPERF develops transceivers and modules such as the RFM families for long-range, low-power links. On TME the manufacturer is queried as HOPE MICROELECTRONICS.",
  },
  strengthsTitle: {
    es: "Por qué cotizar Hope Microelectronics con HTL",
    en: "Why quote Hope Microelectronics with HTL",
  },
  strengths: [
    {
      title: { es: "Módulos RF y LoRa", en: "RF and LoRa modules" },
      body: { es: "Busca módulos Hope por frecuencia o MPN y valida stock antes de prototipar.", en: "Search Hope modules by frequency or MPN and validate stock before prototyping." },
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
    es: "Categorías Hope Microelectronics en TME",
    en: "Hope Microelectronics categories on TME",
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
    es: "Una selección en vivo del catálogo TME de Hope Microelectronics, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the Hope Microelectronics TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo Hope Microelectronics en TME",
    en: "Hope Microelectronics catalog on TME",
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
    es: "Buscar dentro de Hope Microelectronics: MPN, símbolo, descripción…",
    en: "Search within Hope Microelectronics: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de Hope Microelectronics",
    en: "View Hope Microelectronics products",
  },
} as const satisfies TmeManufacturerPageContent<"hope">;
