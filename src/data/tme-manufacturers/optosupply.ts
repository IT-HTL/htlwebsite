import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · OptoSupply */
export const optosupplyManufacturerPage = {
  slug: "optosupply",
  tmeSearchName: "OPTOSUPPLY",
  brandAliases: ["optosupply", "opto supply"],
  displayName: "OptoSupply",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/optosupply.webp",
  heroAccent: "#6b2d7b",
  website: "https://www.optosupply.com",
  seo: {
    title: {
      es: "OptoSupply — Catálogo TME con HTL",
      en: "OptoSupply — TME catalog with HTL",
    },
    description: {
      es: "OptoSupply fabrica LEDs de indicación y de potencia para iluminación, señalización y backlights. HTL concentra su catálogo TME para cotizar e importar a México.",
      en: "OptoSupply manufactures indicator and power LEDs for lighting, signaling, and backlights. HTL concentrates its TME catalog so you can quote and import into Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "OptoSupply",
    en: "OptoSupply",
  },
  subhead: {
    es: "LEDs de potencia e indicación · Optoelectrónica",
    en: "Power and indicator LEDs · Optoelectronics",
  },
  intro: {
    es: "OptoSupply fabrica LEDs de indicación y de potencia para iluminación, señalización y backlights. HTL concentra su catálogo TME para cotizar e importar a México.",
    en: "OptoSupply manufactures indicator and power LEDs for lighting, signaling, and backlights. HTL concentrates its TME catalog so you can quote and import into Mexico.",
  },
  highlights: [
    { es: "LEDs para indicación e iluminación", en: "LEDs for indication and lighting" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "La marca cubre una gama amplia de encapsulados LED, útil cuando el diseño pide color, ángulo e intensidad concretos. En TME el fabricante es OPTOSUPPLY.",
    en: "The brand covers a wide LED package range, useful when a design needs a specific color, angle, and intensity. On TME the manufacturer is OPTOSUPPLY.",
  },
  strengthsTitle: {
    es: "Por qué cotizar OptoSupply con HTL",
    en: "Why quote OptoSupply with HTL",
  },
  strengths: [
    {
      title: { es: "Encapsulados LED", en: "LED packages" },
      body: { es: "Filtra OptoSupply por color o MPN y revisa stock antes de cerrar el BOM.", en: "Filter OptoSupply by color or MPN and check stock before closing the BOM." },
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
    es: "Categorías OptoSupply en TME",
    en: "OptoSupply categories on TME",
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
    es: "Una selección en vivo del catálogo TME de OptoSupply, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the OptoSupply TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo OptoSupply en TME",
    en: "OptoSupply catalog on TME",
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
    es: "Buscar dentro de OptoSupply: MPN, símbolo, descripción…",
    en: "Search within OptoSupply: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de OptoSupply",
    en: "View OptoSupply products",
  },
} as const satisfies TmeManufacturerPageContent<"optosupply">;
