import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · SCHURTER */
export const schurterManufacturerPage = {
  slug: "schurter",
  tmeSearchName: "SCHURTER",
  brandAliases: ["schurter"],
  displayName: "SCHURTER",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/schurter.webp",
  heroAccent: "#e30613",
  website: "https://www.schurter.com",
  seo: {
    title: {
      es: "SCHURTER — Catálogo TME con HTL",
      en: "SCHURTER — TME catalog with HTL",
    },
    description: {
      es: "SCHURTER fabrica fusibles, portafusibles, filtros EMC, interruptores y conectores de entrada IEC para equipo electrónico. HTL concentra su catálogo TME para cotizar e importar a México.",
      en: "SCHURTER manufactures fuses, fuse holders, EMC filters, switches, and IEC inlet connectors for electronic equipment. HTL concentrates its TME catalog so you can quote and import into Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "SCHURTER",
    en: "SCHURTER",
  },
  subhead: {
    es: "Protección y entrada de equipo · Fusibles, EMC y conectores IEC",
    en: "Equipment protection and entry · Fuses, EMC and IEC connectors",
  },
  intro: {
    es: "SCHURTER fabrica fusibles, portafusibles, filtros EMC, interruptores y conectores de entrada IEC para equipo electrónico. HTL concentra su catálogo TME para cotizar e importar a México.",
    en: "SCHURTER manufactures fuses, fuse holders, EMC filters, switches, and IEC inlet connectors for electronic equipment. HTL concentrates its TME catalog so you can quote and import into Mexico.",
  },
  highlights: [
    { es: "Entrada de red protegida", en: "Protected mains entry" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "La empresa suiza es referencia en la entrada de red del aparato: protección, filtrado y conector en un mismo criterio de diseño. El filtro TME de esta página es SCHURTER.",
    en: "The Swiss company is a reference at the appliance mains entry: protection, filtering, and connector under one design logic. The TME filter on this page is SCHURTER.",
  },
  strengthsTitle: {
    es: "Por qué cotizar SCHURTER con HTL",
    en: "Why quote SCHURTER with HTL",
  },
  strengths: [
    {
      title: { es: "Fusibles, EMC y IEC", en: "Fuses, EMC and IEC" },
      body: { es: "Busca SCHURTER por corriente, serie o MPN y revisa stock TME.", en: "Search SCHURTER by current, series, or MPN and check TME stock." },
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
    es: "Categorías SCHURTER en TME",
    en: "SCHURTER categories on TME",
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
    es: "Una selección en vivo del catálogo TME de SCHURTER, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the SCHURTER TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo SCHURTER en TME",
    en: "SCHURTER catalog on TME",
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
    es: "Buscar dentro de SCHURTER: MPN, símbolo, descripción…",
    en: "Search within SCHURTER: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de SCHURTER",
    en: "View SCHURTER products",
  },
} as const satisfies TmeManufacturerPageContent<"schurter">;
