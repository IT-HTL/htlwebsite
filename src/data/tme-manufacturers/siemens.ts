import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · Siemens */
export const siemensManufacturerPage = {
  slug: "siemens",
  tmeSearchName: "SIEMENS",
  brandAliases: ["siemens"],
  displayName: "Siemens",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/siemens.webp",
  heroAccent: "#009999",
  website: "https://www.siemens.com",
  seo: {
    title: {
      es: "Siemens — Catálogo TME con HTL",
      en: "Siemens — TME catalog with HTL",
    },
    description: {
      es: "Siemens aporta control, protección y componentes de automatización para plantas y maquinaria, desde aparamenta hasta interfaces de señal. HTL abre su catálogo TME con stock, cotización e importación a México.",
      en: "Siemens brings control, protection, and automation components for plants and machinery, from switchgear to signal interfaces. HTL opens its TME catalog with stock, quoting, and import into Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "Siemens",
    en: "Siemens",
  },
  subhead: {
    es: "Automatización industrial · Control, protección y accionamientos",
    en: "Industrial automation · Control, protection and drives",
  },
  intro: {
    es: "Siemens aporta control, protección y componentes de automatización para plantas y maquinaria, desde aparamenta hasta interfaces de señal. HTL abre su catálogo TME con stock, cotización e importación a México.",
    en: "Siemens brings control, protection, and automation components for plants and machinery, from switchgear to signal interfaces. HTL opens its TME catalog with stock, quoting, and import into Mexico.",
  },
  highlights: [
    { es: "Componentes para la automatización", en: "Components for automation" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "En componentes, Siemens sostiene tableros, máquinas y redes industriales con familias de mando, protección y conexión. Esta landing filtra el fabricante SIEMENS en TME.",
    en: "In components, Siemens supports panels, machines, and industrial networks with command, protection, and connection families. This landing filters the SIEMENS manufacturer on TME.",
  },
  strengthsTitle: {
    es: "Por qué cotizar Siemens con HTL",
    en: "Why quote Siemens with HTL",
  },
  strengths: [
    {
      title: { es: "Control y aparamenta", en: "Control and switchgear" },
      body: { es: "Busca Siemens por familia o MPN y cotiza con disponibilidad TME.", en: "Search Siemens by family or MPN and quote with TME availability." },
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
    es: "Categorías Siemens en TME",
    en: "Siemens categories on TME",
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
    es: "Una selección en vivo del catálogo TME de Siemens, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the Siemens TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo Siemens en TME",
    en: "Siemens catalog on TME",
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
    es: "Buscar dentro de Siemens: MPN, símbolo, descripción…",
    en: "Search within Siemens: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de Siemens",
    en: "View Siemens products",
  },
} as const satisfies TmeManufacturerPageContent<"siemens">;
