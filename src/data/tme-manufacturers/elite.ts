import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · Elite */
export const eliteManufacturerPage = {
  slug: "elite",
  tmeSearchName: "ELITE",
  brandAliases: ["elite"],
  displayName: "Elite",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/elite.webp",
  heroAccent: "#1d4e89",
  website: "https://www.chinsan.com",
  seo: {
    title: {
      es: "Elite — Catálogo TME con HTL",
      en: "Elite — TME catalog with HTL",
    },
    description: {
      es: "Elite es la marca de capacitores electrolíticos de Chinsan Electronic, con décadas en filtrado y almacenamiento de energía para fuentes y electrónica de consumo e industrial. Desde HTL consultas su línea en TME y.",
      en: "Elite is Chinsan Electronic's electrolytic capacitor brand, with decades in filtering and energy storage for power supplies and consumer and industrial electronics. Through HTL you browse its TME line and quote.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "Elite",
    en: "Elite",
  },
  subhead: {
    es: "Capacitores electrolíticos · Marca de Chinsan",
    en: "Electrolytic capacitors · A Chinsan brand",
  },
  intro: {
    es: "Elite es la marca de capacitores electrolíticos de Chinsan Electronic, con décadas en filtrado y almacenamiento de energía para fuentes y electrónica de consumo e industrial. Desde HTL consultas su línea en TME y cotizas la importación a México.",
    en: "Elite is Chinsan Electronic's electrolytic capacitor brand, with decades in filtering and energy storage for power supplies and consumer and industrial electronics. Through HTL you browse its TME line and quote import into Mexico.",
  },
  highlights: [
    { es: "Electrolíticos para fuentes y filtrado", en: "Electrolytics for supplies and filtering" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "Chinsan desarrolló Elite como marca de electrolíticos para fabricantes que exigen capacitancia estable y formatos THT de volumen. En el catálogo TME el fabricante se lista como ELITE; esta landing mantiene ese filtro.",
    en: "Chinsan developed Elite as an electrolytic brand for manufacturers that need stable capacitance and volume THT formats. On the TME catalog the manufacturer is listed as ELITE; this landing keeps that filter.",
  },
  strengthsTitle: {
    es: "Por qué cotizar Elite con HTL",
    en: "Why quote Elite with HTL",
  },
  strengths: [
    {
      title: { es: "Capacitores electrolíticos", en: "Electrolytic capacitors" },
      body: { es: "Filtra Elite por capacitancia, voltaje o MPN y abre fichas con stock TME.", en: "Filter Elite by capacitance, voltage, or MPN and open sheets with TME stock." },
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
    es: "Categorías Elite en TME",
    en: "Elite categories on TME",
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
    es: "Una selección en vivo del catálogo TME de Elite, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the Elite TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo Elite en TME",
    en: "Elite catalog on TME",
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
    es: "Buscar dentro de Elite: MPN, símbolo, descripción…",
    en: "Search within Elite: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de Elite",
    en: "View Elite products",
  },
} as const satisfies TmeManufacturerPageContent<"elite">;
