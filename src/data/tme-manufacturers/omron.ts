import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · Omron */
export const omronManufacturerPage = {
  slug: "omron",
  tmeSearchName: "OMRON",
  brandAliases: ["omron"],
  displayName: "Omron",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/omron.webp",
  heroAccent: "#0055a5",
  website: "https://www.omron.com",
  seo: {
    title: {
      es: "Omron — Catálogo TME con HTL",
      en: "Omron — TME catalog with HTL",
    },
    description: {
      es: "Omron desarrolla sensórica, relés, control y componentes de seguridad para líneas de producción y equipo OEM. Desde HTL exploras su oferta en TME, con stock en vivo, cotización e importación a México.",
      en: "Omron develops sensing, relays, control, and safety components for production lines and OEM equipment. Through HTL you explore its TME range, with live stock, quoting, and import into Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "Omron",
    en: "Omron",
  },
  subhead: {
    es: "Automatización · Sensores, relés, control y seguridad",
    en: "Automation · Sensors, relays, control and safety",
  },
  intro: {
    es: "Omron desarrolla sensórica, relés, control y componentes de seguridad para líneas de producción y equipo OEM. Desde HTL exploras su oferta en TME, con stock en vivo, cotización e importación a México.",
    en: "Omron develops sensing, relays, control, and safety components for production lines and OEM equipment. Through HTL you explore its TME range, with live stock, quoting, and import into Mexico.",
  },
  highlights: [
    { es: "Sensado y control de máquina", en: "Machine sensing and control" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "El grupo japonés es un nombre habitual en detección, temporización y control de máquinas. Esta landing mantiene el filtro OMRON para especificar el componente correcto sin mezclar otras marcas del catálogo.",
    en: "The Japanese group is a familiar name in detection, timing, and machine control. This landing keeps the OMRON filter so you specify the right component without mixing other catalog brands.",
  },
  strengthsTitle: {
    es: "Por qué cotizar Omron con HTL",
    en: "Why quote Omron with HTL",
  },
  strengths: [
    {
      title: { es: "Sensores, relés y control", en: "Sensors, relays and control" },
      body: { es: "Busca familias Omron por MPN y abre el catálogo ya acotado a la marca.", en: "Search Omron families by MPN and open the catalog already scoped to the brand." },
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
    es: "Categorías Omron en TME",
    en: "Omron categories on TME",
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
    es: "Una selección en vivo del catálogo TME de Omron, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the Omron TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo Omron en TME",
    en: "Omron catalog on TME",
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
    es: "Buscar dentro de Omron: MPN, símbolo, descripción…",
    en: "Search within Omron: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de Omron",
    en: "View Omron products",
  },
} as const satisfies TmeManufacturerPageContent<"omron">;
