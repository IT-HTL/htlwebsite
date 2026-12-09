import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · ETI Polam */
export const etiPolamManufacturerPage = {
  slug: "eti-polam",
  tmeSearchName: "ETI POLAM",
  brandAliases: ["eti polam", "eti", "polam"],
  displayName: "ETI Polam",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/eti-polam.webp",
  heroAccent: "#e30613",
  website: "https://www.etigroup.eu",
  seo: {
    title: {
      es: "ETI Polam — Catálogo TME con HTL",
      en: "ETI Polam — TME catalog with HTL",
    },
    description: {
      es: "ETI Polam forma parte del grupo ETI y fabrica fusibles, portafusibles, interruptores seccionadores y material de protección para tableros. HTL concentra su catálogo TME para cotizar e importar a México.",
      en: "ETI Polam is part of the ETI group and manufactures fuses, fuse holders, switch disconnectors, and protection material for panels. HTL concentrates its TME catalog so you can quote and import into Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "ETI Polam",
    en: "ETI Polam",
  },
  subhead: {
    es: "Protección eléctrica · Fusibles, interruptores y distribución",
    en: "Electrical protection · Fuses, switches and distribution",
  },
  intro: {
    es: "ETI Polam forma parte del grupo ETI y fabrica fusibles, portafusibles, interruptores seccionadores y material de protección para tableros. HTL concentra su catálogo TME para cotizar e importar a México.",
    en: "ETI Polam is part of the ETI group and manufactures fuses, fuse holders, switch disconnectors, and protection material for panels. HTL concentrates its TME catalog so you can quote and import into Mexico.",
  },
  highlights: [
    { es: "Fusibles y seccionamiento", en: "Fuses and disconnection" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "ETI es un especialista europeo en protección de baja tensión. La línea Polam cubre fusibles cilíndricos, NH y aparamenta de seccionamiento usada en instalación industrial. La búsqueda TME de esta página usa el nombre ETI POLAM.",
    en: "ETI is a European specialist in low-voltage protection. The Polam line covers cylindrical and NH fuses and disconnect switchgear used in industrial installation. TME search on this page uses the name ETI POLAM.",
  },
  strengthsTitle: {
    es: "Por qué cotizar ETI Polam con HTL",
    en: "Why quote ETI Polam with HTL",
  },
  strengths: [
    {
      title: { es: "Protección de baja tensión", en: "Low-voltage protection" },
      body: { es: "Encuentra fusibles y aparamenta ETI Polam por tamaño, corriente o MPN.", en: "Find ETI Polam fuses and switchgear by size, current, or MPN." },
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
    es: "Categorías ETI Polam en TME",
    en: "ETI Polam categories on TME",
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
    es: "Una selección en vivo del catálogo TME de ETI Polam, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the ETI Polam TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo ETI Polam en TME",
    en: "ETI Polam catalog on TME",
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
    es: "Buscar dentro de ETI Polam: MPN, símbolo, descripción…",
    en: "Search within ETI Polam: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de ETI Polam",
    en: "View ETI Polam products",
  },
} as const satisfies TmeManufacturerPageContent<"eti-polam">;
