import type { EcShopCategoryId } from "@/data/ec-shop-types";
import type { Locale } from "@/data/navigation";

export const ecShopCategories: Record<
  EcShopCategoryId,
  Record<Locale, string>
> = {
  connectors: { es: "Conectores", en: "Connectors" },
  cabling: { es: "Cableado", en: "Cabling" },
  sensors: { es: "Sensores", en: "Sensors" },
  automation: { es: "Automatización", en: "Automation" },
  safety: { es: "Seguridad", en: "Safety" },
  power: { es: "Fuentes y potencia", en: "Power supplies" },
  network: { es: "Redes industriales", en: "Industrial networks" },
  cobots: { es: "Cobots", en: "Cobots" },
  amr: { es: "AMR", en: "AMR" },
};

export const ecShopLineFilters = {
  all: { es: "Todo el catálogo", en: "Full catalog" },
  components: { es: "Componentes", en: "Components" },
  "e-series": { es: "UR e-Series", en: "UR e-Series" },
  "ur-series": { es: "UR-Series", en: "UR-Series" },
  "g-series": { es: "UR g-Series", en: "UR g-Series" },
  mir: { es: "MiR", en: "MiR" },
} as const;

export const ecShopUrSeriesLabels = {
  "e-series": { es: "e-Series", en: "e-Series" },
  "ur-series": { es: "UR-Series", en: "UR-Series" },
  "g-series": { es: "g-Series", en: "g-Series" },
} as const;

export const ecShopMirSubFilters = {
  all: { es: "Todo MiR", en: "All MiR" },
  amr: { es: "AMR", en: "AMR" },
  mc: { es: "MC", en: "MC" },
  solution: { es: "Soluciones", en: "Solutions" },
} as const;

export const ecShopMirMcCategories = {
  all: { es: "Todos MC", en: "All MC" },
  "er-flex": { es: "ER-FLEX", en: "ER-FLEX" },
  "er-max": { es: "ER-MAX", en: "ER-MAX" },
} as const;

export const ecShopMirMcInfo = {
  "er-flex": {
    es: "Benefíciese de la movilidad de la delgada base MiR250 y de la versátil flexibilidad del brazo de Universal Robots, disponible en los modelos UR7e, UR12e, UR16e, UR15 y UR8 Long para adaptarse a sus necesidades específicas. ER-FLEX está disponible con recubrimiento ESD.",
    en: "Benefit from the mobility of the slim MiR250 base and the versatile flexibility of the Universal Robots arm, available on UR7e, UR12e, UR16e, UR15, and UR8 Long models to match your specific needs. ER-FLEX is available with ESD coating.",
  },
  "er-max": {
    es: "Cobot móvil más potente hasta la fecha. Basado en la plataforma MiR600 (de Mobile Industrial Robots), ER-MAX está disponible con los manipuladores UR20 y UR30 (de Universal Robots). Con un gran alcance, alta capacidad de carga y programación sencilla, ER-MAX está diseñado para una rápida implementación y una integración perfecta en su flujo de trabajo, aumentando la productividad y la flexibilidad en la fabricación y la logística.",
    en: "The most powerful mobile cobot to date. Based on the MiR600 platform (from Mobile Industrial Robots), ER-MAX is available with UR20 and UR30 manipulators (from Universal Robots). With long reach, high payload capacity, and simple programming, ER-MAX is designed for rapid deployment and seamless integration into your workflow, boosting productivity and flexibility in manufacturing and logistics.",
  },
} as const;

export const ecShopCopy = {
  eyebrow: { es: "HTL Electronics · Marketplace", en: "HTL Electronics · Marketplace" },
  title: {
    es: "Componentes, cobots y AMR listos para cotizar",
    en: "Components, cobots, and AMRs ready to quote",
  },
  lead: {
    es: "Arma tu lista con partes industriales, cobots Universal Robots (e-Series, UR-Series y g-Series) o robots móviles MiR. Cotización con importación y entrega en México incluidas.",
    en: "Build your list with industrial parts, Universal Robots cobots (e-Series, UR-Series and g-Series), or MiR mobile robots. Quotes include import and delivery to Mexico.",
  },
  searchPlaceholder: {
    es: "Buscar por modelo, MPN, SKU, marca…",
    en: "Search by model, MPN, SKU, brand…",
  },
  filterLine: { es: "Línea de producto", en: "Product line" },
  applications: { es: "Principales aplicaciones", en: "Key applications" },
  advantages: { es: "Ventajas", en: "Advantages" },
  filtersPanel: { es: "Filtros y búsqueda", en: "Filters & search" },
  openFilters: { es: "Abrir filtros", en: "Open filters" },
  minimizeFilters: { es: "Minimizar", en: "Minimize" },
  activeFilters: { es: "filtros activos", en: "active filters" },
  filterCategory: { es: "Categoría", en: "Category" },
  filterBrand: { es: "Marca", en: "Brand" },
  filterStock: { es: "Disponibilidad", en: "Availability" },
  sortLabel: { es: "Ordenar", en: "Sort" },
  sortRelevance: { es: "Relevancia", en: "Relevance" },
  sortBrand: { es: "Marca A–Z", en: "Brand A–Z" },
  sortLead: { es: "Entrega más rápida", en: "Fastest delivery" },
  all: { es: "Todas", en: "All" },
  results: { es: "resultados", en: "results" },
  noResults: {
    es: "No hay coincidencias. Prueba otro término o limpia los filtros.",
    en: "No matches. Try another term or clear filters.",
  },
  importBadge: {
    es: "Importación incluida",
    en: "Import included",
  },
  mxDelivery: {
    es: "Entrega MX",
    en: "MX delivery",
  },
  quoteList: { es: "Lista de cotización", en: "Quote list" },
  quoteEmpty: {
    es: "Agrega partidas para solicitar cotización consolidada.",
    en: "Add line items to request a consolidated quote.",
  },
  add: { es: "Agregar", en: "Add" },
  added: { es: "En lista", en: "In list" },
  quoteItem: { es: "Cotizar", en: "Quote" },
  qty: { es: "Cant.", en: "Qty" },
  remove: { es: "Quitar", en: "Remove" },
  clearList: { es: "Vaciar lista", en: "Clear list" },
  requestQuote: { es: "Solicitar cotización", en: "Request quote" },
  viewDetails: { es: "Ver ficha", en: "View details" },
  specs: { es: "Especificaciones", en: "Specifications" },
  stockSection: { es: "Disponibilidad", en: "Availability" },
  stockUnits: {
    es: (n: number) =>
      n <= 0
        ? "Sin unidades disponibles en este momento"
        : n === 1
          ? "1 unidad disponible"
          : `${n.toLocaleString("es-MX")} unidades disponibles`,
    en: (n: number) =>
      n <= 0
        ? "No units available right now"
        : n === 1
          ? "1 unit available"
          : `${n.toLocaleString("en-US")} units available`,
  },
  stockUnknownQty: {
    es: "Cantidad exacta sujeta a confirmación en cotización",
    en: "Exact quantity confirmed during quote",
  },
  stockLiveHint: {
    es: "Stock en vivo desde TME",
    en: "Live stock from TME",
  },
  mirSubline: { es: "Tipo MiR", en: "MiR type" },
  mirMcCategory: { es: "Categoría MC", en: "MC category" },
  variantStandard: { es: "Estándar", en: "Standard" },
  variantEsd: { es: "ESD", en: "ESD" },
  expandSection: { es: "Mostrar", en: "Show" },
  collapseSection: { es: "Ocultar", en: "Hide" },
  close: { es: "Cerrar", en: "Close" },
  backEc: { es: "Servicio de componentes", en: "Components service" },
  catalogHeading: {
    es: "Catálogo de productos",
    en: "Product catalog",
  },
  trust: [
    {
      es: "Factura mexicana con pedimento",
      en: "Mexican invoice with pedimento",
    },
    {
      es: "Precio todo incluido a México",
      en: "All-in price to Mexico",
    },
    {
      es: "Marcas industriales autorizadas",
      en: "Authorized industrial brands",
    },
  ] as const,
  stock: {
    in_stock: { es: "En stock", en: "In stock" },
    low_stock: { es: "Stock bajo", en: "Low stock" },
    quote: { es: "Bajo cotización", en: "Quote required" },
    backorder: { es: "Backorder", en: "Backorder" },
  },
  leadDays: {
    es: (n: number) => `${n} días hábiles`,
    en: (n: number) => `${n} business days`,
  },
  mailSubject: {
    es: "Solicitud de cotización — HTL Marketplace",
    en: "Quote request — HTL Marketplace",
  },
  mailIntro: {
    es: "Hola HTL, solicito cotización de las siguientes partidas:",
    en: "Hello HTL, please quote the following line items:",
  },
} as const;
