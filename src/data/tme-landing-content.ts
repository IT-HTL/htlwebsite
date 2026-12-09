import type { Locale } from "@/data/navigation";
import type { BentoCell } from "@/data/training-center-content";

export const tmeLandingPaths = {
  page: "/electronic-components/tme",
  catalog: "/electronic-components/catalogo-tme",
  manufacturers: "/electronic-components/tme/manufacturers",
  /** Ficha de producto TME (MPN / símbolo). */
  product: "/electronic-components/tme/producto",
  service: "/electronic-components",
  /** Logo TME blanco (panel de alianza del hero). */
  heroImage: "/brand/TME_Logo_Email.png",
  /** Logo TME rosa (navbar, banner, loading). */
  brandLogo: "/brand/tme-logo-rosa.png",
  /** Logo HTL (alianza banner; fondo transparente). */
  htlAllianceLogo: "/brand/htl-alliance-logo.png",
  /** Variante suave para tema claro (grafito + acero, sin negro puro). */
  htlAllianceLogoLight: "/brand/htl-alliance-logo-light.png",
} as const;

export const tmeLandingCopy = {
  eyebrow: { es: "Partner TME · México", en: "Partner TME · Mexico" },
  headline: {
    es: "Componentes TME. Operación HTL en México.",
    en: "TME components. HTL operations in Mexico.",
  },
  subhead: {
    es: "Busca un MPN, cotiza y recibe en planta con importación DDP.",
    en: "Search an MPN, quote, and receive at your plant with DDP import.",
  },
  intro: {
    es: "Inventario TME en vivo, cotización guiada e importación con factura mexicana — un solo flujo con HTL.",
    en: "Live TME inventory, guided quoting, and import with a Mexican invoice — one flow with HTL.",
  },
  highlights: [
    {
      es: "Catálogo global",
      en: "Global catalog",
    },
    {
      es: "Cotización local",
      en: "Local quoting",
    },
    {
      es: "Importación DDP",
      en: "DDP import",
    },
  ] as const,
  heroValueEyebrow: {
    es: "Acceso al ecosistema TME",
    en: "Access to the TME ecosystem",
  },
  heroValueTitle: {
    es: "Catálogo global. Atención local.",
    en: "Global catalog. Local support.",
  },
  heroValueBody: {
    es: "Accede al catálogo de TME a través de HTL Electronics y recibe acompañamiento, cotización e importación para tus proyectos.",
    en: "Access the TME catalog through HTL Electronics and get guidance, quoting, and import support for your projects.",
  },
  ctaPrimary: {
    es: "Explorar Catálogo completo TME",
    en: "Browse full TME catalog",
  },
  ctaSecondary: {
    es: "Volver a componentes",
    en: "Back to components",
  },
  valuesTitle: {
    es: "Operación HTL en México. Cero fricción.",
    en: "Global TME. Mexican ops. Zero friction.",
  },
  valuesIntro: {
    es: "Comprar en TME sin un socio local te deja solo ante stock, aduana y logística. Con HTL activas un canal industrial completo: inventario en vivo, validación de importación, precio para decidir y entrega rastreable a tu planta.",
    en: "Buying from TME alone leaves you owning stock risk, customs, and logistics. With HTL you unlock a full industrial channel: live inventory, import validation, decision-ready pricing, and tracked delivery to your plant.",
  },
  valuesEyebrow: {
    es: "Por qué HTL",
    en: "Why HTL",
  },
  valuesProofLabel: {
    es: "Lo que cambia al cotizar con nosotros",
    en: "What changes when you quote with us",
  },
  processTitle: {
    es: "Cadena de suministro TME México DDP",
    en: "TME Mexico DDP supply chain",
  },
  processIntro: {
    es: "Del request de cotización a la factura mexicana: un flujo DDP claro, trazable y operado por HTL como partner de TME en México.",
    en: "From quote request to Mexican invoice: a clear, tracked DDP flow operated by HTL as TME’s partner in Mexico.",
  },
  processEyebrow: {
    es: "Solución DDP HTL × TME",
    en: "HTL × TME DDP solution",
  },
  processPromise: {
    es: "Siete etapas. Una sola cadena de responsabilidad.",
    en: "Seven stages. One accountable chain.",
  },
  processCtaHint: {
    es: "Empieza con un MPN. Nosotros cerramos importación, reenvío y facturación MX.",
    en: "Start with an MPN. We close import, reship, and MX invoicing.",
  },
  processSolutionLabel: {
    es: "TME Mexico DDP supply chain solution",
    en: "TME Mexico DDP supply chain solution",
  },
  bannerHeadline: {
    es: "Miles de componentes, una alianza que lo tiene todo",
    en: "Thousands of components, an alliance that has it all",
  },
  bannerAllianceLabel: {
    es: "Alianza HTL × TME",
    en: "HTL × TME alliance",
  },
  heroAllianceCaption: {
    es: "Alianza",
    en: "Alliance",
  },
  heroSearchLabel: {
    es: "Buscar en el catálogo TME",
    en: "Search the TME catalog",
  },
  heroCatalogLink: {
    es: "Conocer la alianza",
    en: "Discover the alliance",
  },
  bannerBody: {
    es: "HTL conecta el catálogo TME con tu operación: factura mexicana, pedimento e importación gestionada de punta a punta.",
    en: "HTL connects the TME catalog to your operations: Mexican invoice, pedimento, and end-to-end import management.",
  },
  bannerFacts: [
    {
      index: "01",
      title: { es: "Factura mexicana", en: "Mexican invoice" },
      detail: {
        es: "La compra cierra con factura emitida en México, lista para tu operación.",
        en: "The purchase closes with an invoice issued in Mexico, ready for your operation.",
      },
    },
    {
      index: "02",
      title: { es: "Pedimento", en: "Pedimento" },
      detail: {
        es: "El ingreso al país queda documentado dentro del flujo de importación.",
        en: "Entry into the country is documented within the import flow.",
      },
    },
    {
      index: "03",
      title: { es: "Importación", en: "Import" },
      detail: {
        es: "HTL lleva el componente de punta a punta, desde TME hasta tu planta.",
        en: "HTL carries the component end to end, from TME to your plant.",
      },
    },
  ],
  linecardEyebrow: {
    es: "Linecard",
    en: "Linecard",
  },
  linecardTitle: {
    es: "Fabricantes que cotizas con HTL a través de TME",
    en: "Manufacturers you quote with HTL through TME",
  },
  linecardBody: {
    es: "Cada logo abre la landing del fabricante: categorías en vivo, stock TME y cotización con importación a México.",
    en: "Each logo opens that manufacturer's landing: live categories, TME stock, and quoting with import into Mexico.",
  },
  linecardCount: {
    es: "Accede a cualquiera de los fabricantes que TME ofrece y conoce sus productos",
    en: "Open any manufacturer TME offers and browse its products",
  },
  linecardOpen: {
    es: (name: string) => `Abrir landing de ${name}`,
    en: (name: string) => `Open ${name} landing`,
  },
  closingTitle: {
    es: "Listo para explorar el catálogo",
    en: "Ready to browse the catalog",
  },
  closingBody: {
    es: "Busca por MPN, símbolo o descripción. Arma tu lista y solicita cotización con el proceso HTL integrado.",
    en: "Search by MPN, symbol, or description. Build your list and request a quote with the HTL process built in.",
  },
  quickSearchTitle: {
    es: "Búsqueda rápida TME",
    en: "Quick TME search",
  },
  quickSearchLead: {
    es: "Consulta stock y disponibilidad al instante. El resultado principal se muestra en ficha HTL debajo.",
    en: "Check stock and availability instantly. The primary result appears in an HTL product sheet below.",
  },
  searchTrustLine: {
    es: "Partner TME México · Stock y precio en vivo · Importación DDP",
    en: "Partner TME Mexico · Live stock & pricing · DDP import",
  },
  searchHint: {
    es: "Pega el MPN o símbolo exacto (ej. 02043.0-10). Enter o Buscar para consultar.",
    en: "Paste the exact MPN or symbol (e.g. 02043.0-10). Press Enter or Search.",
  },
  searchButton: {
    es: "Buscar",
    en: "Search",
  },
  tryExampleLabel: {
    es: "Probar con",
    en: "Try",
  },
  exampleMpns: ["02043.0-10", "LM358N", "1N4148", "Arduino"] as const,
  exploreMore: {
    es: "Explorar más productos TME",
    en: "Explore more TME products",
  },
  selectProductHint: {
    es: "Escribe un MPN o símbolo para ver la ficha del producto",
    en: "Enter an MPN or symbol to see the product sheet",
  },
  resultForLabel: {
    es: (symbol: string) => `Resultado para: ${symbol}`,
    en: (symbol: string) => `Result for: ${symbol}`,
  },
  priceDdpNote: {
    es: "Precio de referencia neto de catálogo. HTL cotiza DDP a México con factura MX e importación.",
    en: "Net catalog reference price. HTL quotes DDP to Mexico with MX invoice and import.",
  },
  ctaRequestDdp: {
    es: "Solicitar precio DDP",
    en: "Request DDP price",
  },
  ctaAddToQuoteList: {
    es: "Agregar a lista",
    en: "Add to list",
  },
  factsStockLabel: {
    es: "Stock",
    en: "Stock",
  },
  factsMoqLabel: {
    es: "MOQ",
    en: "MOQ",
  },
  emptyNoMatchTitle: {
    es: "No encontramos ese símbolo",
    en: "We couldn’t find that symbol",
  },
  emptyNoMatchBody: {
    es: "Revisa el MPN exacto, prueba un ejemplo o abre el catálogo completo TME.",
    en: "Check the exact MPN, try an example, or open the full TME catalog.",
  },
  emptyErrorTitle: {
    es: "No pudimos consultar TME",
    en: "We couldn’t reach TME",
  },
  emptyErrorRetry: {
    es: "Reintentar búsqueda",
    en: "Retry search",
  },
  categoriesMobileToggle: {
    es: "Categorías del fabricante",
    en: "Manufacturer categories",
  },
  processCtaSearch: {
    es: "Buscar un MPN ahora",
    en: "Search an MPN now",
  },
  specsPanelTitle: {
    es: "Resultado TME",
    en: "TME result",
  },
  manufacturerCategoriesTitle: {
    es: "Productos",
    en: "Products",
  },
  manufacturerCategoriesLead: {
    es: "Categorías del fabricante en el catálogo TME",
    en: "Manufacturer categories in the TME catalog",
  },
  categoriesPanelCollapse: {
    es: "Minimizar panel de categorías",
    en: "Collapse categories panel",
  },
  categoriesPanelExpand: {
    es: "Maximizar panel de categorías",
    en: "Expand categories panel",
  },
  popularProductsTitle: {
    es: "Productos populares",
    en: "Popular products",
  },
  popularProductsLead: {
    es: "Más opciones del mismo fabricante para cotizar con HTL",
    en: "More options from the same manufacturer to quote with HTL",
  },
  multiplicityLabel: {
    es: (n: number) => `Multiplicidad: ${n}`,
    en: (n: number) => `Multiplicity: ${n}`,
  },
  cartTotalLabel: {
    es: "Total",
    en: "Total",
  },
} as const;

export const tmeLandingValueProofs: readonly {
  metric: Record<Locale, string>;
  label: Record<Locale, string>;
}[] = [
  {
    metric: { es: "1", en: "1" },
    label: {
      es: "interlocutor en México",
      en: "partner in Mexico",
    },
  },
  {
    metric: { es: "8 h", en: "8 h" },
    label: {
      es: "respuesta en horario hábil",
      en: "reply in business hours",
    },
  },
  {
    metric: { es: "E2E", en: "E2E" },
    label: {
      es: "flujo trazable a planta",
      en: "tracked flow to plant",
    },
  },
] as const;

export const tmeLandingValues: readonly {
  title: Record<Locale, string>;
  body: Record<Locale, string>;
  outcome: Record<Locale, string>;
}[] = [
  {
    title: {
      es: "Inventario global, compra local",
      en: "Global inventory, local purchase",
    },
    outcome: {
      es: "Un solo punto de contacto",
      en: "One point of contact",
    },
    body: {
      es: "Consultas TME en vivo y ejecución comercial con HTL en México. Tú defines el componente; nosotros operamos la compra sin intermediarios improvisados.",
      en: "Live TME lookups with commercial execution by HTL in Mexico. You define the part; we run the buy without improvised middlemen.",
    },
  },
  {
    title: {
      es: "Import code antes de avanzar",
      en: "Import code before you commit",
    },
    outcome: {
      es: "Sin sorpresas aduaneras",
      en: "No customs surprises",
    },
    body: {
      es: "Validamos si el producto puede entrar a México antes de invertir tiempo y presupuesto. Si no hay camino viable, te lo decimos a tiempo.",
      en: "We validate whether the product can enter Mexico before you invest time and budget. If there is no viable path, you know early.",
    },
  },
  {
    title: {
      es: "Precio para decidir, luego para pagar",
      en: "Price to decide, then to pay",
    },
    outcome: {
      es: "Decisiones con evidencia",
      en: "Evidence-based decisions",
    },
    body: {
      es: "Primero recibes una respuesta HTL con el precio para evaluar. Después, la cotización oficial para autorizar pago — sin ambigüedad entre estimar y comprar.",
      en: "First you get an HTL reply with the price to evaluate. Then the official quote to authorize payment — no ambiguity between estimating and buying.",
    },
  },
  {
    title: {
      es: "Visibilidad hasta tu puerta",
      en: "Visibility to your door",
    },
    outcome: {
      es: "Control post-pago",
      en: "Post-payment control",
    },
    body: {
      es: "Tras el pago autorizamos con TME y te compartimos la guía de entrega. Sabes qué esperar, cuándo y con qué evidencia de seguimiento.",
      en: "After payment we authorize with TME and share delivery tracking. You know what to expect, when, and with what proof of progress.",
    },
  },
] as const;

/** Cadena DDP oficial TME → HTL México (landing + anclas sticky). */
export const tmeLandingCells: readonly BentoCell[] = [
  {
    id: "tme-ddp-quote",
    icon: "book",
    variant: "accent",
    gridClass: "md:col-span-1",
    title: {
      es: "Solicitar cotización",
      en: "Request quote",
    },
    description: {
      es: "Envías tu lista de partidas (MPN / símbolos) para iniciar la cotización HTL.",
      en: "Send your line-item list (MPNs / symbols) to start the HTL quote.",
    },
  },
  {
    id: "tme-ddp-order",
    icon: "tag",
    variant: "default",
    gridClass: "md:col-span-1",
    title: {
      es: "Realizar el pedido",
      en: "Place your order",
    },
    description: {
      es: "Autorizas la compra con el precio DDP acordado e importación incluida.",
      en: "You authorize the purchase with the agreed DDP price and import included.",
    },
  },
  {
    id: "tme-ddp-confirm",
    icon: "scan",
    variant: "default",
    gridClass: "md:col-span-1",
    title: {
      es: "Confirmación de pedido",
      en: "Order confirmation",
    },
    description: {
      es: "HTL confirma el pedido y alinea disponibilidad, tiempos y documentación.",
      en: "HTL confirms the order and aligns availability, timing, and documentation.",
    },
  },
  {
    id: "tme-ddp-ship-pl",
    icon: "flame",
    variant: "ember",
    gridClass: "md:col-span-1",
    title: {
      es: "TME envía desde Polonia",
      en: "TME ships from Poland",
    },
    description: {
      es: "TME despacha el material desde su operación en Polonia hacia el canal HTL.",
      en: "TME ships the material from its Poland operation into the HTL channel.",
    },
  },
  {
    id: "tme-ddp-import-mx",
    icon: "packageOpen",
    variant: "accent",
    gridClass: "md:col-span-1",
    title: {
      es: "HTL importa a México",
      en: "HTL imports product into Mexico",
    },
    description: {
      es: "HTL gestiona la importación, pedimento y entrada legal del producto a México.",
      en: "HTL handles import, pedimento, and lawful entry of the product into Mexico.",
    },
  },
  {
    id: "tme-ddp-reship",
    icon: "boxes",
    variant: "default",
    gridClass: "md:col-span-1",
    title: {
      es: "HTL reexpide al cliente",
      en: "HTL Mexico reships to customer",
    },
    description: {
      es: "Desde México, HTL reexpide a tu planta o almacén con seguimiento visible.",
      en: "From Mexico, HTL reships to your plant or warehouse with visible tracking.",
    },
  },
  {
    id: "tme-ddp-invoice",
    icon: "monitor",
    variant: "accent",
    gridClass: "md:col-span-1",
    title: {
      es: "Recibir factura MX",
      en: "Receive MX invoice",
    },
    description: {
      es: "Cierras con factura mexicana y trazabilidad completa de la operación DDP.",
      en: "You close with a Mexican invoice and full traceability of the DDP operation.",
    },
  },
] as const;
