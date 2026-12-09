import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · ABB */
export const abbManufacturerPage = {
  slug: "abb",
  tmeSearchName: "ABB",
  brandAliases: ["abb"],
  displayName: "ABB",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/abb.webp",
  heroAccent: "#ff000f",
  website: "https://www.abb.com",
  seo: {
    title: {
      es: "ABB — Catálogo TME con HTL",
      en: "ABB — TME catalog with HTL",
    },
    description: {
      es: "Conoce ABB y explora su oferta de electrificación y automatización en el catálogo TME a través de HTL: stock en vivo, cotización e importación a México.",
      en: "Learn about ABB and browse its electrification and automation range in the TME catalog through HTL: live stock, quoting, and import to Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "ABB",
    en: "ABB",
  },
  subhead: {
    es: "Electrificación y automatización · Protección, control y potencia",
    en: "Electrification and automation · Protection, control and power",
  },
  intro: {
    es: "ABB es líder global en electrificación y automatización industrial: protección eléctrica, contactores, relés, semiconductores de potencia y soluciones para plantas y maquinaria. Desde HTL accedes a su oferta disponible en el catálogo TME, con cotización e importación a México.",
    en: "ABB is a global leader in electrification and industrial automation: electrical protection, contactors, relays, power semiconductors, and solutions for plants and machinery. Through HTL you access its TME catalog range, with quoting and import into Mexico.",
  },
  highlights: [
    {
      es: "Protección y control eléctrico",
      en: "Electrical protection & control",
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
    es: "Con más de un siglo de ingeniería, ABB combina electrificación, automatización y digitalización para mejorar eficiencia y confiabilidad en industria, energía e infraestructura. En TME encontrarás desde aparamenta de baja tensión hasta semiconductores de alta potencia orientados a aplicaciones exigentes.",
    en: "With more than a century of engineering, ABB combines electrification, automation, and digitalization to improve efficiency and reliability across industry, energy, and infrastructure. On TME you will find everything from low-voltage switchgear to high-power semiconductors for demanding applications.",
  },
  strengthsTitle: {
    es: "Por qué cotizar ABB con HTL",
    en: "Why quote ABB with HTL",
  },
  strengths: [
    {
      title: {
        es: "Catálogo filtrado por marca",
        en: "Brand-filtered catalog",
      },
      body: {
        es: "Consultas TME acotadas a ABB: menos ruido y más precisión al buscar MPN o familia de producto.",
        en: "TME lookups scoped to ABB: less noise and more precision when searching by MPN or product family.",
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
    es: "Categorías ABB en TME",
    en: "ABB categories on TME",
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
    es: "Una selección en vivo del catálogo TME de ABB, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the ABB TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo ABB en TME",
    en: "ABB catalog on TME",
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
    es: "Buscar dentro de ABB: MPN, símbolo, descripción…",
    en: "Search within ABB: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de ABB",
    en: "View ABB products",
  },
} as const satisfies TmeManufacturerPageContent<"abb">;
