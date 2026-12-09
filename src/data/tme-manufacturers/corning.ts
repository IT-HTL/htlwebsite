import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · Corning */
export const corningManufacturerPage = {
  slug: "corning",
  tmeSearchName: "CORNING",
  brandAliases: ["corning"],
  displayName: "Corning",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/corning.svg",
  heroAccent: "#111111",
  website: "https://www.corning.com",
  seo: {
    title: {
      es: "Corning — Catálogo TME con HTL",
      en: "Corning — TME catalog with HTL",
    },
    description: {
      es: "Corning es referencia mundial en fibra óptica y conectividad para redes de planta, centros de datos y enlaces de alta capacidad. Desde HTL consultas las referencias Corning disponibles en TME, con cotización e.",
      en: "Corning is a global reference in optical fiber and connectivity for plant networks, data centers, and high-capacity links. Through HTL you browse the Corning part numbers available on TME, with quoting and import.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "Corning",
    en: "Corning",
  },
  subhead: {
    es: "Fibra óptica y conectividad · Comunicaciones ópticas",
    en: "Optical fiber and connectivity · Optical communications",
  },
  intro: {
    es: "Corning es referencia mundial en fibra óptica y conectividad para redes de planta, centros de datos y enlaces de alta capacidad. Desde HTL consultas las referencias Corning disponibles en TME, con cotización e importación a México.",
    en: "Corning is a global reference in optical fiber and connectivity for plant networks, data centers, and high-capacity links. Through HTL you browse the Corning part numbers available on TME, with quoting and import into Mexico.",
  },
  highlights: [
    { es: "Fibra y conectividad óptica", en: "Fiber and optical connectivity" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "Además de vidrio especial, Corning Optical Communications desarrolla fibra, jumpers y componentes de planta exterior e interior que sostienen redes de telecomunicaciones. Esta página concentra ese catálogo en TME para comparar stock y armar la cotización con HTL.",
    en: "Beyond specialty glass, Corning Optical Communications develops fiber, jumpers, and indoor and outside-plant components that carry telecommunications networks. This page concentrates that TME catalog so you can compare stock and build the quote with HTL.",
  },
  strengthsTitle: {
    es: "Por qué cotizar Corning con HTL",
    en: "Why quote Corning with HTL",
  },
  strengths: [
    {
      title: { es: "Componentes de red óptica", en: "Optical network components" },
      body: { es: "Filtra Corning en TME y localiza jumpers, fibra y accesorios por MPN.", en: "Filter Corning on TME and locate jumpers, fiber, and accessories by MPN." },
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
    es: "Categorías Corning en TME",
    en: "Corning categories on TME",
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
    es: "Una selección en vivo del catálogo TME de Corning, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the Corning TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo Corning en TME",
    en: "Corning catalog on TME",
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
    es: "Buscar dentro de Corning: MPN, símbolo, descripción…",
    en: "Search within Corning: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de Corning",
    en: "View Corning products",
  },
} as const satisfies TmeManufacturerPageContent<"corning">;
