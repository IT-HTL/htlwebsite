import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · Baumer */
export const baumerManufacturerPage = {
  slug: "baumer",
  tmeSearchName: "BAUMER",
  brandAliases: ["baumer"],
  displayName: "Baumer",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/baumer.webp",
  heroAccent: "#e30613",
  website: "https://www.baumer.com",
  seo: {
    title: {
      es: "Baumer — Catálogo TME con HTL",
      en: "Baumer — TME catalog with HTL",
    },
    description: {
      es: "Baumer desarrolla sensores para automatizar detección, medición y control en maquinaria: proximidad, fotoeléctricos, encoders, presión y proceso. Con HTL exploras esa oferta en TME y cotizas la importación a México.",
      en: "Baumer develops sensors that automate detection, measurement, and control on machinery: proximity, photoelectric, encoders, pressure, and process. With HTL you explore that range on TME and quote import into Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "Baumer",
    en: "Baumer",
  },
  subhead: {
    es: "Sensores industriales · Presencia, distancia, proceso y visión",
    en: "Industrial sensors · Presence, distance, process and vision",
  },
  intro: {
    es: "Baumer desarrolla sensores para automatizar detección, medición y control en maquinaria: proximidad, fotoeléctricos, encoders, presión y proceso. Con HTL exploras esa oferta en TME y cotizas la importación a México.",
    en: "Baumer develops sensors that automate detection, measurement, and control on machinery: proximity, photoelectric, encoders, pressure, and process. With HTL you explore that range on TME and quote import into Mexico.",
  },
  highlights: [
    { es: "Detección y medición en máquina", en: "Detection and measurement on the machine" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "El fabricante suizo combina sensórica de precisión con interfaces industriales para empaque, manutención, alimentos y manufactura discreta. En el catálogo TME la búsqueda queda acotada a Baumer para comparar familias y disponibilidad sin mezclar otras marcas.",
    en: "The Swiss manufacturer combines precision sensing with industrial interfaces for packaging, material handling, food, and discrete manufacturing. On the TME catalog, search stays scoped to Baumer so families and availability stay comparable.",
  },
  strengthsTitle: {
    es: "Por qué cotizar Baumer con HTL",
    en: "Why quote Baumer with HTL",
  },
  strengths: [
    {
      title: { es: "Sensórica para la línea", en: "Sensing for the line" },
      body: { es: "Filtra proximidad, fotoeléctricos y sensores de proceso Baumer y abre la ficha con stock TME.", en: "Filter Baumer proximity, photoelectric, and process sensors and open the sheet with TME stock." },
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
    es: "Categorías Baumer en TME",
    en: "Baumer categories on TME",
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
    es: "Una selección en vivo del catálogo TME de Baumer, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the Baumer TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo Baumer en TME",
    en: "Baumer catalog on TME",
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
    es: "Buscar dentro de Baumer: MPN, símbolo, descripción…",
    en: "Search within Baumer: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de Baumer",
    en: "View Baumer products",
  },
} as const satisfies TmeManufacturerPageContent<"baumer">;
