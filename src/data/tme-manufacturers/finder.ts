import type { TmeManufacturerPageContent } from "@/data/tme-manufacturers/types";

/** Landing TME · FINDER */
export const finderManufacturerPage = {
  slug: "finder",
  tmeSearchName: "FINDER",
  brandAliases: ["finder", "finder spa", "finder relays"],
  displayName: "FINDER",
  logoSrc: "/Resources_Videos_and_Images/manufacturers_logos/transparent/finder.webp",
  heroAccent: "#003d7a",
  website: "https://www.findernet.com",
  seo: {
    title: {
      es: "FINDER — Catálogo TME con HTL",
      en: "FINDER — TME catalog with HTL",
    },
    description: {
      es: "Conoce FINDER y explora relés, temporizadores y control industrial en el catálogo TME a través de HTL: stock en vivo, cotización e importación a México.",
      en: "Learn about FINDER and browse relays, timers, and industrial control in the TME catalog through HTL: live stock, quoting, and import to Mexico.",
    },
  },
  eyebrow: {
    es: "HTL Electronics · Fabricante TME",
    en: "HTL Electronics · TME manufacturer",
  },
  headline: {
    es: "FINDER",
    en: "FINDER",
  },
  subhead: {
    es: "Relés y temporización · Control industrial y de edificio",
    en: "Relays and timing · Industrial and building control",
  },
  intro: {
    es: "FINDER es fabricante italiano especializado en relés electromagnéticos, de estado sólido, seguridad, temporizadores y termostatos para industria y automatización de edificios. Desde HTL accedes a su oferta disponible en el catálogo TME, con cotización e importación a México.",
    en: "FINDER is an Italian manufacturer specialized in electromagnetic, solid-state and safety relays, timers, and thermostats for industry and building automation. Through HTL you access its TME catalog range, with quoting and import into Mexico.",
  },
  highlights: [
    {
      es: "Relés industriales y en miniatura",
      en: "Industrial & miniature relays",
    },
    {
      es: "Stock TME en vivo",
      en: "Live TME stock",
    },
    {
      es: "Importación con HTL",
      en: "Import with HTL",
    },
  ],
  aboutTitle: {
    es: "Sobre el fabricante",
    en: "About the manufacturer",
  },
  aboutBody: {
    es: "Desde 1954, FINDER desarrolla miles de referencias de relés y dispositivos de control con plantas en Italia, Francia y España. Sus productos se usan en paneles, automatización y aplicaciones de instalación donde la calidad y la repetibilidad importan.",
    en: "Since 1954, FINDER has developed thousands of relay and control-device references with plants in Italy, France, and Spain. Its products are used in panels, automation, and installation applications where quality and repeatability matter.",
  },
  strengthsTitle: {
    es: "Por qué cotizar FINDER con HTL",
    en: "Why quote FINDER with HTL",
  },
  strengths: [
    {
      title: {
        es: "Catálogo filtrado por marca",
        en: "Brand-filtered catalog",
      },
      body: {
        es: "Consultas TME acotadas a FINDER: menos ruido y más precisión al buscar MPN o serie de relé.",
        en: "TME lookups scoped to FINDER: less noise and more precision when searching by MPN or relay series.",
      },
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
    es: "Categorías FINDER en TME",
    en: "FINDER categories on TME",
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
    es: "Una selección en vivo del catálogo TME de FINDER, priorizando disponibilidad para cotizar con HTL.",
    en: "A live selection from the FINDER TME catalog, prioritizing availability to quote with HTL.",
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
    es: "Catálogo FINDER en TME",
    en: "FINDER catalog on TME",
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
    es: "Buscar dentro de FINDER: MPN, símbolo, descripción…",
    en: "Search within FINDER: MPN, symbol, description…",
  },
  backCatalog: {
    es: "← Catálogo TME",
    en: "← TME catalog",
  },
  viewProducts: {
    es: "Ver productos de FINDER",
    en: "View FINDER products",
  },
} as const satisfies TmeManufacturerPageContent<"finder">;
