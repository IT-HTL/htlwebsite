import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · AMASS */
export const amassManufacturerPage = {
  slug: "amass",
  tmeSearchName: "AMASS",
  brandAliases: ["amass", "amass electronics"],
  displayName: "AMASS",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/amass.webp",
  heroAccent: "#d00000",
  website: "https://www.china-amass.com",
  seo: {
    title: {
      es: "AMASS — Catálogo TME con HTL",
      en: "AMASS — TME catalog with HTL",
    },
    description: {
      es: "Amass, creador original de la serie XT, diseña conectores de corriente continua para baterías, almacenamiento, herramientas, vehículos ligeros y robots. Desde HTL consultas su oferta en el catálogo TME, con stock en.",
      en: "Amass, original creator of the XT series, designs DC connectors for batteries, energy storage, tools, light vehicles, and robots. Through HTL you browse its TME catalog range, with live stock, quoting, and import.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "AMASS",
    en: "AMASS",
  },
  subhead: {
    es: "Conectores DC de alta corriente · Series XT, MT y LC",
    en: "High-current DC connectors · XT, MT and LC series",
  },
  intro: {
    es: "Amass, creador original de la serie XT, diseña conectores de corriente continua para baterías, almacenamiento, herramientas, vehículos ligeros y robots. Desde HTL consultas su oferta en el catálogo TME, con stock en vivo, cotización e importación a México.",
    en: "Amass, original creator of the XT series, designs DC connectors for batteries, energy storage, tools, light vehicles, and robots. Through HTL you browse its TME catalog range, with live stock, quoting, and import into Mexico.",
  },
  highlights: [
    { es: "Potencia DC de alta corriente", en: "High-current DC power" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "Changzhou Amass Electronics se dedica desde 2002 a la conexión de potencia en baja tensión: conectores XT30, XT60, XT90 y familias de mayor corriente para equipos por debajo del grado automotriz. La gama cubre terminales de batería, plugs de alta corriente y soluciones para drones, almacenamiento y maquinaria compacta.",
    en: "Changzhou Amass Electronics has focused since 2002 on low-voltage power connection: XT30, XT60, XT90 connectors and higher-current families for equipment below automotive grade. The range covers battery terminals, high-current plugs, and solutions for drones, storage, and compact machinery.",
  },
  strengthsTitle: {
    es: "Por qué cotizar AMASS con HTL",
    en: "Why quote AMASS with HTL",
  },
  strengths: [
    {
      title: { es: "Conectores de batería y potencia", en: "Battery and power connectors" },
      body: { es: "Localiza series XT y equivalentes Amass por MPN, con la corriente y el formato que pide el equipo.", en: "Find XT series and Amass equivalents by MPN, with the current rating and form factor the equipment needs." },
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
    es: "Categorías AMASS en TME",
    en: "AMASS categories on TME",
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
    es: "Una selección en vivo del catálogo TME de AMASS, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the AMASS TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo AMASS en TME",
    en: "AMASS catalog on TME",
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
    es: "Buscar dentro de AMASS: MPN, símbolo, descripción…",
    en: "Search within AMASS: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de AMASS",
    en: "View AMASS products",
  },
} as const satisfies TmeManufacturerPageContent<"amass">;
