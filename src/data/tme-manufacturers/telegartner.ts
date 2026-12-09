import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · Telegärtner */
export const telegartnerManufacturerPage = {
  slug: "telegartner",
  tmeSearchName: "TELEGÄRTNER",
  brandAliases: ["telegartner", "telegärtner", "telegaertner"],
  displayName: "Telegärtner",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/telegartner.webp",
  heroAccent: "#003366",
  website: "https://www.telegaertner.com",
  seo: {
    title: {
      es: "Telegärtner — Catálogo TME con HTL",
      en: "Telegärtner — TME catalog with HTL",
    },
    description: {
      es: "Telegärtner fabrica conectores coaxiales, de red y soluciones de cableado para datos, RF y comunicación industrial. HTL abre su catálogo TME con cotización e importación a México.",
      en: "Telegärtner manufactures coaxial and network connectors and cabling solutions for data, RF, and industrial communication. HTL opens its TME catalog with quoting and import into Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "Telegärtner",
    en: "Telegärtner",
  },
  subhead: {
    es: "Conectividad de datos y RF · Coaxial, red y fibra",
    en: "Data and RF connectivity · Coaxial, network and fiber",
  },
  intro: {
    es: "Telegärtner fabrica conectores coaxiales, de red y soluciones de cableado para datos, RF y comunicación industrial. HTL abre su catálogo TME con cotización e importación a México.",
    en: "Telegärtner manufactures coaxial and network connectors and cabling solutions for data, RF, and industrial communication. HTL opens its TME catalog with quoting and import into Mexico.",
  },
  highlights: [
    { es: "RF, red y datos", en: "RF, network and data" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "El fabricante alemán cubre desde SMA y N hasta interfaces de cobre y fibra para planta y equipo. En TME el nombre incluye la diéresis: TELEGÄRTNER.",
    en: "The German manufacturer covers everything from SMA and N to copper and fiber interfaces for plant and equipment. On TME the name includes the umlaut: TELEGÄRTNER.",
  },
  strengthsTitle: {
    es: "Por qué cotizar Telegärtner con HTL",
    en: "Why quote Telegärtner with HTL",
  },
  strengths: [
    {
      title: { es: "Coaxial y conectividad", en: "Coaxial and connectivity" },
      body: { es: "Busca Telegärtner por serie o MPN y valida stock TME.", en: "Search Telegärtner by series or MPN and validate TME stock." },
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
    es: "Categorías Telegärtner en TME",
    en: "Telegärtner categories on TME",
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
    es: "Una selección en vivo del catálogo TME de Telegärtner, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the Telegärtner TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo Telegärtner en TME",
    en: "Telegärtner catalog on TME",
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
    es: "Buscar dentro de Telegärtner: MPN, símbolo, descripción…",
    en: "Search within Telegärtner: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de Telegärtner",
    en: "View Telegärtner products",
  },
} as const satisfies TmeManufacturerPageContent<"telegartner">;
