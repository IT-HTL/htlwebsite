import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · Fischer Elektronik */
export const fischerManufacturerPage = {
  slug: "fischer",
  tmeSearchName: "FISCHER ELEKTRONIK",
  brandAliases: ["fischer elektronik", "fischer electronic", "fischer"],
  displayName: "Fischer Elektronik",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/fischer.webp",
  heroAccent: "#003366",
  website: "https://www.fischerelektronik.de",
  seo: {
    title: {
      es: "Fischer Elektronik — Catálogo TME con HTL",
      en: "Fischer Elektronik — TME catalog with HTL",
    },
    description: {
      es: "Fischer Elektronik fabrica disipadores, cajas, conectores y herraje para electrónica de potencia e instrumentación. No es Fischer Connectors: esta landing filtra FISCHER ELEKTRONIK en TME, con cotización HTL e.",
      en: "Fischer Elektronik manufactures heatsinks, enclosures, connectors, and hardware for power electronics and instrumentation. This is not Fischer Connectors: this landing filters FISCHER ELEKTRONIK on TME, with HTL.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "Fischer Elektronik",
    en: "Fischer Elektronik",
  },
  subhead: {
    es: "Disipación y mecánica electrónica · Heatsinks, cajas y conectores",
    en: "Thermal and electronic mechanics · Heatsinks, cases and connectors",
  },
  intro: {
    es: "Fischer Elektronik fabrica disipadores, cajas, conectores y herraje para electrónica de potencia e instrumentación. No es Fischer Connectors: esta landing filtra FISCHER ELEKTRONIK en TME, con cotización HTL e importación a México.",
    en: "Fischer Elektronik manufactures heatsinks, enclosures, connectors, and hardware for power electronics and instrumentation. This is not Fischer Connectors: this landing filters FISCHER ELEKTRONIK on TME, with HTL quoting and import into Mexico.",
  },
  highlights: [
    { es: "Disipación y mecánica de precisión", en: "Thermal management and precision mechanics" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "La empresa alemana es conocida por perfiles de disipación, frentes de 19 pulgadas y conectores de precisión para tarjetas y equipo de laboratorio. El catálogo de esta página queda acotado a ese fabricante para evitar confusiones de marca.",
    en: "The German company is known for heatsink profiles, 19-inch fronts, and precision connectors for boards and lab equipment. This page's catalog stays scoped to that manufacturer to avoid brand mix-ups.",
  },
  strengthsTitle: {
    es: "Por qué cotizar Fischer Elektronik con HTL",
    en: "Why quote Fischer Elektronik with HTL",
  },
  strengths: [
    {
      title: { es: "Heatsinks y envolventes", en: "Heatsinks and enclosures" },
      body: { es: "Busca perfiles, cajas y conectores Fischer Elektronik por MPN dentro de TME.", en: "Search Fischer Elektronik profiles, cases, and connectors by MPN on TME." },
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
    es: "Categorías Fischer Elektronik en TME",
    en: "Fischer Elektronik categories on TME",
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
    es: "Una selección en vivo del catálogo TME de Fischer Elektronik, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the Fischer Elektronik TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo Fischer Elektronik en TME",
    en: "Fischer Elektronik catalog on TME",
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
    es: "Buscar dentro de Fischer Elektronik: MPN, símbolo, descripción…",
    en: "Search within Fischer Elektronik: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de Fischer Elektronik",
    en: "View Fischer Elektronik products",
  },
} as const satisfies TmeManufacturerPageContent<"fischer">;
