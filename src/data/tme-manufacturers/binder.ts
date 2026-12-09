import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · binder */
export const binderManufacturerPage = {
  slug: "binder",
  tmeSearchName: "BINDER",
  brandAliases: ["binder", "binder connector"],
  displayName: "binder",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/binder.webp",
  heroAccent: "#e30613",
  website: "https://www.binder-connector.com",
  seo: {
    title: {
      es: "binder — Catálogo TME con HTL",
      en: "binder — TME catalog with HTL",
    },
    description: {
      es: "binder fabrica conectores circulares para automatización, medicina, iluminación y equipo móvil: series M8, M12 y formatos de potencia con distintos grados IP. HTL te da acceso a su catálogo TME con cotización e.",
      en: "binder manufactures circular connectors for automation, medical devices, lighting, and mobile equipment: M8, M12, and power formats with different IP ratings. HTL gives you its TME catalog with quoting and import.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "binder",
    en: "binder",
  },
  subhead: {
    es: "Conectores circulares · Señal, datos y potencia",
    en: "Circular connectors · Signal, data and power",
  },
  intro: {
    es: "binder fabrica conectores circulares para automatización, medicina, iluminación y equipo móvil: series M8, M12 y formatos de potencia con distintos grados IP. HTL te da acceso a su catálogo TME con cotización e importación a México.",
    en: "binder manufactures circular connectors for automation, medical devices, lighting, and mobile equipment: M8, M12, and power formats with different IP ratings. HTL gives you its TME catalog with quoting and import into Mexico.",
  },
  highlights: [
    { es: "Conexión circular industrial", en: "Industrial circular connection" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "Franz Binder GmbH es referencia en conectores circulares de señal y potencia, con sistemas de bloqueo y codificación pensados para vibración, lavado y ciclos de conexión frecuentes. En esta landing el catálogo queda limitado a binder para ir directo al MPN.",
    en: "Franz Binder GmbH is a reference in circular signal and power connectors, with locking and coding systems built for vibration, washdown, and frequent mating cycles. On this landing the catalog stays limited to binder so you go straight to the MPN.",
  },
  strengthsTitle: {
    es: "Por qué cotizar binder con HTL",
    en: "Why quote binder with HTL",
  },
  strengths: [
    {
      title: { es: "M8, M12 y potencia", en: "M8, M12 and power" },
      body: { es: "Busca por serie, pines o MPN dentro de binder y compara stock antes de cotizar.", en: "Search by series, pin count, or MPN inside binder and compare stock before quoting." },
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
    es: "Categorías binder en TME",
    en: "binder categories on TME",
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
    es: "Una selección en vivo del catálogo TME de binder, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the binder TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo binder en TME",
    en: "binder catalog on TME",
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
    es: "Buscar dentro de binder: MPN, símbolo, descripción…",
    en: "Search within binder: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de binder",
    en: "View binder products",
  },
} as const satisfies TmeManufacturerPageContent<"binder">;
