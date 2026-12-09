import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · JB Capacitors */
export const jbCapacitorsManufacturerPage = {
  slug: "jb-capacitors",
  tmeSearchName: "JB CAPACITORS",
  brandAliases: ["jb capacitors", "jb capacitor", "jb"],
  displayName: "JB Capacitors",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/jb-capacitors.webp",
  heroAccent: "#0a3d62",
  website: "https://www.jbcapacitors.com",
  seo: {
    title: {
      es: "JB Capacitors — Catálogo TME con HTL",
      en: "JB Capacitors — TME catalog with HTL",
    },
    description: {
      es: "JB Capacitors fabrica capacitores de película, electrolíticos y formatos snap-in para fuentes, audio, iluminación y electrónica de potencia. HTL abre su catálogo TME con cotización e importación a México.",
      en: "JB Capacitors manufactures film, electrolytic, and snap-in capacitors for power supplies, audio, lighting, and power electronics. HTL opens its TME catalog with quoting and import into Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "JB Capacitors",
    en: "JB Capacitors",
  },
  subhead: {
    es: "Capacitores · Película, electrolíticos y snap-in",
    en: "Capacitors · Film, electrolytic and snap-in",
  },
  intro: {
    es: "JB Capacitors fabrica capacitores de película, electrolíticos y formatos snap-in para fuentes, audio, iluminación y electrónica de potencia. HTL abre su catálogo TME con cotización e importación a México.",
    en: "JB Capacitors manufactures film, electrolytic, and snap-in capacitors for power supplies, audio, lighting, and power electronics. HTL opens its TME catalog with quoting and import into Mexico.",
  },
  highlights: [
    { es: "Capacitores para fuente y filtrado", en: "Capacitors for supplies and filtering" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "El fabricante taiwanés cubre dieléctricos de uso general e industrial, con series pensadas para reemplazo y diseño de volumen. En TME el nombre de fabricante es JB CAPACITORS.",
    en: "The Taiwanese manufacturer covers general-purpose and industrial dielectrics, with series aimed at replacement and volume design. On TME the manufacturer name is JB CAPACITORS.",
  },
  strengthsTitle: {
    es: "Por qué cotizar JB Capacitors con HTL",
    en: "Why quote JB Capacitors with HTL",
  },
  strengths: [
    {
      title: { es: "Película y electrolíticos", en: "Film and electrolytics" },
      body: { es: "Filtra JB Capacitors por dieléctrico, voltaje o MPN y compara stock.", en: "Filter JB Capacitors by dielectric, voltage, or MPN and compare stock." },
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
    es: "Categorías JB Capacitors en TME",
    en: "JB Capacitors categories on TME",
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
    es: "Una selección en vivo del catálogo TME de JB Capacitors, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the JB Capacitors TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo JB Capacitors en TME",
    en: "JB Capacitors catalog on TME",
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
    es: "Buscar dentro de JB Capacitors: MPN, símbolo, descripción…",
    en: "Search within JB Capacitors: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de JB Capacitors",
    en: "View JB Capacitors products",
  },
} as const satisfies TmeManufacturerPageContent<"jb-capacitors">;
