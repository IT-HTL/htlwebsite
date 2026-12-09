import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · Lovato Electric */
export const lovatoManufacturerPage = {
  slug: "lovato",
  tmeSearchName: "LOVATO ELECTRIC",
  brandAliases: ["lovato", "lovato electric"],
  displayName: "Lovato Electric",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/lovato.webp",
  heroAccent: "#e30613",
  website: "https://www.lovatoelectric.com",
  seo: {
    title: {
      es: "Lovato Electric — Catálogo TME con HTL",
      en: "Lovato Electric — TME catalog with HTL",
    },
    description: {
      es: "Lovato Electric fabrica componentes de mando, protección y medición para tableros: contactores, guardamotores, botoneras y multímetros. HTL filtra su catálogo TME para cotizar e importar a México.",
      en: "Lovato Electric manufactures command, protection, and metering components for panels: contactors, motor protection, pushbuttons, and multimeters. HTL filters its TME catalog so you can quote and import into Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "Lovato Electric",
    en: "Lovato Electric",
  },
  subhead: {
    es: "Control y protección · Contactores, botoneras y medición",
    en: "Control and protection · Contactors, pushbuttons and metering",
  },
  intro: {
    es: "Lovato Electric fabrica componentes de mando, protección y medición para tableros: contactores, guardamotores, botoneras y multímetros. HTL filtra su catálogo TME para cotizar e importar a México.",
    en: "Lovato Electric manufactures command, protection, and metering components for panels: contactors, motor protection, pushbuttons, and multimeters. HTL filters its TME catalog so you can quote and import into Mexico.",
  },
  highlights: [
    { es: "Mando y protección de tablero", en: "Panel control and protection" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "El fabricante italiano es una opción frecuente en automatización de máquinas y cuadros eléctricos de baja tensión. En TME se consulta como LOVATO ELECTRIC.",
    en: "The Italian manufacturer is a frequent choice in machine automation and low-voltage electrical panels. On TME it is queried as LOVATO ELECTRIC.",
  },
  strengthsTitle: {
    es: "Por qué cotizar Lovato Electric con HTL",
    en: "Why quote Lovato Electric with HTL",
  },
  strengths: [
    {
      title: { es: "Contactores y botoneras", en: "Contactors and pushbuttons" },
      body: { es: "Busca referencias Lovato por familia o MPN y revisa stock antes de armar el cuadro.", en: "Search Lovato parts by family or MPN and check stock before building the panel." },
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
    es: "Categorías Lovato Electric en TME",
    en: "Lovato Electric categories on TME",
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
    es: "Una selección en vivo del catálogo TME de Lovato Electric, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the Lovato Electric TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo Lovato Electric en TME",
    en: "Lovato Electric catalog on TME",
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
    es: "Buscar dentro de Lovato Electric: MPN, símbolo, descripción…",
    en: "Search within Lovato Electric: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de Lovato Electric",
    en: "View Lovato Electric products",
  },
} as const satisfies TmeManufacturerPageContent<"lovato">;
