import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · Schneider Electric */
export const schneiderElectricManufacturerPage = {
  slug: "schneider-electric",
  tmeSearchName: "SCHNEIDER ELECTRIC",
  brandAliases: ["schneider electric", "schneider"],
  displayName: "Schneider Electric",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/schneider-electric.webp",
  heroAccent: "#3dcd58",
  website: "https://www.se.com",
  seo: {
    title: {
      es: "Schneider Electric — Catálogo TME con HTL",
      en: "Schneider Electric — TME catalog with HTL",
    },
    description: {
      es: "Schneider Electric cubre protección, distribución, control y automatización para edificios, industria y maquinaria. Desde HTL consultas su catálogo TME, con stock en vivo, cotización e importación a México.",
      en: "Schneider Electric covers protection, distribution, control, and automation for buildings, industry, and machinery. Through HTL you browse its TME catalog, with live stock, quoting, and import into Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "Schneider Electric",
    en: "Schneider Electric",
  },
  subhead: {
    es: "Energía y automatización · Protección, control y potencia",
    en: "Energy and automation · Protection, control and power",
  },
  intro: {
    es: "Schneider Electric cubre protección, distribución, control y automatización para edificios, industria y maquinaria. Desde HTL consultas su catálogo TME, con stock en vivo, cotización e importación a México.",
    en: "Schneider Electric covers protection, distribution, control, and automation for buildings, industry, and machinery. Through HTL you browse its TME catalog, with live stock, quoting, and import into Mexico.",
  },
  highlights: [
    { es: "Energía y control en baja tensión", en: "Low-voltage energy and control" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "El grupo francés es uno de los nombres centrales en baja tensión: interruptores, contactores, variadores y control. Esta landing usa el fabricante TME SCHNEIDER ELECTRIC para mantener la búsqueda dentro de la marca.",
    en: "The French group is a core name in low voltage: breakers, contactors, drives, and control. This landing uses the TME manufacturer SCHNEIDER ELECTRIC so search stays inside the brand.",
  },
  strengthsTitle: {
    es: "Por qué cotizar Schneider Electric con HTL",
    en: "Why quote Schneider Electric with HTL",
  },
  strengths: [
    {
      title: { es: "Protección y automatización", en: "Protection and automation" },
      body: { es: "Filtra Schneider Electric por familia o MPN y cotiza con disponibilidad TME.", en: "Filter Schneider Electric by family or MPN and quote with TME availability." },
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
    es: "Categorías Schneider Electric en TME",
    en: "Schneider Electric categories on TME",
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
    es: "Una selección en vivo del catálogo TME de Schneider Electric, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the Schneider Electric TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo Schneider Electric en TME",
    en: "Schneider Electric catalog on TME",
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
    es: "Buscar dentro de Schneider Electric: MPN, símbolo, descripción…",
    en: "Search within Schneider Electric: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de Schneider Electric",
    en: "View Schneider Electric products",
  },
} as const satisfies TmeManufacturerPageContent<"schneider-electric">;
