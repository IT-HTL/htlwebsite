import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · Murrelektronik */
export const murrManufacturerPage = {
  slug: "murr",
  tmeSearchName: "MURRELEKTRONIK",
  brandAliases: ["murrelektronik", "murr elektronik", "murr"],
  displayName: "Murrelektronik",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/murr.webp",
  heroAccent: "#ffcc00",
  website: "https://www.murrelektronik.com",
  seo: {
    title: {
      es: "Murrelektronik — Catálogo TME con HTL",
      en: "Murrelektronik — TME catalog with HTL",
    },
    description: {
      es: "Murrelektronik lleva la automatización al campo: conectores M8 y M12, módulos IO-Link, fuentes y distribución de 24 V junto a la máquina. Con HTL consultas su catálogo TME e importas a México.",
      en: "Murrelektronik takes automation into the field: M8 and M12 connectors, IO-Link modules, power supplies, and 24 V distribution next to the machine. With HTL you browse its TME catalog and import into Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "Murrelektronik",
    en: "Murrelektronik",
  },
  subhead: {
    es: "Automatización descentralizada · Conectividad, IO y fuentes",
    en: "Decentralized automation · Connectivity, I/O and power supplies",
  },
  intro: {
    es: "Murrelektronik lleva la automatización al campo: conectores M8 y M12, módulos IO-Link, fuentes y distribución de 24 V junto a la máquina. Con HTL consultas su catálogo TME e importas a México.",
    en: "Murrelektronik takes automation into the field: M8 and M12 connectors, IO-Link modules, power supplies, and 24 V distribution next to the machine. With HTL you browse its TME catalog and import into Mexico.",
  },
  highlights: [
    { es: "Conexión y alimentación en campo", en: "Field connection and power" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "La empresa alemana reduce el cableado de gabinete al mover conexión y alimentación al punto de uso. En TME el nombre de búsqueda es MURRELEKTRONIK.",
    en: "The German company cuts cabinet wiring by moving connection and power to the point of use. On TME the search name is MURRELEKTRONIK.",
  },
  strengthsTitle: {
    es: "Por qué cotizar Murrelektronik con HTL",
    en: "Why quote Murrelektronik with HTL",
  },
  strengths: [
    {
      title: { es: "IO, conectores y 24 V", en: "I/O, connectors and 24 V" },
      body: { es: "Filtra Murrelektronik por familia o MPN y cotiza con stock TME.", en: "Filter Murrelektronik by family or MPN and quote with TME stock." },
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
    es: "Categorías Murrelektronik en TME",
    en: "Murrelektronik categories on TME",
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
    es: "Una selección en vivo del catálogo TME de Murrelektronik, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the Murrelektronik TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo Murrelektronik en TME",
    en: "Murrelektronik catalog on TME",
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
    es: "Buscar dentro de Murrelektronik: MPN, símbolo, descripción…",
    en: "Search within Murrelektronik: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de Murrelektronik",
    en: "View Murrelektronik products",
  },
} as const satisfies TmeManufacturerPageContent<"murr">;
