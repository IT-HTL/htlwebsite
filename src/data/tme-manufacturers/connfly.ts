import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · Connfly */
export const connflyManufacturerPage = {
  slug: "connfly",
  tmeSearchName: "CONNFLY",
  brandAliases: ["connfly", "connfly electronic"],
  displayName: "Connfly",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/connfly.webp",
  heroAccent: "#0b6e4f",
  website: "https://en.connfly.com",
  seo: {
    title: {
      es: "Connfly — Catálogo TME con HTL",
      en: "Connfly — TME catalog with HTL",
    },
    description: {
      es: "Connfly fabrica conectores, headers, sockets y cableado para medidores, iluminación, redes, elevadores y electrónica industrial. Con HTL revisas su línea en TME y cotizas la importación a México.",
      en: "Connfly manufactures connectors, headers, sockets, and cabling for meters, lighting, networks, elevators, and industrial electronics. With HTL you review its line on TME and quote import into Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "Connfly",
    en: "Connfly",
  },
  subhead: {
    es: "Conectores y arneses · Señal, datos y electrónica",
    en: "Connectors and harnesses · Signal, data and electronics",
  },
  intro: {
    es: "Connfly fabrica conectores, headers, sockets y cableado para medidores, iluminación, redes, elevadores y electrónica industrial. Con HTL revisas su línea en TME y cotizas la importación a México.",
    en: "Connfly manufactures connectors, headers, sockets, and cabling for meters, lighting, networks, elevators, and industrial electronics. With HTL you review its line on TME and quote import into Mexico.",
  },
  highlights: [
    { es: "Interconexión para electrónica de volumen", en: "Interconnect for volume electronics" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "Connfly Electronic, en Ningbo, cubre pin headers, IDC, D-Sub, FPC, wafer y arneses para equipo electrónico de volumen. La landing deja el catálogo TME filtrado a la marca para localizar el MPN sin ruido de otros fabricantes.",
    en: "Connfly Electronic, in Ningbo, covers pin headers, IDC, D-Sub, FPC, wafer, and harnesses for volume electronics. The landing leaves the TME catalog filtered to the brand so you can locate the MPN without other manufacturers in the way.",
  },
  strengthsTitle: {
    es: "Por qué cotizar Connfly con HTL",
    en: "Why quote Connfly with HTL",
  },
  strengths: [
    {
      title: { es: "Headers, sockets y cable", en: "Headers, sockets and cable" },
      body: { es: "Busca dentro de Connfly por paso, serie o MPN y abre la ficha con precio en vivo.", en: "Search inside Connfly by pitch, series, or MPN and open the sheet with live pricing." },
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
    es: "Categorías Connfly en TME",
    en: "Connfly categories on TME",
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
    es: "Una selección en vivo del catálogo TME de Connfly, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the Connfly TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo Connfly en TME",
    en: "Connfly catalog on TME",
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
    es: "Buscar dentro de Connfly: MPN, símbolo, descripción…",
    en: "Search within Connfly: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de Connfly",
    en: "View Connfly products",
  },
} as const satisfies TmeManufacturerPageContent<"connfly">;
