/**
 * Copy y definición de logos para `/electronic-components`.
 * Rutas bajo `public/Resources_Videos_and_Images/`.
 */

export const ecPagePaths = {
  focusBrands: "/Resources_Videos_and_Images/Focus_brand_logos",
  thirdParty:
    "/Resources_Videos_and_Images/Third%20Party%20Suppliers",
  customers: "/Resources_Videos_and_Images/Customers_that_use_our_service",
  shopPlaceholder: "/electronic-components/tienda",
  tmeCatalog: "/electronic-components/tme",
  heroImage: "/Resources_Videos_and_Images/HTL_components.svg",
} as const;

export const ecPageHero = {
  eyebrow: { es: "Servicios", en: "Services" },
  title: {
    es: "Entrega de componentes HTL",
    en: "HTL component delivery",
  },
  lead: {
    es: "Compra en HTL y recibe en México con aranceles pagados. Especialistas en importación y logística desde 2009.",
    en: "Buy through HTL and receive in Mexico with duties paid. Import and logistics specialists since 2009.",
  },
} as const;

export const ecPageHighlights = {
  tagline: {
    es: "Entrega a México con aranceles pagados desde 2009 · Especialistas",
    en: "Delivery to Mexico with duties paid since 2009 · Specialists",
  },
  buyTitle: {
    es: "Nosotros importamos por ti. Compra en HTL y recibe:",
    en: "We import for you. Buy from HTL and receive:",
  },
  benefits: [
    {
      es: "Factura mexicana con pedimento de importación en la factura.",
      en: "Mexican invoice with import pedimento listed on the invoice.",
    },
    {
      es: "Un precio que incluye envío internacional, importación y entrega local en México.",
      en: "One price that includes international shipping, import and local delivery in Mexico.",
    },
    {
      es: "Condiciones de pago de HTL, mejorando el flujo de caja de tu operación.",
      en: "HTL payment terms that improve your cash flow.",
    },
  ] as const,
} as const;

export const ecPageChallenges = {
  title: {
    es: "¿Te suena familiar?",
    en: "Sound familiar?",
  },
  items: [
    {
      q: {
        es: "¿No puedes comprarle a un proveedor porque no está registrado en tu ERP?",
        en: "Can't buy from a supplier because they're not registered in your ERP?",
      },
      a: {
        es: "Centralizamos la compra y la facturación con HTL para que tu proceso de aprobación sea simple.",
        en: "We centralize purchasing and billing through HTL so your approval process stays simple.",
      },
    },
    {
      q: {
        es: "¿No puedes comprar el producto ya importado?",
        en: "Can't purchase the product already imported?",
      },
      a: {
        es: "Nosotros importamos y te entregamos con factura y trazabilidad conforme a operación en México.",
        en: "We import and deliver with invoice and traceability aligned to operating in Mexico.",
      },
    },
  ] as const,
  ctaLine: {
    es: "Para compras a terceros a través de HTL, envíanos un correo o un enlace y nosotros nos encargamos del resto.",
    en: "For third-party purchases through HTL, send us an email or a link—we take care of the rest.",
  },
} as const;

export const ecProcessSection = {
  title: { es: "Nuestro proceso", en: "Our process" },
  intro: {
    es: "Sigue este flujo tal como ocurre en la operación real: desde la cotización hasta la factura mexicana.",
    en: "Follow this flow as it happens in real operations—from quote through Mexican invoicing.",
  },
  steps: [
    {
      label: { es: "Solicitud de cotización", en: "Quote request" },
      detail: {
        es: "Envíanos por correo tus partidas para cotizar, un enlace o el correo del proveedor.",
        en: "Email us your line items for a quote, send a link, or the supplier's email.",
      },
    },
    {
      label: { es: "Cotización en México", en: "Quotation from MX" },
      detail: {
        es: "HTL México cotiza un precio que incluye entrega e importación.",
        en: "HTL MX quotes a price that includes delivery and importation.",
      },
    },
    {
      label: { es: "Confirmación de pedido", en: "Order confirmation" },
      detail: {
        es: "El cliente confirma el pedido; confirmamos fecha de entrega en 24–48 horas.",
        en: "Customer places the order; we confirm delivery timing within 24–48 hours.",
      },
    },
    {
      label: { es: "Compra y consolidación (EE. UU.)", en: "US purchase & consolidate" },
      detail: {
        es: "HTL EE. UU. compra a proveedores y consolida el envío hacia Texas.",
        en: "HTL USA places orders with suppliers and consolidates shipment to Texas.",
      },
    },
    {
      label: { es: "Envío aéreo a Guadalajara", en: "Air freight to Guadalajara" },
      detail: {
        es: "HTL EE. UU. envía por aéreo a Guadalajara.",
        en: "HTL USA ships by air to Guadalajara.",
      },
    },
    {
      label: { es: "Importación y última milla", en: "MX import & reship" },
      detail: {
        es: "HTL México importa y reexpide al cliente final.",
        en: "HTL MX imports and reships to the end customer.",
      },
    },
    {
      label: { es: "Factura y trazabilidad", en: "Invoice & traceability" },
      detail: {
        es: "HTL emite factura mexicana — trazabilidad completa.",
        en: "HTL generates the Mexico invoice — complete traceability.",
      },
    },
  ] as const,
} as const;

export const ecMarqueeTitles = {
  focus: {
    es: "Marcas que ofrecemos",
    en: "Brands we offer",
  },
  thirdParty: {
    es: "Proveedores terceros",
    en: "Third party suppliers",
  },
  customers: {
    es: "Clientes que usan nuestro servicio",
    en: "Customers that use our service",
  },
} as const;

/** Archivo dentro de `Focus_brand_logos` — `null` = sin archivo (texto). */
export const ecFocusBrandFiles: readonly { name: string; file: string | null }[] =
  [
    { name: "Harting", file: "Harting_Logo.png" },
    { name: "TE Connectivity", file: "Te_connectivity_logo.png" },
    { name: "Murr", file: "Murr_logo.png" },
    { name: "Weidmuller", file: "Weidmuller_logo.png" },
    { name: "Eaton", file: "Eaton_logo.png" },
    { name: "Phoenix Contact", file: "Phoenix_contact_logo.png" },
    { name: "Pilz", file: "Pilz_logo.png" },
    { name: "Igus", file: "Igus_logo.png" },
    { name: "Perle", file: "Perle_logo.png" },
    { name: "WAGO", file: null },
    { name: "Baumer", file: "baumer_logo.png" },
    { name: "Sick", file: "Sick_logo.png" },
  ];

export const ecThirdPartyFiles: readonly { name: string; file: string }[] = [
  { name: "eBay", file: "Ebay_logo.png" },
  { name: "Amazon", file: "Amazon_logo.png" },
  { name: "McMaster-Carr", file: "McMaster_Carr_logo.png" },
];

export const ecCustomerFiles: readonly { name: string; file: string }[] = [
  { name: "Molex", file: "Molex_logo.png" },
  { name: "Flex", file: "Flex_logo.png" },
  { name: "Aumovio", file: "Aumovio_logo.png" },
  { name: "Schott", file: "Schott_logo.png" },
  { name: "IPTE", file: "Ipte_logo.png" },
  { name: "Ikohm", file: "Ikohm_logo.png" },
  { name: "K&S", file: "k&s_logo.png" },
];

export const ecCtas = {
  contact: { es: "Contactar", en: "Contact us" },
  shop: { es: "Visitar tienda en línea", en: "Visit online store" },
  tmeCatalog: { es: "Explorar catálogo TME", en: "Browse TME catalog" },
  home: { es: "← Inicio", en: "← Home" },
} as const;

export const ecPageClosingCta = {
  title: {
    es: "¿Listo para cotizar componentes?",
    en: "Ready to quote components?",
  },
  body: {
    es: "Cuéntanos qué necesitas: marcas específicas, links o BOM. Coordinamos cotización importación incluida y entrega en México.",
    en: "Tell us what you need—specific brands, links, or a BOM. We coordinate a quote including importation and delivery in Mexico.",
  },
} as const;
