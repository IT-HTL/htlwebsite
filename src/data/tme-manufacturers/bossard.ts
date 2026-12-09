import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · Bossard */
export const bossardManufacturerPage = {
  slug: "bossard",
  tmeSearchName: "BOSSARD",
  brandAliases: ["bossard"],
  displayName: "Bossard",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/bossard.webp",
  heroAccent: "#e30613",
  website: "https://www.bossard.com",
  seo: {
    title: {
      es: "Bossard — Catálogo TME con HTL",
      en: "Bossard — TME catalog with HTL",
    },
    description: {
      es: "Bossard provee tornillería, remaches y elementos de fijación para ensamble industrial, con ingeniería de aplicación detrás de cada familia. Desde HTL consultas su portafolio en TME y gestionas la importación a México.",
      en: "Bossard supplies screws, rivets, and fasteners for industrial assembly, with application engineering behind each family. Through HTL you browse its TME portfolio and manage import into Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "Bossard",
    en: "Bossard",
  },
  subhead: {
    es: "Elementos de fijación · Tornillería y ingeniería de ensamble",
    en: "Fasteners · Screws and assembly engineering",
  },
  intro: {
    es: "Bossard provee tornillería, remaches y elementos de fijación para ensamble industrial, con ingeniería de aplicación detrás de cada familia. Desde HTL consultas su portafolio en TME y gestionas la importación a México.",
    en: "Bossard supplies screws, rivets, and fasteners for industrial assembly, with application engineering behind each family. Through HTL you browse its TME portfolio and manage import into Mexico.",
  },
  highlights: [
    { es: "Fijación para ensamble industrial", en: "Fastening for industrial assembly" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "El grupo suizo acompaña el ensamble con fijaciones estándar y de ingeniería, pensadas para repetibilidad en producción. Esta landing concentra las referencias Bossard disponibles en TME para cotizar por MPN o por familia.",
    en: "The Swiss group supports assembly with standard and engineered fasteners built for production repeatability. This landing concentrates the Bossard part numbers available on TME so you can quote by MPN or family.",
  },
  strengthsTitle: {
    es: "Por qué cotizar Bossard con HTL",
    en: "Why quote Bossard with HTL",
  },
  strengths: [
    {
      title: { es: "Tornillería lista para cotizar", en: "Fasteners ready to quote" },
      body: { es: "Acota la búsqueda a Bossard y revisa disponibilidad antes de armar la lista de materiales.", en: "Scope the search to Bossard and check availability before building the bill of materials." },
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
    es: "Categorías Bossard en TME",
    en: "Bossard categories on TME",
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
    es: "Una selección en vivo del catálogo TME de Bossard, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the Bossard TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo Bossard en TME",
    en: "Bossard catalog on TME",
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
    es: "Buscar dentro de Bossard: MPN, símbolo, descripción…",
    en: "Search within Bossard: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de Bossard",
    en: "View Bossard products",
  },
} as const satisfies TmeManufacturerPageContent<"bossard">;
