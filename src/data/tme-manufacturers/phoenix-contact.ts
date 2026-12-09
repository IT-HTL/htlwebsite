import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · Phoenix Contact */
export const phoenixContactManufacturerPage = {
  slug: "phoenix-contact",
  tmeSearchName: "PHOENIX CONTACT",
  brandAliases: ["phoenix contact", "phoenix"],
  displayName: "Phoenix Contact",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/phoenix-contact.webp",
  heroAccent: "#00a651",
  website: "https://www.phoenixcontact.com",
  seo: {
    title: {
      es: "Phoenix Contact — Catálogo TME con HTL",
      en: "Phoenix Contact — TME catalog with HTL",
    },
    description: {
      es: "Phoenix Contact es referencia en bornes, conectores industriales, fuentes y componentes de automatización para el tablero y la máquina. HTL abre su catálogo TME con stock en vivo e importación a México.",
      en: "Phoenix Contact is a reference in terminal blocks, industrial connectors, power supplies, and automation components for the panel and the machine. HTL opens its TME catalog with live stock and import into Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "Phoenix Contact",
    en: "Phoenix Contact",
  },
  subhead: {
    es: "Conexión y automatización · Bornes, conectores y control",
    en: "Connection and automation · Terminals, connectors and control",
  },
  intro: {
    es: "Phoenix Contact es referencia en bornes, conectores industriales, fuentes y componentes de automatización para el tablero y la máquina. HTL abre su catálogo TME con stock en vivo e importación a México.",
    en: "Phoenix Contact is a reference in terminal blocks, industrial connectors, power supplies, and automation components for the panel and the machine. HTL opens its TME catalog with live stock and import into Mexico.",
  },
  highlights: [
    { es: "Conexión del tablero a la máquina", en: "Connection from panel to machine" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "El fabricante alemán cubre desde la conexión de carril DIN hasta interfaces de señal y comunicación. En TME la búsqueda de esta página usa PHOENIX CONTACT.",
    en: "The German manufacturer covers everything from DIN-rail connection to signal and communication interfaces. TME search on this page uses PHOENIX CONTACT.",
  },
  strengthsTitle: {
    es: "Por qué cotizar Phoenix Contact con HTL",
    en: "Why quote Phoenix Contact with HTL",
  },
  strengths: [
    {
      title: { es: "Bornes y conectores", en: "Terminal blocks and connectors" },
      body: { es: "Filtra Phoenix Contact por familia o MPN y cotiza con disponibilidad TME.", en: "Filter Phoenix Contact by family or MPN and quote with TME availability." },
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
    es: "Categorías Phoenix Contact en TME",
    en: "Phoenix Contact categories on TME",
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
    es: "Una selección en vivo del catálogo TME de Phoenix Contact, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the Phoenix Contact TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo Phoenix Contact en TME",
    en: "Phoenix Contact catalog on TME",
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
    es: "Buscar dentro de Phoenix Contact: MPN, símbolo, descripción…",
    en: "Search within Phoenix Contact: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de Phoenix Contact",
    en: "View Phoenix Contact products",
  },
} as const satisfies TmeManufacturerPageContent<"phoenix-contact">;
