import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · WEIPU */
export const weipuManufacturerPage = {
  slug: "weipu",
  tmeSearchName: "WEIPU",
  brandAliases: ["weipu"],
  displayName: "WEIPU",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/weipu.webp",
  heroAccent: "#004b87",
  website: "https://www.weipuconnector.com",
  seo: {
    title: {
      es: "WEIPU — Catálogo TME con HTL",
      en: "WEIPU — TME catalog with HTL",
    },
    description: {
      es: "WEIPU fabrica conectores circulares e industriales para potencia y señal en maquinaria, energía y equipo de exterior. Desde HTL consultas su catálogo TME, con cotización e importación a México.",
      en: "WEIPU manufactures circular and industrial connectors for power and signal in machinery, energy, and outdoor equipment. Through HTL you browse its TME catalog, with quoting and import into Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "WEIPU",
    en: "WEIPU",
  },
  subhead: {
    es: "Conectores industriales · Circulares, CEE y potencia",
    en: "Industrial connectors · Circular, CEE and power",
  },
  intro: {
    es: "WEIPU fabrica conectores circulares e industriales para potencia y señal en maquinaria, energía y equipo de exterior. Desde HTL consultas su catálogo TME, con cotización e importación a México.",
    en: "WEIPU manufactures circular and industrial connectors for power and signal in machinery, energy, and outdoor equipment. Through HTL you browse its TME catalog, with quoting and import into Mexico.",
  },
  highlights: [
    { es: "Conectores circulares de potencia", en: "Circular power connectors" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "El fabricante chino cubre series circulares de bloqueo y clavijas industriales con distintos grados IP. El filtro TME de esta landing es WEIPU.",
    en: "The Chinese manufacturer covers locking circular series and industrial plugs with different IP ratings. This landing's TME filter is WEIPU.",
  },
  strengthsTitle: {
    es: "Por qué cotizar WEIPU con HTL",
    en: "Why quote WEIPU with HTL",
  },
  strengths: [
    {
      title: { es: "Señal y potencia IP", en: "IP signal and power" },
      body: { es: "Busca WEIPU por serie, pines o MPN y compara stock TME.", en: "Search WEIPU by series, pins, or MPN and compare TME stock." },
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
    es: "Categorías WEIPU en TME",
    en: "WEIPU categories on TME",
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
    es: "Una selección en vivo del catálogo TME de WEIPU, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the WEIPU TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo WEIPU en TME",
    en: "WEIPU catalog on TME",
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
    es: "Buscar dentro de WEIPU: MPN, símbolo, descripción…",
    en: "Search within WEIPU: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de WEIPU",
    en: "View WEIPU products",
  },
} as const satisfies TmeManufacturerPageContent<"weipu">;
