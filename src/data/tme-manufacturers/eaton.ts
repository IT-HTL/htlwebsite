import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · Eaton Electric */
export const eatonManufacturerPage = {
  slug: "eaton",
  tmeSearchName: "EATON ELECTRIC",
  brandAliases: ["eaton", "eaton electric", "eaton electrical"],
  displayName: "Eaton Electric",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/eaton.webp",
  heroAccent: "#005eb8",
  website: "https://www.eaton.com",
  seo: {
    title: {
      es: "Eaton Electric — Catálogo TME con HTL",
      en: "Eaton Electric — TME catalog with HTL",
    },
    description: {
      es: "Eaton Electric cubre protección, distribución y control de energía: interruptores, fusibles, contactores y componentes de potencia para tableros y maquinaria. Con HTL cotizas esa oferta desde el catálogo TME e.",
      en: "Eaton Electric covers energy protection, distribution, and control: breakers, fuses, contactors, and power components for panels and machinery. With HTL you quote that range from the TME catalog and import into Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "Eaton Electric",
    en: "Eaton Electric",
  },
  subhead: {
    es: "Protección y distribución eléctrica · Potencia y control",
    en: "Electrical protection and distribution · Power and control",
  },
  intro: {
    es: "Eaton Electric cubre protección, distribución y control de energía: interruptores, fusibles, contactores y componentes de potencia para tableros y maquinaria. Con HTL cotizas esa oferta desde el catálogo TME e importas a México.",
    en: "Eaton Electric covers energy protection, distribution, and control: breakers, fuses, contactors, and power components for panels and machinery. With HTL you quote that range from the TME catalog and import into Mexico.",
  },
  highlights: [
    { es: "Protección eléctrica para la planta", en: "Electrical protection for the plant" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "Eaton es un grupo global de gestión de energía. En componentes eléctricos, su portafolio sostiene tableros, máquinas y infraestructura que no pueden detenerse. Esta landing usa el nombre de fabricante TME Eaton Electric para no mezclar otras líneas.",
    en: "Eaton is a global power-management group. In electrical components, its portfolio supports panels, machines, and infrastructure that cannot stop. This landing uses the TME manufacturer name Eaton Electric so other lines stay out of the results.",
  },
  strengthsTitle: {
    es: "Por qué cotizar Eaton Electric con HTL",
    en: "Why quote Eaton Electric with HTL",
  },
  strengths: [
    {
      title: { es: "Interrupción y control", en: "Interruption and control" },
      body: { es: "Busca MPN de Eaton Electric y valida stock TME antes de especificar el tablero.", en: "Search Eaton Electric MPNs and validate TME stock before specifying the panel." },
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
    es: "Categorías Eaton Electric en TME",
    en: "Eaton Electric categories on TME",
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
    es: "Una selección en vivo del catálogo TME de Eaton Electric, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the Eaton Electric TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo Eaton Electric en TME",
    en: "Eaton Electric catalog on TME",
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
    es: "Buscar dentro de Eaton Electric: MPN, símbolo, descripción…",
    en: "Search within Eaton Electric: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de Eaton Electric",
    en: "View Eaton Electric products",
  },
} as const satisfies TmeManufacturerPageContent<"eaton">;
