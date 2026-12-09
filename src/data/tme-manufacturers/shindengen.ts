import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · Shindengen */
export const shindengenManufacturerPage = {
  slug: "shindengen",
  tmeSearchName: "SHINDENGEN",
  brandAliases: ["shindengen", "shindegen"],
  displayName: "Shindengen",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/shindengen.webp",
  heroAccent: "#e60012",
  website: "https://www.shindengen.com",
  seo: {
    title: {
      es: "Shindengen — Catálogo TME con HTL",
      en: "Shindengen — TME catalog with HTL",
    },
    description: {
      es: "Shindengen diseña diodos, puentes rectificadores y semiconductores de potencia para fuentes, automoción y electrónica industrial. Desde HTL consultas su catálogo TME e importas a México.",
      en: "Shindengen designs diodes, rectifier bridges, and power semiconductors for supplies, automotive, and industrial electronics. Through HTL you browse its TME catalog and import into Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "Shindengen",
    en: "Shindengen",
  },
  subhead: {
    es: "Semiconductores de potencia · Diodos, puentes y control",
    en: "Power semiconductors · Diodes, bridges and control",
  },
  intro: {
    es: "Shindengen diseña diodos, puentes rectificadores y semiconductores de potencia para fuentes, automoción y electrónica industrial. Desde HTL consultas su catálogo TME e importas a México.",
    en: "Shindengen designs diodes, rectifier bridges, and power semiconductors for supplies, automotive, and industrial electronics. Through HTL you browse its TME catalog and import into Mexico.",
  },
  highlights: [
    { es: "Rectificación y potencia", en: "Rectification and power" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "El fabricante japonés es conocido por rectificación y gestión de potencia eficiente. En TME el nombre correcto es SHINDENGEN.",
    en: "The Japanese manufacturer is known for rectification and efficient power management. On TME the correct name is SHINDENGEN.",
  },
  strengthsTitle: {
    es: "Por qué cotizar Shindengen con HTL",
    en: "Why quote Shindengen with HTL",
  },
  strengths: [
    {
      title: { es: "Diodos y puentes", en: "Diodes and bridges" },
      body: { es: "Filtra Shindengen por encapsulado o MPN y valida stock antes de diseñar la fuente.", en: "Filter Shindengen by package or MPN and validate stock before designing the supply." },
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
    es: "Categorías Shindengen en TME",
    en: "Shindengen categories on TME",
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
    es: "Una selección en vivo del catálogo TME de Shindengen, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the Shindengen TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo Shindengen en TME",
    en: "Shindengen catalog on TME",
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
    es: "Buscar dentro de Shindengen: MPN, símbolo, descripción…",
    en: "Search within Shindengen: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de Shindengen",
    en: "View Shindengen products",
  },
} as const satisfies TmeManufacturerPageContent<"shindengen">;
