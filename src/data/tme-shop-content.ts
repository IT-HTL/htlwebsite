export const tmeShopPaths = {
  catalog: "/electronic-components/catalogo-tme",
  landing: "/electronic-components/tme",
  manufacturers: "/electronic-components/tme/manufacturers",
  product: "/electronic-components/tme/producto",
  mainShop: "/electronic-components/tienda",
  service: "/electronic-components",
} as const;

export const tmeShopCopy = {
  eyebrow: {
    es: "HTL Electronics · Catálogo TME",
    en: "HTL Electronics · TME catalog",
  },
  title: {
    es: "Explora el catálogo TME",
    en: "Browse the live TME catalog",
  },
  lead: {
    es: "Busca entre miles de componentes electrónicos de TME. Precios y stock en vivo, con cotización e importación a México incluidas por HTL.",
    en: "Search thousands of TME electronic components. Live prices and stock, with HTL import and delivery to Mexico included in your quote.",
  },
  searchPlaceholder: {
    es: "Buscar en TME: MPN, símbolo, marca, descripción, número de parte...",
    en: "Search TME: MPN, symbol, brand, description, part number...",
  },
  filtersPanel: { es: "Búsqueda TME", en: "TME search" },
  openFilters: { es: "Abrir búsqueda", en: "Open search" },
  minimizeFilters: { es: "Minimizar", en: "Minimize" },
  withStockOnly: { es: "Solo con stock", en: "In stock only" },
  manufacturerDetected: {
    es: "Fabricante detectado",
    en: "Manufacturer detected",
  },
  filterCategory: { es: "Categorías TME", en: "TME categories" },
  categoryAll: { es: "Todas", en: "All" },
  categoriesIdle: {
    es: "Busca un fabricante para filtrar por sus categorías.",
    en: "Search a manufacturer to filter by its categories.",
  },
  results: { es: "resultados", en: "results" },
  noResults: {
    es: "Sin coincidencias en TME. Prueba otro término o revisa el símbolo.",
    en: "No TME matches. Try another term or check the symbol.",
  },
  idle: {
    es: "Escribe en el buscador para buscar en el catálogo TME.",
    en: "Write in the search to search the TME catalog.",
  },
  loading: {
    es: "Consultando catálogo TME…",
    en: "Querying TME catalog…",
  },
  notConfigured: {
    es: "El catálogo TME aún no está configurado en el servidor. Añade los datos de la API de TME en el archivo .env.local y reinicia el servidor.",
    en: "The TME catalog is not configured on the server yet. Add the API data to the .env.local file and restart the dev server.",
  },
  apiError: {
    es: "No pudimos consultar TME en este momento. Intenta de nuevo en unos segundos.",
    en: "We could not reach TME right now. Please try again in a few seconds.",
  },
  backEc: { es: "← Componentes electrónicos", en: "← Electronic components" },
  backMainShop: {
    es: "← Tienda HTL",
    en: "← HTL shop",
  },
  catalogHeading: { es: "Resultados TME", en: "TME results" },
  page: { es: "Página", en: "Page" },
  prev: { es: "Anterior", en: "Previous" },
  next: { es: "Siguiente", en: "Next" },
  tmeBadge: { es: "Catálogo TME", en: "TME catalog" },
  productStatusLabel: {
    es: "Condiciones TME",
    en: "TME conditions",
  },
  stockOriginLabel: {
    es: "Origen del stock",
    en: "Stock origin",
  },
  priceLabel: {
    es: "Precio de referencia",
    en: "Reference price",
  },
  pricePerUnit: {
    es: "precio unitario de referencia (catálogo)",
    en: "reference catalog unit price",
  },
  priceForQty: {
    es: (n: number) =>
      n <= 1
        ? "para 1 unidad"
        : `para ${n.toLocaleString("es-MX")} unidades`,
    en: (n: number) =>
      n <= 1
        ? "for 1 unit"
        : `for ${n.toLocaleString("en-US")} units`,
  },
  priceTiersLabel: {
    es: "Tramos de precio de referencia",
    en: "Reference price breaks",
  },
  priceTierQty: {
    es: "Cantidad",
    en: "Quantity",
  },
  priceTierUnit: {
    es: "Precio / ud",
    en: "Price / pc",
  },
  priceUnavailable: {
    es: "Precio bajo cotización",
    en: "Price on request",
  },
  importedLeadTime: {
    es: "Tiempo estimado para entrega importada: 10-12 días hábiles",
    en: "Estimated imported delivery time: 10-12 business days",
  },
  importedLeadTitle: {
    es: "Entrega importada",
    en: "Imported delivery",
  },
  importedLeadDetail: {
    es: "10-12 días hábiles",
    en: "10-12 business days",
  },
  importedLeadTimeQuote: {
    es: "Solicitar cotización para definir fecha de entrega aproximada",
    en: "Request a quote to set an approximate delivery date",
  },
  importedLeadQuoteTitle: {
    es: "Entrega por cotizar",
    en: "Delivery on quote",
  },
  importedLeadQuoteDetail: {
    es: "Solicitar cotización para definir la fecha aproximada",
    en: "Request a quote to set the approximate date",
  },
  trust: [
    {
      es: "Stock y precios en vivo",
      en: "Live stock & pricing",
    },
    {
      es: "Importación a México incluida",
      en: "Import to Mexico included",
    },
    {
      es: "Cotización por correo",
      en: "Email quote workflow",
    },
  ],
} as const;

export const tmeShopCtas = {
  explore: {
    es: "Explorar catálogo TME",
    en: "Browse TME catalog",
  },
} as const;
