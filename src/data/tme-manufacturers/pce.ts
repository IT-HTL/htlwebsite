import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · PCE */
export const pceManufacturerPage = {
  slug: "pce",
  tmeSearchName: "PCE",
  brandAliases: ["pce"],
  displayName: "PCE",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/pce.webp",
  heroAccent: "#e30613",
  website: "https://www.pce-electric.com",
  seo: {
    title: {
      es: "PCE — Catálogo TME con HTL",
      en: "PCE — TME catalog with HTL",
    },
    description: {
      es: "PCE fabrica clavijas, tomas y conectores industriales CEE para instalación eléctrica profesional, obra y maquinaria móvil. Desde HTL consultas su catálogo TME, con cotización e importación a México.",
      en: "PCE manufactures CEE industrial plugs, sockets, and connectors for professional electrical installation, jobsites, and mobile machinery. Through HTL you browse its TME catalog, with quoting and import into Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "PCE",
    en: "PCE",
  },
  subhead: {
    es: "Clavijas y tomas industriales · CEE y distribución móvil",
    en: "Industrial plugs and sockets · CEE and mobile distribution",
  },
  intro: {
    es: "PCE fabrica clavijas, tomas y conectores industriales CEE para instalación eléctrica profesional, obra y maquinaria móvil. Desde HTL consultas su catálogo TME, con cotización e importación a México.",
    en: "PCE manufactures CEE industrial plugs, sockets, and connectors for professional electrical installation, jobsites, and mobile machinery. Through HTL you browse its TME catalog, with quoting and import into Mexico.",
  },
  highlights: [
    { es: "Conexión industrial CEE", en: "CEE industrial connection" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "El grupo austriaco produce desde 1973 enchufes industriales y configuraciones a medida, con grados IP para interior y exterior. Esta landing filtra el fabricante PCE en TME.",
    en: "The Austrian group has produced industrial plugs and custom configurations since 1973, with IP ratings for indoor and outdoor use. This landing filters the PCE manufacturer on TME.",
  },
  strengthsTitle: {
    es: "Por qué cotizar PCE con HTL",
    en: "Why quote PCE with HTL",
  },
  strengths: [
    {
      title: { es: "Clavijas y bases", en: "Plugs and sockets" },
      body: { es: "Busca PCE por corriente, polos o MPN y valida stock TME.", en: "Search PCE by current, poles, or MPN and validate TME stock." },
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
    es: "Categorías PCE en TME",
    en: "PCE categories on TME",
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
    es: "Una selección en vivo del catálogo TME de PCE, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the PCE TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo PCE en TME",
    en: "PCE catalog on TME",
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
    es: "Buscar dentro de PCE: MPN, símbolo, descripción…",
    en: "Search within PCE: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de PCE",
    en: "View PCE products",
  },
} as const satisfies TmeManufacturerPageContent<"pce">;
