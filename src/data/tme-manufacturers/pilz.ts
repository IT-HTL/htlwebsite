import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · Pilz */
export const pilzManufacturerPage = {
  slug: "pilz",
  tmeSearchName: "PILZ",
  brandAliases: ["pilz"],
  displayName: "Pilz",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/pilz.webp",
  heroAccent: "#ffcc00",
  website: "https://www.pilz.com",
  seo: {
    title: {
      es: "Pilz — Catálogo TME con HTL",
      en: "Pilz — TME catalog with HTL",
    },
    description: {
      es: "Pilz desarrolla relés de seguridad, controles configurables y sensórica para que la máquina cumpla su función de seguridad. Con HTL consultas su oferta TME y gestionas la importación a México.",
      en: "Pilz develops safety relays, configurable controllers, and sensing so a machine can meet its safety function. With HTL you browse its TME range and manage import into Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "Pilz",
    en: "Pilz",
  },
  subhead: {
    es: "Seguridad de máquinas · Relés, controles y sensórica segura",
    en: "Machine safety · Relays, controllers and safe sensing",
  },
  intro: {
    es: "Pilz desarrolla relés de seguridad, controles configurables y sensórica para que la máquina cumpla su función de seguridad. Con HTL consultas su oferta TME y gestionas la importación a México.",
    en: "Pilz develops safety relays, configurable controllers, and sensing so a machine can meet its safety function. With HTL you browse its TME range and manage import into Mexico.",
  },
  highlights: [
    { es: "Seguridad funcional de la máquina", en: "Functional safety of the machine" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "La compañía alemana es un nombre clásico en seguridad funcional: desde el relé PNOZ hasta sistemas de control seguro. Esta landing filtra PILZ en el catálogo TME.",
    en: "The German company is a classic name in functional safety: from the PNOZ relay to safe control systems. This landing filters PILZ in the TME catalog.",
  },
  strengthsTitle: {
    es: "Por qué cotizar Pilz con HTL",
    en: "Why quote Pilz with HTL",
  },
  strengths: [
    {
      title: { es: "Relés y control seguro", en: "Safety relays and control" },
      body: { es: "Localiza componentes Pilz por serie o MPN y revisa stock antes de especificar.", en: "Locate Pilz components by series or MPN and check stock before specifying." },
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
    es: "Categorías Pilz en TME",
    en: "Pilz categories on TME",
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
    es: "Una selección en vivo del catálogo TME de Pilz, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the Pilz TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo Pilz en TME",
    en: "Pilz catalog on TME",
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
    es: "Buscar dentro de Pilz: MPN, símbolo, descripción…",
    en: "Search within Pilz: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de Pilz",
    en: "View Pilz products",
  },
} as const satisfies TmeManufacturerPageContent<"pilz">;
