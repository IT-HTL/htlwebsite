import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · Elesa+Ganter */
export const elesaGanterManufacturerPage = {
  slug: "elesa-ganter",
  tmeSearchName: "ELESA+GANTER",
  brandAliases: ["elesa+ganter", "elesa ganter", "elesa", "ganter"],
  displayName: "Elesa+Ganter",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/elesa-ganter.webp",
  heroAccent: "#f26a21",
  website: "https://www.elesa.com",
  seo: {
    title: {
      es: "Elesa+Ganter — Catálogo TME con HTL",
      en: "Elesa+Ganter — TME catalog with HTL",
    },
    description: {
      es: "Elesa+Ganter diseña componentes estándar para maquinaria: manijas, perillas, patas niveladoras, bisagras e indicadores de posición. HTL abre su catálogo TME para cotizar e importar a México.",
      en: "Elesa+Ganter designs standard machine components: handles, knobs, leveling feet, hinges, and position indicators. HTL opens its TME catalog so you can quote and import into Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "Elesa+Ganter",
    en: "Elesa+Ganter",
  },
  subhead: {
    es: "Componentes estándar de máquina · Manijas, perillas y nivelación",
    en: "Standard machine components · Handles, knobs and leveling",
  },
  intro: {
    es: "Elesa+Ganter diseña componentes estándar para maquinaria: manijas, perillas, patas niveladoras, bisagras e indicadores de posición. HTL abre su catálogo TME para cotizar e importar a México.",
    en: "Elesa+Ganter designs standard machine components: handles, knobs, leveling feet, hinges, and position indicators. HTL opens its TME catalog so you can quote and import into Mexico.",
  },
  highlights: [
    { es: "El detalle mecánico de la máquina", en: "The mechanical detail of the machine" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "La unión de Elesa (Italia) y Ganter (Alemania) cubre el detalle mecánico que cierra un equipo: ergonomía, fijación y elementos de operación. En TME la marca aparece como ELESA+GANTER; esta página filtra exactamente ese fabricante.",
    en: "The union of Elesa (Italy) and Ganter (Germany) covers the mechanical detail that finishes a machine: ergonomics, fastening, and operating elements. On TME the brand appears as ELESA+GANTER; this page filters exactly that manufacturer.",
  },
  strengthsTitle: {
    es: "Por qué cotizar Elesa+Ganter con HTL",
    en: "Why quote Elesa+Ganter with HTL",
  },
  strengths: [
    {
      title: { es: "Operación y nivelación", en: "Operation and leveling" },
      body: { es: "Localiza manijas, perillas y elementos Elesa+Ganter por código y revisa disponibilidad.", en: "Locate Elesa+Ganter handles, knobs, and elements by part code and check availability." },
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
    es: "Categorías Elesa+Ganter en TME",
    en: "Elesa+Ganter categories on TME",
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
    es: "Una selección en vivo del catálogo TME de Elesa+Ganter, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the Elesa+Ganter TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo Elesa+Ganter en TME",
    en: "Elesa+Ganter catalog on TME",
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
    es: "Buscar dentro de Elesa+Ganter: MPN, símbolo, descripción…",
    en: "Search within Elesa+Ganter: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de Elesa+Ganter",
    en: "View Elesa+Ganter products",
  },
} as const satisfies TmeManufacturerPageContent<"elesa-ganter">;
