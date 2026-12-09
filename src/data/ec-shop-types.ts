import type { Locale } from "@/data/navigation";
import type {
  TmeProductStatusCode,
  TmeStockType,
} from "@/data/tme-product-status";

export type EcShopCategoryId =
  | "connectors"
  | "cabling"
  | "sensors"
  | "automation"
  | "safety"
  | "power"
  | "network"
  | "cobots"
  | "amr";

/** Filtro de línea de producto en marketplace (independiente de la sección UR del sitio). */
export type EcShopLineFilter =
  | "all"
  | "components"
  | "e-series"
  | "ur-series"
  | "g-series"
  | "mir";

export type EcUrSeriesId = "e-series" | "ur-series" | "g-series";

/** Subtipo dentro de la línea MiR en marketplace. */
export type EcMirProductKind = "amr" | "solution" | "mc";

/** Familia de mobile cobot (MC) MiR. */
export type EcMirMcFamily = "er-flex" | "er-max";

export type EcShopSpec = {
  label: Record<Locale, string>;
  value: string | Record<Locale, string>;
};

export type EcShopSpecSection = {
  id: string;
  title: Record<Locale, string>;
  specs: readonly EcShopSpec[];
  defaultCollapsed?: boolean;
};

export type EcStockStatus = "in_stock" | "low_stock" | "quote" | "backorder";

export type EcShopProduct = {
  id: string;
  sku: string;
  mpn: string;
  brand: string;
  name: Record<Locale, string>;
  summary: Record<Locale, string>;
  category: EcShopCategoryId;
  stock: EcStockStatus;
  /** Unidades disponibles (p. ej. stock TME en vivo). */
  stockQuantity?: number | null;
  leadTimeDays: number | null;
  minQty: number;
  unit: Record<Locale, string>;
  specs: readonly EcShopSpec[];
  tags: readonly string[];
  /** Ruta bajo `public/` */
  imageSrc?: string;
  /** Variante ESD (misma ficha, distinta imagen). */
  imageEsdSrc?: string;
  /** Cobots Universal Robots en marketplace */
  urSeries?: EcUrSeriesId;
  /**
   * Cifras de origen del cobot. Las etiquetas solo formatean estos números.
   * La carga del gráfico es la nominal; la ampliada queda identificada aparte.
   */
  urMetrics?: {
    reachMm: number;
    payloadKg: number;
    extendedPayloadKg?: number;
    tcpMps: number;
  };
  /** Robots móviles MiR y módulos MC en marketplace */
  mirLine?: true;
  mirKind?: EcMirProductKind;
  mirMcFamily?: EcMirMcFamily;
  /** Secciones plegables (p. ej. Energía, Seguridad en MC). */
  specSections?: readonly EcShopSpecSection[];
  applications?: Record<Locale, readonly string[]>;
  advantages?: Record<Locale, readonly string[]>;
  /** Producto obtenido del catálogo TME vía API. */
  tmeSource?: true;
  /** URL de ficha en tme.eu. */
  tmeUrl?: string;
  /** Estados canónicos TME (`product_status`). */
  tmeStatuses?: readonly TmeProductStatusCode[];
  /** Origen del stock reportado por TME. */
  tmeStockType?: TmeStockType;
  /**
   * Precio unitario TME del tramo vigente al MOQ (misma lógica que tme.eu).
   * Debe coincidir con el precio de catálogo público TME para esa cantidad.
   */
  tmeUnitPrice?: number | null;
  /** Divisa del precio TME (p. ej. USD). */
  tmeCurrency?: string | null;
  /** NET o GROSS según respuesta TME (catálogo público suele ser NET). */
  tmePriceType?: "NET" | "GROSS" | string | null;
  /** Cantidad del tramo cuyo precio se muestra (MOQ / break vigente). */
  tmePriceBreakAmount?: number | null;
  /** Tabla completa de tramos TME ya convertidos al precio de lista HTL. */
  tmePriceTiers?: readonly { amount: number; price: number }[];
  /** Precio unitario neto de TME, antes del factor de lista HTL. */
  tmeSourceUnitPrice?: number | null;
  /** Tramos con el precio neto de TME, antes del factor de lista HTL. */
  tmeSourcePriceTiers?: readonly { amount: number; price: number }[];
};

export type EcQuoteLine = {
  productId: string;
  qty: number;
  /** Snapshot para mostrar el carrito fuera de la tienda (cache TME frío). */
  snapshot?: EcShopProduct;
};
