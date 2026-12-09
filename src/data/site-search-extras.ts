/**
 * Entradas y sinónimos del buscador que no salen del menú o necesitan alias.
 * `site-search` fusiona keywords por `href` con las entradas del índice base.
 */

import {
  ELECTRONIC_COMPONENTS_HREF,
  OTHER_SUPPLIERS_HREF,
  PARTNER_MIR_HREF,
  PARTNER_TERADYNE_HREF,
  PARTNER_UR_HREF,
  type Locale,
} from "@/data/navigation";
import { ecPagePaths } from "@/data/electronic-components-page-content";

export type SiteSearchExtra = {
  id: string;
  href: string;
  title: Record<Locale, string>;
  subtitle?: Record<Locale, string>;
  keywords: Record<Locale, readonly string[]>;
};

/** Páginas o destinos que no están en `navigation` / mega-menú. */
export const siteSearchExtraPages: SiteSearchExtra[] = [
  {
    id: "contacto",
    href: "/contacto",
    title: { es: "Contacto", en: "Contact" },
    subtitle: {
      es: "Formulario, correo y WhatsApp",
      en: "Form, email and WhatsApp",
    },
    keywords: {
      es: [
        "contacto",
        "contactar",
        "whatsapp",
        "correo",
        "email",
        "telefono",
        "teléfono",
        "cotizar",
        "cotización",
        "asesoria",
        "asesoría",
      ],
      en: [
        "contact",
        "email",
        "phone",
        "whatsapp",
        "quote",
        "inquiry",
        "reach",
      ],
    },
  },
  {
    id: "tienda",
    href: ecPagePaths.shopPlaceholder,
    title: { es: "Tienda en línea", en: "Online store" },
    subtitle: {
      es: "Componentes electrónicos — catálogo",
      en: "Electronic components — catalog",
    },
    keywords: {
      es: [
        "tienda",
        "tienda en linea",
        "tienda en línea",
        "comprar",
        "catalogo",
        "catálogo",
        "inventario",
        "stock",
        "componentes",
        "electronicos",
        "electrónicos",
        "repuestos",
        "shop",
        "store",
      ],
      en: [
        "store",
        "shop",
        "online store",
        "buy",
        "catalog",
        "inventory",
        "stock",
        "components",
        "parts",
      ],
    },
  },
  {
    id: "other-suppliers",
    href: OTHER_SUPPLIERS_HREF,
    title: { es: "TME", en: "TME" },
    subtitle: {
      es: "Catálogo TME con HTL — búsqueda y cotización",
      en: "TME catalog with HTL — search and quote",
    },
    keywords: {
      es: [
        "tme",
        "other suppliers",
        "proveedores",
        "catalogo tme",
        "catálogo tme",
        "busqueda rapida",
        "búsqueda rápida",
      ],
      en: [
        "tme",
        "other suppliers",
        "suppliers",
        "tme catalog",
        "quick search",
      ],
    },
  },
  {
    id: "partner-mir",
    href: PARTNER_MIR_HREF,
    title: { es: "MiR — AMR", en: "MiR — AMRs" },
    subtitle: {
      es: "Robots móviles autónomos",
      en: "Autonomous mobile robots",
    },
    keywords: {
      es: ["mir", "amr", "amrs", "movil", "móvil", "logistica interna", "agv"],
      en: ["mir", "amr", "amrs", "mobile robot", "internal logistics", "agv"],
    },
  },
  {
    id: "partner-ur",
    href: PARTNER_UR_HREF,
    title: { es: "Universal Robots — Cobots", en: "Universal Robots — Cobots" },
    subtitle: {
      es: "Brazos colaborativos UR",
      en: "UR collaborative arms",
    },
    keywords: {
      es: [
        "universal robots",
        "ur",
        "cobot",
        "cobots",
        "colaborativo",
        "brazo",
        "robot",
      ],
      en: [
        "universal robots",
        "ur",
        "cobot",
        "cobots",
        "collaborative",
        "arm",
        "robot",
      ],
    },
  },
];

/** Sinónimos añadidos a entradas ya indexadas por `href`. */
export const siteSearchKeywordEnrichments: Record<
  string,
  Record<Locale, readonly string[]>
> = {
  "/": {
    es: ["inicio", "home", "htl", "robotica", "robótica", "automatizacion", "automatización"],
    en: ["home", "htl", "robotics", "automation"],
  },
  "/sobre-nosotros": {
    es: ["nosotros", "empresa", "quienes somos", "quiénes somos", "about"],
    en: ["about", "company", "who we are"],
  },
  [ELECTRONIC_COMPONENTS_HREF]: {
    es: [
      "componentes",
      "electronicos",
      "electrónicos",
      "htl components",
      "importacion",
      "importación",
      "aranceles",
      "mexico",
      "méxico",
      "entrega",
    ],
    en: [
      "components",
      "electronics",
      "htl components",
      "import",
      "duties",
      "mexico",
      "delivery",
    ],
  },
  [OTHER_SUPPLIERS_HREF]: {
    es: [
      "tme",
      "other suppliers",
      "proveedores",
      "catalogo tme",
      "catálogo tme",
    ],
    en: ["tme", "other suppliers", "suppliers", "tme catalog"],
  },
  [PARTNER_TERADYNE_HREF]: {
    es: ["teradyne", "robotica", "robótica", "division"],
    en: ["teradyne", "robotics", "division"],
  },
  "/blog": {
    es: ["noticia", "noticias", "novedades", "articulos", "artículos"],
    en: ["news", "articles", "blog"],
  },
  "/documentacion": {
    es: ["documentacion", "documentación", "manuales", "guias", "guías", "casos de uso"],
    en: ["documentation", "manuals", "guides", "use cases"],
  },
  "/recursos/calculadora-roi": {
    es: [
      "roi",
      "calculadora",
      "retorno",
      "inversion",
      "inversión",
      "ahorro",
      "payback",
      "automatizacion",
      "automatización",
    ],
    en: [
      "roi",
      "calculator",
      "return",
      "investment",
      "savings",
      "payback",
      "automation",
    ],
  },
  "/servicios/htl-expert-services": {
    es: ["experto", "soporte", "servicio", "amr"],
    en: ["expert", "support", "service", "amr"],
  },
  "/servicios/training-center": {
    es: ["capacitacion", "capacitación", "curso", "cursos", "training", "formacion", "formación"],
    en: ["training", "course", "courses", "certification"],
  },
  "/servicios/simulations-capability": {
    es: ["simulacion", "simulación", "robodk", "factibilidad"],
    en: ["simulation", "robodk", "feasibility"],
  },
  "/soluciones/internal-logistics": {
    es: ["logistica", "logística", "interna", "almacen", "almacén", "mir", "amr"],
    en: ["logistics", "warehouse", "internal", "mir", "amr"],
  },
  "/soluciones/paletizadores": {
    es: [
      "paletizado",
      "paletizador",
      "pallet",
      "pallets",
      "robotiq",
      "nom-036",
      "ergonomia",
      "ergonomía",
      "robot paletizador",
      "paletizador colaborativo",
      "cobot paletizador",
      "celda de paletizado",
      "paletizado automático",
      "paletizadora automática para cajas",
      "robot para estibar cajas",
      "estibado automático en tarima",
      "robot paletizador precio",
      "Universal Robots paletizado",
      "UR20 paletizador",
      "UR30 paletizado",
    ],
    en: [
      "palletizing",
      "pallet",
      "pallets",
      "robotiq",
      "nom-036",
      "ergonomics",
      "palletizing robot",
      "collaborative palletizer",
      "cobot palletizer",
      "palletizing cell",
      "automatic palletizing",
      "automatic case palletizer",
      "robot for stacking boxes",
      "automatic pallet stacking",
      "palletizing robot price",
      "Universal Robots palletizing",
      "UR20 palletizer",
      "UR30 palletizing",
    ],
  },
  "/soluciones/collaborative-station": {
    es: ["estacion", "estación", "colaborativa", "universal robots", "ur", "eoat", "soldadura", "ensamble"],
    en: ["station", "collaborative", "universal robots", "ur", "eoat", "welding", "assembly"],
  },
  "/soluciones/robodk": {
    es: ["robodk", "simulacion", "simulación", "offline"],
    en: ["robodk", "simulation", "offline"],
  },
};
