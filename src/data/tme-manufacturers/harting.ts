import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · HARTING */
export const hartingManufacturerPage = {
  slug: "harting",
  tmeSearchName: "HARTING",
  brandAliases: ["harting"],
  displayName: "HARTING",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/harting.webp",
  heroAccent: "#ffcc00",
  website: "https://www.harting.com",
  seo: {
    title: {
      es: "HARTING — Catálogo TME con HTL",
      en: "HARTING — TME catalog with HTL",
    },
    description: {
      es: "HARTING es referencia en conectores industriales Han, interfaces Ethernet y soluciones de potencia para maquinaria, ferrocarril y energía. Desde HTL exploras su oferta TME, con cotización e importación a México.",
      en: "HARTING is a reference in Han industrial connectors, Ethernet interfaces, and power solutions for machinery, rail, and energy. Through HTL you explore its TME range, with quoting and import into Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "HARTING",
    en: "HARTING",
  },
  subhead: {
    es: "Conectividad industrial · Han, Ethernet y potencia",
    en: "Industrial connectivity · Han, Ethernet and power",
  },
  intro: {
    es: "HARTING es referencia en conectores industriales Han, interfaces Ethernet y soluciones de potencia para maquinaria, ferrocarril y energía. Desde HTL exploras su oferta TME, con cotización e importación a México.",
    en: "HARTING is a reference in Han industrial connectors, Ethernet interfaces, and power solutions for machinery, rail, and energy. Through HTL you explore its TME range, with quoting and import into Mexico.",
  },
  highlights: [
    { es: "Conectores para la fábrica", en: "Connectors for the factory" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "El grupo alemán cubre desde insertos y bases Han hasta conectividad de datos para la fábrica. Esta landing mantiene el filtro de fabricante HARTING para especificar el conector correcto con stock visible.",
    en: "The German group covers everything from Han inserts and hoods to data connectivity for the factory. This landing keeps the HARTING manufacturer filter so you specify the right connector with visible stock.",
  },
  strengthsTitle: {
    es: "Por qué cotizar HARTING con HTL",
    en: "Why quote HARTING with HTL",
  },
  strengths: [
    {
      title: { es: "Han y conectividad de datos", en: "Han and data connectivity" },
      body: { es: "Filtra series HARTING por tamaño, insertos o MPN y cotiza con HTL.", en: "Filter HARTING series by size, inserts, or MPN and quote with HTL." },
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
    es: "Categorías HARTING en TME",
    en: "HARTING categories on TME",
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
    es: "Una selección en vivo del catálogo TME de HARTING, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the HARTING TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo HARTING en TME",
    en: "HARTING catalog on TME",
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
    es: "Buscar dentro de HARTING: MPN, símbolo, descripción…",
    en: "Search within HARTING: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de HARTING",
    en: "View HARTING products",
  },
} as const satisfies TmeManufacturerPageContent<"harting">;
