import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · ILME */
export const ilmeManufacturerPage = {
  slug: "ilme",
  tmeSearchName: "ILME",
  brandAliases: ["ilme"],
  displayName: "ILME",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/ilme.webp",
  heroAccent: "#e30613",
  website: "https://www.ilme.com",
  seo: {
    title: {
      es: "ILME — Catálogo TME con HTL",
      en: "ILME — TME catalog with HTL",
    },
    description: {
      es: "ILME diseña conectores industriales multipolares para maquinaria: insertos de potencia y señal, bases y envolventes con bloqueo. HTL concentra su catálogo TME para cotizar e importar a México.",
      en: "ILME designs industrial multipole connectors for machinery: power and signal inserts, housings, and locking enclosures. HTL concentrates its TME catalog so you can quote and import into Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "ILME",
    en: "ILME",
  },
  subhead: {
    es: "Conectores multipolares · Bases, insertos y envolventes",
    en: "Multipole connectors · Hoods, inserts and enclosures",
  },
  intro: {
    es: "ILME diseña conectores industriales multipolares para maquinaria: insertos de potencia y señal, bases y envolventes con bloqueo. HTL concentra su catálogo TME para cotizar e importar a México.",
    en: "ILME designs industrial multipole connectors for machinery: power and signal inserts, housings, and locking enclosures. HTL concentrates its TME catalog so you can quote and import into Mexico.",
  },
  highlights: [
    { es: "Conexión multipolar de máquina", en: "Multipole machine connection" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "La firma italiana es una alternativa habitual a los sistemas de conector rectangular pesado, con módulos mixtos y alto número de polos. En TME el nombre de búsqueda es ILME.",
    en: "The Italian firm is a common alternative in heavy rectangular connector systems, with mixed modules and high pole counts. On TME the search name is ILME.",
  },
  strengthsTitle: {
    es: "Por qué cotizar ILME con HTL",
    en: "Why quote ILME with HTL",
  },
  strengths: [
    {
      title: { es: "Insertos y envolventes", en: "Inserts and enclosures" },
      body: { es: "Filtra ILME por serie o MPN y arma la cotización con el inserto y la base correctos.", en: "Filter ILME by series or MPN and build the quote with the right insert and housing." },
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
    es: "Categorías ILME en TME",
    en: "ILME categories on TME",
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
    es: "Una selección en vivo del catálogo TME de ILME, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the ILME TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo ILME en TME",
    en: "ILME catalog on TME",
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
    es: "Buscar dentro de ILME: MPN, símbolo, descripción…",
    en: "Search within ILME: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de ILME",
    en: "View ILME products",
  },
} as const satisfies TmeManufacturerPageContent<"ilme">;
