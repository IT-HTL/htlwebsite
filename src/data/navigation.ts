/**
 * Columnas del mega-menú + `navAbout`; también alimenta `site-search` y rutas estáticas
 * que deben mantenerse alineadas con `href` reales.
 *
 * Partners: Teradyne = landing de marca; catálogos MiR/UR en `/partners/mir` y `/partners/universal-robots`.
 * `disabled`: visible pero no navegable (p. ej. Wheel-me). `navKey`: gradiente en carrusel si `href` no es `/partners/…`.
 *
 * Productos: `productosMegaSections`; AMR MiR y cobots UR → `/productos/[slug]`.
 * Recursos: `recursosMegaSections` + `recursosNavItems` (misma rejilla que Productos en navbar).
 */

import { mirAmrProductPath } from "@/lib/mir-amr-routes";
import {
  mirSolutionProductPath,
  solucionHubPath,
} from "@/lib/mir-solution-routes";
import { localePath, type Locale } from "@/lib/locale-path";
import { serviceLandingPath } from "@/lib/service-landing-routes";
import { urProductPath } from "@/lib/ur-product-routes";

/** Landing informativa Teradyne Robotics (sin catálogo). */
export const PARTNER_TERADYNE_HREF = "/partners/teradyne-robotics" as const;
export const PARTNER_MIR_HREF = "/partners/mir" as const;
export const PARTNER_UR_HREF = "/partners/universal-robots" as const;

export type { Locale };

export type NavChild = {
  href: string;
  label: Record<Locale, string>;
  description?: Record<Locale, string>;
  badge?: Record<Locale, string>;
  /** Subenlaces (solo si aplica; Partners actual no los usa). */
  children?: NavChild[];
  /** No navegar (solo UI). */
  disabled?: boolean;
  /** Slug para `brandAccent` en carrusel cuando `href` es `#` u otra ruta. */
  navKey?: string;
};

export type NavColumn = {
  id: "recursos" | "productos" | "partners" | "electronic-components";
  label: Record<Locale, string>;
  items: NavChild[];
};

/** Enlace dentro del mega-menú (Productos, Recursos, Partners). */
export type ProductosMegaLink = {
  href: string;
  label: Record<Locale, string>;
  disabled?: boolean;
  badge?: Record<Locale, string>;
};

export type ProductosMegaSection = {
  title: Record<Locale, string>;
  rows: ProductosMegaLink[][];
};

export const ROI_CALCULATOR_HREF = "/recursos/calculadora-roi" as const;

/** Filas Recursos para mega-menú y `navigation` columna `recursos`. */
export const recursosNavItems: NavChild[] = [
  {
    href: "/servicios/htl-expert-services",
    label: { es: "HTL Expert Services", en: "HTL Expert Services" },
    description: {
      es: "Soporte AMR, simulación RoboDK, certificaciones.",
      en: "AMR support, RoboDK simulation, certifications.",
    },
  },
  {
    href: "/servicios/simulations-capability",
    label: { es: "Simulations / Capability", en: "Simulations / Capability" },
    description: {
      es: "Análisis de factibilidad, optimización, RoboDK.",
      en: "Feasibility analysis, optimization, RoboDK.",
    },
  },
  {
    href: "/blog",
    label: { es: "Noticias", en: "News" },
    description: {
      es: "Actualidad, tendencias y recursos en tecnologías colaborativas.",
      en: "Updates, trends and resources on collaborative technologies.",
    },
  },
  {
    href: "/servicios/training-center",
    label: { es: "Training Center", en: "Training Center" },
    description: {
      es: "Core & Service, Advanced y Troubleshoot Training.",
      en: "Core & service, advanced and troubleshoot training.",
    },
  },
  {
    href: "/servicios/gsi",
    label: {
      es: "GSI (Global System Integration)",
      en: "GSI (Global System Integration)",
    },
    description: {
      es: "Integración de sistemas a escala global.",
      en: "Global-scale system integration.",
    },
    disabled: true,
  },
  {
    href: "/documentacion",
    label: {
      es: "Documentación (casos de uso)",
      en: "Documentation (use cases)",
    },
    description: {
      es: "Manuales, guías y casos de uso técnicos centralizados.",
      en: "Centralized manuals, guides and technical use cases.",
    },
    disabled: true,
  },
  {
    href: ROI_CALCULATOR_HREF,
    label: { es: "Calculadora de ROI", en: "ROI Calculator" },
    description: {
      es: "Proyecte ahorro, payback y retorno con automatización HTL.",
      en: "Project savings, payback and return with HTL automation.",
    },
  },
];

const recursosMegaRows: ProductosMegaLink[][] = [
  [
    {
      href: recursosNavItems[0].href,
      label: recursosNavItems[0].label,
    },
    {
      href: recursosNavItems[1].href,
      label: recursosNavItems[1].label,
    },
    {
      href: recursosNavItems[2].href,
      label: recursosNavItems[2].label,
    },
  ],
  [
    {
      href: recursosNavItems[3].href,
      label: recursosNavItems[3].label,
    },
    {
      href: recursosNavItems[4].href,
      label: recursosNavItems[4].label,
      disabled: recursosNavItems[4].disabled,
    },
    {
      href: recursosNavItems[5].href,
      label: recursosNavItems[5].label,
      disabled: recursosNavItems[5].disabled,
    },
  ],
  [
    {
      href: recursosNavItems[6].href,
      label: recursosNavItems[6].label,
    },
  ],
];

export const recursosMegaSections: ProductosMegaSection[] = [
  {
    title: { es: "Recursos", en: "Resources" },
    rows: recursosMegaRows,
  },
];

export const productosMegaSections: ProductosMegaSection[] = [
  {
    title: { es: "Soluciones", en: "Solutions" },
    rows: [
      [
        {
          href: serviceLandingPath("paletizadores"),
          label: { es: "Paletizadores", en: "Palletizing" },
        },
        {
          href: solucionHubPath("mobile-cobots"),
          label: { es: "MC (Mobile Cobot)", en: "MC (Mobile Cobot)" },
        },
        {
          href: mirSolutionProductPath("mir-250-shelf-carrier"),
          label: { es: "Shelf Carrier", en: "Shelf Carrier" },
        },
      ],
      [
        {
          href: mirSolutionProductPath("mir-250-hook"),
          label: { es: "MiR Hook", en: "MiR Hook" },
        },
        {
          href: solucionHubPath("pallet-lift"),
          label: { es: "Pallet Lift", en: "Pallet Lift" },
        },
        {
          href: solucionHubPath("pick-and-place"),
          label: { es: "P&P (Pick and Place)", en: "P&P (Pick and Place)" },
        },
      ],
      [
        {
          href: mirSolutionProductPath("mir-charge-48v"),
          label: { es: "MiR Charge 48V", en: "MiR Charge 48V" },
        },
        {
          href: mirSolutionProductPath("mir-fleet"),
          label: { es: "MiR Fleet", en: "MiR Fleet" },
        },
      ],
    ],
  },
  {
    title: { es: "Componentes", en: "Components" },
    rows: [
      [
        {
          href: mirAmrProductPath("mir-250"),
          label: { es: "MiR 250", en: "MiR 250" },
        },
        {
          href: mirAmrProductPath("mir-600"),
          label: { es: "MiR 600", en: "MiR 600" },
        },
        {
          href: mirAmrProductPath("mir-1350"),
          label: { es: "MiR 1350", en: "MiR 1350" },
        },
        {
          href: mirAmrProductPath("mir-1200-palletjack"),
          label: { es: "MiR 1200 Pallet Jack", en: "MiR 1200 Pallet Jack" },
        },
      ],
      [
        {
          href: urProductPath("ur-ur3e"),
          label: { es: "UR3e", en: "UR3e" },
        },
        {
          href: urProductPath("ur-ur7e"),
          label: { es: "UR7e", en: "UR7e" },
        },
        {
          href: urProductPath("ur-ur12e"),
          label: { es: "UR12e", en: "UR12e" },
        },
        {
          href: urProductPath("ur-ur16e"),
          label: { es: "UR16e", en: "UR16e" },
        },
      ],
      [
        {
          href: urProductPath("ur-ur8-long"),
          label: { es: "UR8 Long", en: "UR8 Long" },
        },
        {
          href: urProductPath("ur-ur15"),
          label: { es: "UR15", en: "UR15" },
        },
        {
          href: urProductPath("ur-ur18"),
          label: { es: "UR18", en: "UR18" },
        },
        {
          href: urProductPath("ur-ur20"),
          label: { es: "UR20", en: "UR20" },
        },
      ],
      [
        {
          href: urProductPath("ur-ur30"),
          label: { es: "UR30", en: "UR30" },
        },
      ],
      [
        {
          href: urProductPath("ur-ur10g-1750"),
          label: { es: "UR10g-1750", en: "UR10g-1750" },
        },
        {
          href: urProductPath("ur-ur17g-1300"),
          label: { es: "UR17g-1300", en: "UR17g-1300" },
        },
        {
          href: urProductPath("ur-ur18g-950"),
          label: { es: "UR18g-950", en: "UR18g-950" },
        },
      ],
    ],
  },
  {
    title: { es: "Servicios", en: "Services" },
    rows: [
      [
        {
          href: "/soluciones/internal-logistics",
          label: { es: "Logística interna", en: "Internal logistics" },
        },
        {
          href: "/soluciones/paletizadores",
          label: { es: "Paletizadores", en: "Palletizing" },
        },
        {
          href: "/soluciones/collaborative-station",
          label: { es: "Collaborative Station", en: "Collaborative Station" },
        },
      ],
      [
        {
          href: "/soluciones/robodk",
          label: { es: "RoboDK", en: "RoboDK" },
        },
      ],
    ],
  },
];

/** Sólo enlaces de la sección «Soluciones» del mega-menú Productos (p. ej. pie de página). */
export const productosFooterLinks: ProductosMegaLink[] =
  productosMegaSections[0].rows.flat();

/** Columna Partners: carrusel home, buscador y mega-menú (una fila ×4). */
export const partnersNavItems: NavChild[] = [
  {
    href: PARTNER_TERADYNE_HREF,
    label: { es: "Teradyne Robotics", en: "Teradyne Robotics" },
    description: {
      es: "Unifica MiR (AMR) y Universal Robots (cobots) bajo una misma división de robótica industrial.",
      en: "Brings together MiR (AMRs) and Universal Robots (cobots) under one industrial robotics division.",
    },
  },
  {
    href: "/partners/robotiq",
    label: { es: "Robotiq", en: "Robotiq" },
    description: {
      es: "End effectors y visión para automatización colaborativa.",
      en: "End effectors and vision for collaborative automation.",
    },
  },
  {
    href: "/partners/wheel-me",
    navKey: "wheel-me",
    label: { es: "wheel.me", en: "wheel.me" },
    description: {
      es: "Ruedas autónomas que convierten cualquier objeto en un robot móvil sin cambiar tu infraestructura.",
      en: "Autonomous wheels that turn any object into a mobile robot without changing your infrastructure.",
    },
  },
];

const partnersMegaRow: ProductosMegaLink[] = partnersNavItems.map((p) => ({
  href: p.href,
  label: p.label,
  disabled: p.disabled,
  badge: p.badge,
}));

export const partnersMegaSections: ProductosMegaSection[] = [
  {
    title: { es: "Partners", en: "Partners" },
    rows: [partnersMegaRow],
  },
];

/** Landing HTL Components (`/electronic-components`). */
export const ELECTRONIC_COMPONENTS_HREF = "/electronic-components" as const;

/** Landing TME (`/electronic-components/tme`). */
export const OTHER_SUPPLIERS_HREF = "/electronic-components/tme" as const;

/** Enlace de barra: TME (landing `/electronic-components/tme`). */
export const navElectronicComponents = {
  href: OTHER_SUPPLIERS_HREF,
  label: {
    es: "TME",
    en: "TME",
  },
} as const;

export const electronicComponentsNavItems: NavChild[] = [
  {
    href: ELECTRONIC_COMPONENTS_HREF,
    label: {
      es: "HTL Components",
      en: "HTL Components",
    },
    description: {
      es: "Importación y entrega en México con aranceles pagados, factura mexicana con pedimento y precio que incluye flete internacional.",
      en: "Import and delivery to Mexico with duties paid, Mexican invoice with pedimento and all-inclusive pricing.",
    },
  },
  {
    href: OTHER_SUPPLIERS_HREF,
    label: {
      es: "TME",
      en: "TME",
    },
    description: {
      es: "Catálogo TME con HTL: búsqueda en vivo, cotización guiada e importación a México.",
      en: "TME catalog with HTL: live search, guided quoting and import to Mexico.",
    },
  },
];

const electronicComponentsMegaRow: ProductosMegaLink[] =
  electronicComponentsNavItems.map((item) => ({
    href: item.href,
    label: item.label,
  }));

export const electronicComponentsMegaSections: ProductosMegaSection[] = [
  {
    title: { es: "Electronic Components", en: "Electronic Components" },
    rows: [electronicComponentsMegaRow],
  },
];

/** Enlace principal sin submenú */
export const navAbout = {
  href: "/sobre-nosotros",
  label: { es: "Sobre nosotros", en: "About us" },
} as const;

export type FooterLink = {
  href: string;
  label: Record<Locale, string>;
  disabled?: boolean;
};

export type FooterColumn = {
  id: string;
  title: Record<Locale, string>;
  links: FooterLink[];
};

/** Pie de página alineado al sitemap objetivo (§3 del documento maestro). */
export const footerColumns: FooterColumn[] = [
  {
    id: "tecnologias-colaborativas",
    title: {
      es: "Tecnologías colaborativas",
      en: "Collaborative technologies",
    },
    links: [
      {
        href: PARTNER_UR_HREF,
        label: { es: "Universal Robots", en: "Universal Robots" },
      },
      {
        href: PARTNER_MIR_HREF,
        label: { es: "MiR", en: "MiR" },
      },
      {
        href: solucionHubPath("mobile-cobots"),
        label: { es: "Mobile Cobots", en: "Mobile Cobots" },
      },
      {
        href: "/partners/robotiq",
        label: { es: "Robotiq", en: "Robotiq" },
      },
      {
        href: "/partners/wheel-me",
        label: { es: "wheel.me", en: "wheel.me" },
      },
    ],
  },
  {
    id: "soluciones-htl",
    title: { es: "Soluciones HTL", en: "HTL solutions" },
    links: [
      {
        href: serviceLandingPath("paletizadores"),
        label: { es: "Paletizadores", en: "Palletizing" },
      },
      {
        href: solucionHubPath("mobile-cobots"),
        label: { es: "Mobile Cobots", en: "Mobile Cobots" },
      },
      {
        href: "/soluciones/collaborative-station",
        label: {
          es: "Estación colaborativa",
          en: "Collaborative station",
        },
      },
      {
        href: "/soluciones/internal-logistics",
        label: { es: "Logística interna", en: "Internal logistics" },
      },
      {
        href: "/soluciones/robodk",
        label: { es: "RoboDK", en: "RoboDK" },
      },
    ],
  },
  {
    id: "servicios-recursos",
    title: { es: "Servicios y recursos", en: "Services & resources" },
    links: [
      {
        href: "/servicios/htl-expert-services",
        label: { es: "HTL Expert Services", en: "HTL Expert Services" },
      },
      {
        href: "/servicios/simulations-capability",
        label: {
          es: "Ingeniería y simulación",
          en: "Engineering & simulation",
        },
      },
      {
        href: "/servicios/training-center",
        label: { es: "Training Center", en: "Training Center" },
      },
      {
        href: ROI_CALCULATOR_HREF,
        label: { es: "Calculadora de ROI", en: "ROI calculator" },
      },
      {
        href: "/blog",
        label: { es: "Noticias", en: "News" },
      },
    ],
  },
  {
    id: "componentes-empresa",
    title: { es: "Componentes y empresa", en: "Components & company" },
    links: [
      {
        href: ELECTRONIC_COMPONENTS_HREF,
        label: { es: "HTL Components", en: "HTL Components" },
      },
      {
        href: OTHER_SUPPLIERS_HREF,
        label: { es: "TME", en: "TME" },
      },
      {
        href: navAbout.href,
        label: navAbout.label,
      },
      {
        href: "/contacto",
        label: { es: "Contacto", en: "Contact" },
      },
    ],
  },
];

/** Columnas del pie con hrefs localizados (ES/EN) para la ruta activa. */
export function getFooterColumns(locale: Locale): FooterColumn[] {
  return footerColumns.map((column) => ({
    ...column,
    links: column.links.map((link) => ({
      ...link,
      href: localePath(link.href, locale),
    })),
  }));
}

// Columnas: recursos / productos / partners / electronic-components (mega-menú + buscador).

export const navigation: NavColumn[] = [
  {
    id: "recursos",
    label: { es: "Recursos", en: "Resources" },
    items: recursosNavItems,
  },
  {
    id: "productos",
    label: { es: "Productos", en: "Products" },
    items: [],
  },
  {
    id: "partners",
    label: { es: "Partners", en: "Partners" },
    items: partnersNavItems,
  },
  {
    id: "electronic-components",
    label: navElectronicComponents.label,
    items: electronicComponentsNavItems,
  },
];
