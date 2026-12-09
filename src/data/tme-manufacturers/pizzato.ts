import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · Pizzato Elettrica */
export const pizzatoManufacturerPage = {
  slug: "pizzato",
  tmeSearchName: "PIZZATO ELETTRICA",
  brandAliases: ["pizzato", "pizzato elettrica"],
  displayName: "Pizzato Elettrica",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/pizzato.webp",
  heroAccent: "#e30613",
  website: "https://www.pizzato.com",
  seo: {
    title: {
      es: "Pizzato Elettrica — Catálogo TME con HTL",
      en: "Pizzato Elettrica — TME catalog with HTL",
    },
    description: {
      es: "Pizzato Elettrica fabrica interruptores de posición, finales de carrera, selectores y dispositivos de seguridad para resguardos. HTL concentra su catálogo TME para cotizar e importar a México.",
      en: "Pizzato Elettrica manufactures position switches, limit switches, selectors, and safety devices for guards. HTL concentrates its TME catalog so you can quote and import into Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "Pizzato Elettrica",
    en: "Pizzato Elettrica",
  },
  subhead: {
    es: "Interruptores de posición y seguridad · Control de máquina",
    en: "Position and safety switches · Machine control",
  },
  intro: {
    es: "Pizzato Elettrica fabrica interruptores de posición, finales de carrera, selectores y dispositivos de seguridad para resguardos. HTL concentra su catálogo TME para cotizar e importar a México.",
    en: "Pizzato Elettrica manufactures position switches, limit switches, selectors, and safety devices for guards. HTL concentrates its TME catalog so you can quote and import into Mexico.",
  },
  highlights: [
    { es: "Posición y enclavamiento", en: "Position and interlocking" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "El fabricante italiano es habitual en el final de carrera y en el enclavamiento de puertas de máquina. En TME se busca como PIZZATO ELETTRICA.",
    en: "The Italian manufacturer is common in limit switching and machine-door interlocking. On TME it is searched as PIZZATO ELETTRICA.",
  },
  strengthsTitle: {
    es: "Por qué cotizar Pizzato Elettrica con HTL",
    en: "Why quote Pizzato Elettrica with HTL",
  },
  strengths: [
    {
      title: { es: "Finales de carrera y seguridad", en: "Limit and safety switches" },
      body: { es: "Filtra Pizzato por actuador, serie o MPN y abre fichas con stock.", en: "Filter Pizzato by actuator, series, or MPN and open sheets with stock." },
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
    es: "Categorías Pizzato Elettrica en TME",
    en: "Pizzato Elettrica categories on TME",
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
    es: "Una selección en vivo del catálogo TME de Pizzato Elettrica, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the Pizzato Elettrica TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo Pizzato Elettrica en TME",
    en: "Pizzato Elettrica catalog on TME",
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
    es: "Buscar dentro de Pizzato Elettrica: MPN, símbolo, descripción…",
    en: "Search within Pizzato Elettrica: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de Pizzato Elettrica",
    en: "View Pizzato Elettrica products",
  },
} as const satisfies TmeManufacturerPageContent<"pizzato">;
