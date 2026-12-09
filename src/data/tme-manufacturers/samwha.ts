import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · Samwha */
export const samwhaManufacturerPage = {
  slug: "samwha",
  tmeSearchName: "SAMWHA",
  brandAliases: ["samwha"],
  displayName: "Samwha",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/samwha.webp",
  heroAccent: "#e30613",
  website: "https://www.samwha.com",
  seo: {
    title: {
      es: "Samwha — Catálogo TME con HTL",
      en: "Samwha — TME catalog with HTL",
    },
    description: {
      es: "Samwha fabrica capacitores electrolíticos, de película y cerámicos para fuentes, inversor y electrónica industrial. Con HTL consultas su línea en TME y cotizas la importación a México.",
      en: "Samwha manufactures electrolytic, film, and ceramic capacitors for power supplies, inverters, and industrial electronics. With HTL you browse its TME line and quote import into Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "Samwha",
    en: "Samwha",
  },
  subhead: {
    es: "Capacitores · Electrolíticos, película y cerámicos",
    en: "Capacitors · Electrolytic, film and ceramic",
  },
  intro: {
    es: "Samwha fabrica capacitores electrolíticos, de película y cerámicos para fuentes, inversor y electrónica industrial. Con HTL consultas su línea en TME y cotizas la importación a México.",
    en: "Samwha manufactures electrolytic, film, and ceramic capacitors for power supplies, inverters, and industrial electronics. With HTL you browse its TME line and quote import into Mexico.",
  },
  highlights: [
    { es: "Capacitores de filtrado y potencia", en: "Filtering and power capacitors" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "El grupo coreano es un proveedor de volumen en filtrado y enlace DC, con series de snap-in y terminal de tornillo para potencia. El filtro de esta landing es SAMWHA.",
    en: "The Korean group is a volume supplier in filtering and DC link, with snap-in and screw-terminal series for power. This landing's filter is SAMWHA.",
  },
  strengthsTitle: {
    es: "Por qué cotizar Samwha con HTL",
    en: "Why quote Samwha with HTL",
  },
  strengths: [
    {
      title: { es: "Electrolíticos y película", en: "Electrolytic and film" },
      body: { es: "Busca Samwha por capacitancia, voltaje o MPN con stock visible.", en: "Search Samwha by capacitance, voltage, or MPN with visible stock." },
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
    es: "Categorías Samwha en TME",
    en: "Samwha categories on TME",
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
    es: "Una selección en vivo del catálogo TME de Samwha, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the Samwha TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo Samwha en TME",
    en: "Samwha catalog on TME",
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
    es: "Buscar dentro de Samwha: MPN, símbolo, descripción…",
    en: "Search within Samwha: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de Samwha",
    en: "View Samwha products",
  },
} as const satisfies TmeManufacturerPageContent<"samwha">;
