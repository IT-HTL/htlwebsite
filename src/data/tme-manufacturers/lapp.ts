import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · LAPP */
export const lappManufacturerPage = {
  slug: "lapp",
  tmeSearchName: "LAPP",
  brandAliases: ["lapp", "lapp kabel", "lappkabel", "ölflex", "oelflex"],
  displayName: "LAPP",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/lapp.webp",
  heroAccent: "#ff6600",
  website: "https://www.lapp.com",
  seo: {
    title: {
      es: "LAPP — Catálogo TME con HTL",
      en: "LAPP — TME catalog with HTL",
    },
    description: {
      es: "Conoce LAPP y explora cables, conductores y accesorios industriales en el catálogo TME a través de HTL: stock en vivo, cotización e importación a México.",
      en: "Learn about LAPP and browse industrial cables, conductors, and accessories in the TME catalog through HTL: live stock, quoting, and import to Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "LAPP",
    en: "LAPP",
  },
  subhead: {
    es: "Cables y conectividad industrial · Control, potencia y datos",
    en: "Industrial cables and connectivity · Control, power and data",
  },
  intro: {
    es: "LAPP es referente mundial en cables, conductores y accesorios para automatización, maquinaria y energía. Desde HTL accedes a su oferta disponible en el catálogo TME, con cotización e importación a México.",
    en: "LAPP is a global reference in cables, conductors, and accessories for automation, machinery, and energy. Through HTL you access its TME catalog range, with quoting and import into Mexico.",
  },
  highlights: [
    {
      es: "Cables de control y potencia",
      en: "Control & power cables",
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
    es: "LAPP Kabel suministra soluciones de cableado para entornos exigentes: robots, transporte, alimentos, energías alternativas y carga de vehículos eléctricos. Sus líneas de control, potencia y datos están diseñadas para rendimiento continuo en planta.",
    en: "LAPP Kabel supplies cabling solutions for demanding environments: robots, transport, food processing, alternative energy, and EV charging. Its control, power, and data lines are built for continuous plant performance.",
  },
  strengthsTitle: {
    es: "Por qué cotizar LAPP con HTL",
    en: "Why quote LAPP with HTL",
  },
  strengths: [
    {
      title: {
        es: "Catálogo filtrado por marca",
        en: "Brand-filtered catalog",
      },
      body: {
        es: "Consultas TME acotadas a LAPP: menos ruido y más precisión al buscar MPN o familia de cable.",
        en: "TME lookups scoped to LAPP: less noise and more precision when searching by MPN or cable family.",
      },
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
    es: "Categorías LAPP en TME",
    en: "LAPP categories on TME",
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
    es: "Una selección en vivo del catálogo TME de LAPP, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the LAPP TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo LAPP en TME",
    en: "LAPP catalog on TME",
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
    es: "Buscar dentro de LAPP: MPN, símbolo, descripción…",
    en: "Search within LAPP: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de LAPP",
    en: "View LAPP products",
  },
} as const satisfies TmeManufacturerPageContent<"lapp">;
