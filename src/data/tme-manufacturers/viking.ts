import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · Viking */
export const vikingManufacturerPage = {
  slug: "viking",
  tmeSearchName: "VIKING",
  brandAliases: ["viking", "viking tech"],
  displayName: "Viking",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/viking.webp",
  heroAccent: "#003366",
  website: "https://www.viking.com.tw",
  seo: {
    title: {
      es: "Viking — Catálogo TME con HTL",
      en: "Viking — TME catalog with HTL",
    },
    description: {
      es: "Viking Tech fabrica resistencias de película delgada y gruesa, sensado de corriente, arreglos e inductores para electrónica industrial, automotriz y de comunicaciones. Con HTL consultas su catálogo TME e importas a.",
      en: "Viking Tech manufactures thin- and thick-film resistors, current sensing, arrays, and inductors for industrial, automotive, and communications electronics. With HTL you browse its TME catalog and import into Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "Viking",
    en: "Viking",
  },
  subhead: {
    es: "Pasivos de precisión · Resistencias thin film, chip y sensado",
    en: "Precision passives · Thin-film, chip and current-sense resistors",
  },
  intro: {
    es: "Viking Tech fabrica resistencias de película delgada y gruesa, sensado de corriente, arreglos e inductores para electrónica industrial, automotriz y de comunicaciones. Con HTL consultas su catálogo TME e importas a México.",
    en: "Viking Tech manufactures thin- and thick-film resistors, current sensing, arrays, and inductors for industrial, automotive, and communications electronics. With HTL you browse its TME catalog and import into Mexico.",
  },
  highlights: [
    { es: "Resistencias de precisión", en: "Precision resistors" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "El fabricante taiwanés trabaja tolerancias finas y TCR bajo, además de series de potencia y anti-azufre. En TME el nombre de búsqueda es VIKING.",
    en: "The Taiwanese manufacturer works fine tolerances and low TCR, plus power and anti-sulfur series. On TME the search name is VIKING.",
  },
  strengthsTitle: {
    es: "Por qué cotizar Viking con HTL",
    en: "Why quote Viking with HTL",
  },
  strengths: [
    {
      title: { es: "Thin film y sensado", en: "Thin film and current sense" },
      body: { es: "Filtra Viking por valor, tamaño o MPN y revisa disponibilidad.", en: "Filter Viking by value, size, or MPN and check availability." },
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
    es: "Categorías Viking en TME",
    en: "Viking categories on TME",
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
    es: "Una selección en vivo del catálogo TME de Viking, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the Viking TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo Viking en TME",
    en: "Viking catalog on TME",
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
    es: "Buscar dentro de Viking: MPN, símbolo, descripción…",
    en: "Search within Viking: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de Viking",
    en: "View Viking products",
  },
} as const satisfies TmeManufacturerPageContent<"viking">;
