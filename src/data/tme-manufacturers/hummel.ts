import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · HUMMEL */
export const hummelManufacturerPage = {
  slug: "hummel",
  tmeSearchName: "HUMMEL",
  brandAliases: ["hummel"],
  displayName: "HUMMEL",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/hummel.webp",
  heroAccent: "#003366",
  website: "https://www.hummel.com",
  seo: {
    title: {
      es: "HUMMEL — Catálogo TME con HTL",
      en: "HUMMEL — TME catalog with HTL",
    },
    description: {
      es: "HUMMEL fabrica prensaestopas, conectores circulares y accesorios de entrada de cable para tableros, motores y maquinaria en ambientes exigentes. Con HTL consultas su línea TME y gestionas la importación a México.",
      en: "HUMMEL manufactures cable glands, circular connectors, and cable-entry accessories for panels, motors, and machinery in demanding environments. With HTL you browse its TME line and manage import into Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "HUMMEL",
    en: "HUMMEL",
  },
  subhead: {
    es: "Prensaestopas y conectividad · Entrada de cable industrial",
    en: "Cable glands and connectivity · Industrial cable entry",
  },
  intro: {
    es: "HUMMEL fabrica prensaestopas, conectores circulares y accesorios de entrada de cable para tableros, motores y maquinaria en ambientes exigentes. Con HTL consultas su línea TME y gestionas la importación a México.",
    en: "HUMMEL manufactures cable glands, circular connectors, and cable-entry accessories for panels, motors, and machinery in demanding environments. With HTL you browse its TME line and manage import into Mexico.",
  },
  highlights: [
    { es: "Entrada de cable sellada", en: "Sealed cable entry" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "El fabricante alemán es habitual en especificaciones de grado de protección: métrica, PG y soluciones EMC para cerrar la envolvente sin perder estanqueidad. Esta página filtra el catálogo a HUMMEL.",
    en: "The German manufacturer is common in ingress-protection specs: metric, PG, and EMC solutions that close an enclosure without losing sealing. This page filters the catalog to HUMMEL.",
  },
  strengthsTitle: {
    es: "Por qué cotizar HUMMEL con HTL",
    en: "Why quote HUMMEL with HTL",
  },
  strengths: [
    {
      title: { es: "Prensaestopas y conectores", en: "Cable glands and connectors" },
      body: { es: "Localiza rosca, material y MPN HUMMEL con stock TME visible.", en: "Locate HUMMEL thread, material, and MPN with visible TME stock." },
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
    es: "Categorías HUMMEL en TME",
    en: "HUMMEL categories on TME",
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
    es: "Una selección en vivo del catálogo TME de HUMMEL, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the HUMMEL TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo HUMMEL en TME",
    en: "HUMMEL catalog on TME",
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
    es: "Buscar dentro de HUMMEL: MPN, símbolo, descripción…",
    en: "Search within HUMMEL: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de HUMMEL",
    en: "View HUMMEL products",
  },
} as const satisfies TmeManufacturerPageContent<"hummel">;
