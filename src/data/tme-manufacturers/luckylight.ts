import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · Lucky Light */
export const luckylightManufacturerPage = {
  slug: "luckylight",
  tmeSearchName: "LUCKYLIGHT",
  brandAliases: ["luckylight", "lucky light", "lucky-light"],
  displayName: "Lucky Light",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/luckylight.webp",
  heroAccent: "#f5a000",
  website: "https://www.luckylight.cn",
  seo: {
    title: {
      es: "Lucky Light — Catálogo TME con HTL",
      en: "Lucky Light — TME catalog with HTL",
    },
    description: {
      es: "Lucky Light produce LEDs, displays y componentes optoelectrónicos para indicadores, backlights y señalización en electrónica de volumen. Desde HTL consultas su catálogo TME y cotizas la importación a México.",
      en: "Lucky Light produces LEDs, displays, and optoelectronic components for indicators, backlights, and signaling in volume electronics. Through HTL you browse its TME catalog and quote import into Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "Lucky Light",
    en: "Lucky Light",
  },
  subhead: {
    es: "Optoelectrónica · LEDs, displays e indicadores",
    en: "Optoelectronics · LEDs, displays and indicators",
  },
  intro: {
    es: "Lucky Light produce LEDs, displays y componentes optoelectrónicos para indicadores, backlights y señalización en electrónica de volumen. Desde HTL consultas su catálogo TME y cotizas la importación a México.",
    en: "Lucky Light produces LEDs, displays, and optoelectronic components for indicators, backlights, and signaling in volume electronics. Through HTL you browse its TME catalog and quote import into Mexico.",
  },
  highlights: [
    { es: "Indicación y optoelectrónica", en: "Indication and optoelectronics" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "La marca cubre LEDs de distintos formatos, displays numéricos y optoacoplamiento visual para tableros y producto terminado. El nombre de fabricante en TME es LUCKYLIGHT.",
    en: "The brand covers LEDs in multiple formats, numeric displays, and visual indication for panels and finished goods. The TME manufacturer name is LUCKYLIGHT.",
  },
  strengthsTitle: {
    es: "Por qué cotizar Lucky Light con HTL",
    en: "Why quote Lucky Light with HTL",
  },
  strengths: [
    {
      title: { es: "LEDs y displays", en: "LEDs and displays" },
      body: { es: "Filtra Lucky Light por color, formato o MPN y valida stock TME.", en: "Filter Lucky Light by color, package, or MPN and validate TME stock." },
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
    es: "Categorías Lucky Light en TME",
    en: "Lucky Light categories on TME",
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
    es: "Una selección en vivo del catálogo TME de Lucky Light, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the Lucky Light TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo Lucky Light en TME",
    en: "Lucky Light catalog on TME",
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
    es: "Buscar dentro de Lucky Light: MPN, símbolo, descripción…",
    en: "Search within Lucky Light: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de Lucky Light",
    en: "View Lucky Light products",
  },
} as const satisfies TmeManufacturerPageContent<"luckylight">;
