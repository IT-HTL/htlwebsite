import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · Schmersal */
export const schmersalManufacturerPage = {
  slug: "schmersal",
  tmeSearchName: "SCHMERSAL",
  brandAliases: ["schmersal"],
  displayName: "Schmersal",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/schmersal.webp",
  heroAccent: "#f5d000",
  website: "https://www.schmersal.com",
  seo: {
    title: {
      es: "Schmersal — Catálogo TME con HTL",
      en: "Schmersal — TME catalog with HTL",
    },
    description: {
      es: "Schmersal diseña interruptores de seguridad, enclavamientos de resguardo y sensores para la protección de personas en maquinaria. HTL abre su catálogo TME con cotización e importación a México.",
      en: "Schmersal designs safety switches, guard interlocks, and sensors for protecting people around machinery. HTL opens its TME catalog with quoting and import into Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "Schmersal",
    en: "Schmersal",
  },
  subhead: {
    es: "Seguridad de máquinas · Interruptores, enclavamientos y sensores",
    en: "Machine safety · Switches, interlocks and sensors",
  },
  intro: {
    es: "Schmersal diseña interruptores de seguridad, enclavamientos de resguardo y sensores para la protección de personas en maquinaria. HTL abre su catálogo TME con cotización e importación a México.",
    en: "Schmersal designs safety switches, guard interlocks, and sensors for protecting people around machinery. HTL opens its TME catalog with quoting and import into Mexico.",
  },
  highlights: [
    { es: "Dispositivos de seguridad en máquina", en: "Safety devices on the machine" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "El grupo alemán cubre el dispositivo de seguridad en puerta, bisagra y zona de riesgo, además de automatización de elevadores y maquinaria. En TME se filtra como SCHMERSAL.",
    en: "The German group covers the safety device on the door, hinge, and hazard zone, plus elevator and machinery automation. On TME it is filtered as SCHMERSAL.",
  },
  strengthsTitle: {
    es: "Por qué cotizar Schmersal con HTL",
    en: "Why quote Schmersal with HTL",
  },
  strengths: [
    {
      title: { es: "Enclavamientos y sensores", en: "Interlocks and sensors" },
      body: { es: "Localiza Schmersal por serie o MPN y revisa stock TME antes de especificar el resguardo.", en: "Locate Schmersal by series or MPN and check TME stock before specifying the guard." },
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
    es: "Categorías Schmersal en TME",
    en: "Schmersal categories on TME",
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
    es: "Una selección en vivo del catálogo TME de Schmersal, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the Schmersal TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo Schmersal en TME",
    en: "Schmersal catalog on TME",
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
    es: "Buscar dentro de Schmersal: MPN, símbolo, descripción…",
    en: "Search within Schmersal: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de Schmersal",
    en: "View Schmersal products",
  },
} as const satisfies TmeManufacturerPageContent<"schmersal">;
