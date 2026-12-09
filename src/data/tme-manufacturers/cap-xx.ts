import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · CAP-XX */
export const capXxManufacturerPage = {
  slug: "cap-xx",
  tmeSearchName: "CAP-XX",
  brandAliases: ["cap-xx", "capxx", "cap xx"],
  displayName: "CAP-XX",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/cap-xx.webp",
  heroAccent: "#5b2c6f",
  website: "https://www.cap-xx.com",
  seo: {
    title: {
      es: "CAP-XX — Catálogo TME con HTL",
      en: "CAP-XX — TME catalog with HTL",
    },
    description: {
      es: "CAP-XX diseña supercapacitores de alta densidad para pulsos de potencia, respaldo breve y picos de corriente en IoT, cómputo y dispositivos portátiles. HTL abre su catálogo TME con stock, cotización e importación a.",
      en: "CAP-XX designs high-density supercapacitors for power pulses, short backup, and current peaks in IoT, computing, and portable devices. HTL opens its TME catalog with stock, quoting, and import into Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "CAP-XX",
    en: "CAP-XX",
  },
  subhead: {
    es: "Supercapacitores · Pulsos de potencia y respaldo",
    en: "Supercapacitors · Power pulses and backup",
  },
  intro: {
    es: "CAP-XX diseña supercapacitores de alta densidad para pulsos de potencia, respaldo breve y picos de corriente en IoT, cómputo y dispositivos portátiles. HTL abre su catálogo TME con stock, cotización e importación a México.",
    en: "CAP-XX designs high-density supercapacitors for power pulses, short backup, and current peaks in IoT, computing, and portable devices. HTL opens its TME catalog with stock, quoting, and import into Mexico.",
  },
  highlights: [
    { es: "Pulsos de energía en poco volumen", en: "Energy pulses in a small volume" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "La compañía australiana se especializa en celdas prismáticas delgadas que entregan corriente alta en poco volumen, útiles cuando una batería no cubre el pico. En TME puedes filtrar solo CAP-XX y validar el formato antes de cotizar.",
    en: "The Australian company specializes in thin prismatic cells that deliver high current in a small volume, useful when a battery cannot cover the peak. On TME you can filter CAP-XX only and validate the form factor before quoting.",
  },
  strengthsTitle: {
    es: "Por qué cotizar CAP-XX con HTL",
    en: "Why quote CAP-XX with HTL",
  },
  strengths: [
    {
      title: { es: "Supercapacitores de pulso", en: "Pulse supercapacitors" },
      body: { es: "Encuentra celdas CAP-XX por MPN y revisa stock TME para respaldo o picos de corriente.", en: "Find CAP-XX cells by MPN and check TME stock for backup or current peaks." },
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
    es: "Categorías CAP-XX en TME",
    en: "CAP-XX categories on TME",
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
    es: "Una selección en vivo del catálogo TME de CAP-XX, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the CAP-XX TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo CAP-XX en TME",
    en: "CAP-XX catalog on TME",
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
    es: "Buscar dentro de CAP-XX: MPN, símbolo, descripción…",
    en: "Search within CAP-XX: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de CAP-XX",
    en: "View CAP-XX products",
  },
} as const satisfies TmeManufacturerPageContent<"cap-xx">;
