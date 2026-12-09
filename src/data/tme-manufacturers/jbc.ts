import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · JBC */
export const jbcManufacturerPage = {
  slug: "jbc",
  tmeSearchName: "JBC TOOLS",
  brandAliases: ["jbc", "jbc tools"],
  displayName: "JBC",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/jbc.webp",
  heroAccent: "#e30613",
  website: "https://www.jbctools.com",
  seo: {
    title: {
      es: "JBC — Catálogo TME con HTL",
      en: "JBC — TME catalog with HTL",
    },
    description: {
      es: "JBC diseña estaciones de soldadura, cartuchos y sistemas de control térmico para producción y retrabajo electrónico. Con HTL consultas la línea JBC Tools en TME y cotizas la importación a México.",
      en: "JBC designs soldering stations, cartridges, and thermal-control systems for electronic production and rework. With HTL you browse the JBC Tools line on TME and quote import into Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "JBC",
    en: "JBC",
  },
  subhead: {
    es: "Soldadura profesional · Estaciones, cartuchos y extracción",
    en: "Professional soldering · Stations, cartridges and fume extraction",
  },
  intro: {
    es: "JBC diseña estaciones de soldadura, cartuchos y sistemas de control térmico para producción y retrabajo electrónico. Con HTL consultas la línea JBC Tools en TME y cotizas la importación a México.",
    en: "JBC designs soldering stations, cartridges, and thermal-control systems for electronic production and rework. With HTL you browse the JBC Tools line on TME and quote import into Mexico.",
  },
  highlights: [
    { es: "Soldadura con control térmico", en: "Soldering with thermal control" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "La marca española es habitual en líneas SMT y laboratorios que necesitan cambio rápido de punta y control de temperatura. El filtro TME de esta página es JBC TOOLS.",
    en: "The Spanish brand is common on SMT lines and labs that need fast tip change and temperature control. The TME filter on this page is JBC TOOLS.",
  },
  strengthsTitle: {
    es: "Por qué cotizar JBC con HTL",
    en: "Why quote JBC with HTL",
  },
  strengths: [
    {
      title: { es: "Estaciones y consumibles", en: "Stations and consumables" },
      body: { es: "Localiza estaciones, cartuchos y accesorios JBC por MPN con stock TME.", en: "Locate JBC stations, cartridges, and accessories by MPN with TME stock." },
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
    es: "Categorías JBC en TME",
    en: "JBC categories on TME",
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
    es: "Una selección en vivo del catálogo TME de JBC, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the JBC TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo JBC en TME",
    en: "JBC catalog on TME",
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
    es: "Buscar dentro de JBC: MPN, símbolo, descripción…",
    en: "Search within JBC: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de JBC",
    en: "View JBC products",
  },
} as const satisfies TmeManufacturerPageContent<"jbc">;
