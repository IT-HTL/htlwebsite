import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · Semikron Danfoss */
export const semikronDanfossManufacturerPage = {
  slug: "semikron-danfoss",
  tmeSearchName: "SEMIKRON Danfoss",
  brandAliases: [
    "semikron danfoss",
    "semikron-danfoss",
    "semikron",
    "semikron danfoss silicon power",
  ],
  displayName: "Semikron Danfoss",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/semikron-danfoss.webp",
  heroAccent: "#e00814",
  website: "https://www.semikron-danfoss.com",
  seo: {
    title: {
      es: "Semikron Danfoss — Catálogo TME con HTL",
      en: "Semikron Danfoss — TME catalog with HTL",
    },
    description: {
      es: "Conoce Semikron Danfoss y explora sus productos de potencia en el catálogo TME a través de HTL: stock en vivo, cotización e importación a México.",
      en: "Learn about Semikron Danfoss and browse its power products in the TME catalog through HTL: live stock, quoting, and import to Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "Semikron Danfoss",
    en: "Semikron Danfoss",
  },
  subhead: {
    es: "Electrónica de potencia · Módulos IGBT y soluciones de drive",
    en: "Power electronics · IGBT modules and drive solutions",
  },
  intro: {
    es: "Semikron Danfoss es referente en electrónica de potencia: módulos de potencia, stacks y soluciones para drives, energías renovables e industria. Desde HTL accedes a su oferta disponible en el catálogo TME, con cotización e importación a México.",
    en: "Semikron Danfoss is a leader in power electronics: power modules, stacks, and solutions for drives, renewables, and industry. Through HTL you access its TME catalog range, with quoting and import into Mexico.",
  },
  highlights: [
    {
      es: "Módulos de potencia e IGBT",
      en: "Power modules & IGBTs",
    },
    {
      es: "Stock TME en vivo",
      en: "Live TME stock",
    },
    {
      es: "Importación con HTL",
      en: "Import with HTL",
    },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "La unión de Semikron y Danfoss Silicon Power consolida décadas de experiencia en semiconductores de potencia y sistemas. Sus productos cubren desde componentes discretos hasta módulos y ensambles listos para integración en aplicaciones industriales exigentes.",
    en: "The combination of Semikron and Danfoss Silicon Power brings decades of experience in power semiconductors and systems. Their portfolio spans discrete components through modules and assemblies ready for demanding industrial applications.",
  },
  strengthsTitle: {
    es: "Por qué cotizar Semikron Danfoss con HTL",
    en: "Why quote Semikron Danfoss with HTL",
  },
  strengths: [
    {
      title: {
        es: "Catálogo filtrado por marca",
        en: "Brand-filtered catalog",
      },
      body: {
        es: "Consultas TME acotadas a Semikron Danfoss: menos ruido y más precisión al buscar MPN o familia de producto.",
        en: "TME lookups scoped to Semikron Danfoss: less noise and more precision when searching by MPN or product family.",
      },
    },
    {
      title: {
        es: "Categorías del fabricante",
        en: "Manufacturer categories",
      },
      body: {
        es: "Filtra por las categorías que este proveedor ofrece en TME, cargadas solo cuando tú lo solicitas.",
        en: "Filter by the categories this supplier offers in TME — loaded only when you request it.",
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
    es: "Categorías Semikron Danfoss en TME",
    en: "Semikron Danfoss categories on TME",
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
    es: "Una selección en vivo del catálogo TME de Semikron Danfoss, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the Semikron Danfoss TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo Semikron Danfoss en TME",
    en: "Semikron Danfoss catalog on TME",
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
    es: "Buscar dentro de Semikron Danfoss: MPN, símbolo, descripción…",
    en: "Search within Semikron Danfoss: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de Semikron Danfoss",
    en: "View Semikron Danfoss products",
  },
} as const satisfies TmeManufacturerPageContent<"semikron-danfoss">;
