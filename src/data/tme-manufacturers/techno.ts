import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · TECHNO */
export const technoManufacturerPage = {
  slug: "techno",
  tmeSearchName: "TECHNO",
  brandAliases: ["techno", "techno srl"],
  displayName: "TECHNO",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/techno.webp",
  heroAccent: "#e30613",
  website: "https://www.techno.it",
  seo: {
    title: {
      es: "TECHNO — Catálogo TME con HTL",
      en: "TECHNO — TME catalog with HTL",
    },
    description: {
      es: "TECHNO, fabricante italiano, diseña conectores y cajas con alta protección IP para iluminación, instalación exterior e industria. Con HTL consultas su catálogo TME y cotizas la importación a México.",
      en: "TECHNO, an Italian manufacturer, designs high-IP connectors and boxes for lighting, outdoor installation, and industry. With HTL you browse its TME catalog and quote import into Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "TECHNO",
    en: "TECHNO",
  },
  subhead: {
    es: "Conexión estanca · Conectores IP y cajas para instalación",
    en: "Sealed connection · IP connectors and installation boxes",
  },
  intro: {
    es: "TECHNO, fabricante italiano, diseña conectores y cajas con alta protección IP para iluminación, instalación exterior e industria. Con HTL consultas su catálogo TME y cotizas la importación a México.",
    en: "TECHNO, an Italian manufacturer, designs high-IP connectors and boxes for lighting, outdoor installation, and industry. With HTL you browse its TME catalog and quote import into Mexico.",
  },
  highlights: [
    { es: "Conectores para intemperie e IP alto", en: "Connectors for outdoor and high IP" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "La empresa se especializa en conexiones mini y micro resistentes al agua, soluciones pre-cableadas y cajas de derivación para ambientes húmedos o con polvo. El filtro TME es TECHNO.",
    en: "The company specializes in water-resistant mini and micro connections, pre-wired solutions, and junction boxes for wet or dusty environments. The TME filter is TECHNO.",
  },
  strengthsTitle: {
    es: "Por qué cotizar TECHNO con HTL",
    en: "Why quote TECHNO with HTL",
  },
  strengths: [
    {
      title: { es: "Conexión sellada", en: "Sealed connection" },
      body: { es: "Filtra TECHNO por serie o MPN y revisa el grado de protección en la ficha.", en: "Filter TECHNO by series or MPN and check the protection rating on the sheet." },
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
    es: "Categorías TECHNO en TME",
    en: "TECHNO categories on TME",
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
    es: "Una selección en vivo del catálogo TME de TECHNO, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the TECHNO TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo TECHNO en TME",
    en: "TECHNO catalog on TME",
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
    es: "Buscar dentro de TECHNO: MPN, símbolo, descripción…",
    en: "Search within TECHNO: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de TECHNO",
    en: "View TECHNO products",
  },
} as const satisfies TmeManufacturerPageContent<"techno">;
