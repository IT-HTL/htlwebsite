import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · Royalohm */
export const royalohmManufacturerPage = {
  slug: "royalohm",
  tmeSearchName: "ROYALOHM",
  brandAliases: ["royalohm", "royal ohm"],
  displayName: "Royalohm",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/royalohm.webp",
  heroAccent: "#f5c400",
  website: "https://www.royalohm.com",
  seo: {
    title: {
      es: "Royalohm — Catálogo TME con HTL",
      en: "Royalohm — TME catalog with HTL",
    },
    description: {
      es: "Royalohm produce resistencias de chip, MELF, potencia y redes para electrónica de consumo, industrial y automotriz. HTL abre su catálogo TME para cotizar e importar a México.",
      en: "Royalohm produces chip, MELF, power, and network resistors for consumer, industrial, and automotive electronics. HTL opens its TME catalog so you can quote and import into Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "Royalohm",
    en: "Royalohm",
  },
  subhead: {
    es: "Resistencias · Chip, MELF, potencia y redes",
    en: "Resistors · Chip, MELF, power and networks",
  },
  intro: {
    es: "Royalohm produce resistencias de chip, MELF, potencia y redes para electrónica de consumo, industrial y automotriz. HTL abre su catálogo TME para cotizar e importar a México.",
    en: "Royalohm produces chip, MELF, power, and network resistors for consumer, industrial, and automotive electronics. HTL opens its TME catalog so you can quote and import into Mexico.",
  },
  highlights: [
    { es: "Resistencias para el BOM", en: "Resistors for the BOM" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "El fabricante taiwanés cubre desde resistencias de uso general hasta series de potencia y anti-surge. En TME el nombre de búsqueda es ROYALOHM, una de las líneas pasivas con más referencias del portafolio.",
    en: "The Taiwanese manufacturer covers everything from general-purpose resistors to power and anti-surge series. On TME the search name is ROYALOHM, one of the passive lines with the most part numbers in the portfolio.",
  },
  strengthsTitle: {
    es: "Por qué cotizar Royalohm con HTL",
    en: "Why quote Royalohm with HTL",
  },
  strengths: [
    {
      title: { es: "Chip, potencia y redes", en: "Chip, power and networks" },
      body: { es: "Filtra Royalohm por valor, encapsulado o MPN y revisa stock TME.", en: "Filter Royalohm by value, package, or MPN and check TME stock." },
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
    es: "Categorías Royalohm en TME",
    en: "Royalohm categories on TME",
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
    es: "Una selección en vivo del catálogo TME de Royalohm, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the Royalohm TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo Royalohm en TME",
    en: "Royalohm catalog on TME",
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
    es: "Buscar dentro de Royalohm: MPN, símbolo, descripción…",
    en: "Search within Royalohm: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de Royalohm",
    en: "View Royalohm products",
  },
} as const satisfies TmeManufacturerPageContent<"royalohm">;
