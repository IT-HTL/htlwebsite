import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · INGUN */
export const ingunManufacturerPage = {
  slug: "ingun",
  tmeSearchName: "INGUN",
  brandAliases: ["ingun"],
  displayName: "INGUN",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/ingun.webp",
  heroAccent: "#e30613",
  website: "https://www.ingun.com",
  seo: {
    title: {
      es: "INGUN — Catálogo TME con HTL",
      en: "INGUN — TME catalog with HTL",
    },
    description: {
      es: "INGUN fabrica puntas de prueba, receptáculos y componentes para fixtures de test en producción electrónica. Desde HTL consultas su oferta TME, con stock, cotización e importación a México.",
      en: "INGUN manufactures test probes, receptacles, and components for electronic production test fixtures. Through HTL you browse its TME range, with stock, quoting, and import into Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "INGUN",
    en: "INGUN",
  },
  subhead: {
    es: "Pruebas de contacto · Puntas, fixtures y accesorios",
    en: "Contact testing · Probes, fixtures and accessories",
  },
  intro: {
    es: "INGUN fabrica puntas de prueba, receptáculos y componentes para fixtures de test en producción electrónica. Desde HTL consultas su oferta TME, con stock, cotización e importación a México.",
    en: "INGUN manufactures test probes, receptacles, and components for electronic production test fixtures. Through HTL you browse its TME range, with stock, quoting, and import into Mexico.",
  },
  highlights: [
    { es: "Contacto de prueba para producción", en: "Test contact for production" },
    { es: "Stock TME en vivo", en: "Live TME stock" },
    { es: "Importación con HTL", en: "Import with HTL" },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "El especialista alemán cubre el contacto repetible en ICT y test funcional: puntas de resorte, interfaces y accesorios de fixture. Esta landing deja el catálogo acotado a INGUN.",
    en: "The German specialist covers repeatable contact in ICT and functional test: spring probes, interfaces, and fixture accessories. This landing keeps the catalog scoped to INGUN.",
  },
  strengthsTitle: {
    es: "Por qué cotizar INGUN con HTL",
    en: "Why quote INGUN with HTL",
  },
  strengths: [
    {
      title: { es: "Puntas y receptáculos", en: "Probes and receptacles" },
      body: { es: "Busca puntas INGUN por paso, carrera o MPN y revisa disponibilidad TME.", en: "Search INGUN probes by pitch, travel, or MPN and check TME availability." },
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
    es: "Categorías INGUN en TME",
    en: "INGUN categories on TME",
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
    es: "Una selección en vivo del catálogo TME de INGUN, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the INGUN TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo INGUN en TME",
    en: "INGUN catalog on TME",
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
    es: "Buscar dentro de INGUN: MPN, símbolo, descripción…",
    en: "Search within INGUN: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de INGUN",
    en: "View INGUN products",
  },
} as const satisfies TmeManufacturerPageContent<"ingun">;
