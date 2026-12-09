import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · Goobay */
export const goobayManufacturerPage = {
  slug: "goobay",
  tmeSearchName: "GOOBAY",
  brandAliases: ["goobay"],
  displayName: "Goobay",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/goobay.webp",
  heroAccent: "#8dc63f",
  website: "https://www.goobay.com",
  seo: {
    title: {
      es: "Goobay — Catálogo TME con HTL",
      en: "Goobay — TME catalog with HTL",
    },
    description: {
      es: "Goobay, marca de Wentronic, ofrece cables, adaptadores, fuentes y accesorios de instalación para audio, video, redes y puesto de trabajo. HTL abre su catálogo TME con stock y cotización hacia México.",
      en: "Goobay, a Wentronic brand, offers cables, adapters, power supplies, and installation accessories for audio, video, networks, and the workstation. HTL opens its TME catalog with stock and quoting into Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "Goobay",
    en: "Goobay",
  },
  subhead: {
    es: "Conectividad y accesorios · Cable, AV y alimentación",
    en: "Connectivity and accessories · Cable, AV and power",
  },
  intro: {
    es: "Goobay, marca de Wentronic, ofrece cables, adaptadores, fuentes y accesorios de instalación para audio, video, redes y puesto de trabajo. HTL abre su catálogo TME con stock y cotización hacia México.",
    en: "Goobay, a Wentronic brand, offers cables, adapters, power supplies, and installation accessories for audio, video, networks, and the workstation. HTL opens its TME catalog with stock and quoting into Mexico.",
  },
  highlights: [
    { es: "Cables y accesorios de instalación", en: "Cables and installation accessories" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "La marca cubre el día a día de la conectividad: HDMI, USB, alimentación, antena y pequeños componentes de instalación. En TME conviene filtrar Goobay para armar kits y refacciones sin recorrer todo el catálogo general.",
    en: "The brand covers everyday connectivity: HDMI, USB, power, antenna, and small installation parts. On TME, filtering Goobay helps you build kits and spares without walking the entire general catalog.",
  },
  strengthsTitle: {
    es: "Por qué cotizar Goobay con HTL",
    en: "Why quote Goobay with HTL",
  },
  strengths: [
    {
      title: { es: "Conectividad lista para uso", en: "Connectivity ready to use" },
      body: { es: "Localiza cables, adaptadores y fuentes Goobay por MPN y revisa stock TME.", en: "Locate Goobay cables, adapters, and supplies by MPN and check TME stock." },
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
    es: "Categorías Goobay en TME",
    en: "Goobay categories on TME",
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
    es: "Una selección en vivo del catálogo TME de Goobay, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the Goobay TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo Goobay en TME",
    en: "Goobay catalog on TME",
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
    es: "Buscar dentro de Goobay: MPN, símbolo, descripción…",
    en: "Search within Goobay: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de Goobay",
    en: "View Goobay products",
  },
} as const satisfies TmeManufacturerPageContent<"goobay">;
