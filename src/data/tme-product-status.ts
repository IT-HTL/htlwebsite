import type { Locale } from "@/data/navigation";

/** Estados oficiales de producto en TME API v2 (`product_status`). */
export const TME_PRODUCT_STATUS_CODES = [
  "AVAILABLE_WHILE_STOCKS_LAST",
  "CANNOT_BE_ORDERED",
  "DANGEROUS",
  "EXTERNAL_WAREHOUSE",
  "HARDLY_AVAILABLE",
  "INVALID",
  "MOQ_VALID_WHILE_STOCKS_LAST",
  "NEW",
  "NOT_IN_OFFER",
  "ONLY_FOR_SPECIAL_ORDER",
  "OVERSIZED",
  "PRODUCT_BLOCKED",
] as const;

export type TmeProductStatusCode = (typeof TME_PRODUCT_STATUS_CODES)[number];

export type TmeStockType = "tme_warehouse" | "external_warehouse" | "no_stock";

/** Alias / variantes observadas en la API → código canónico. */
const STATUS_ALIASES: Record<string, TmeProductStatusCode> = {
  BLOCKED_FOR_ZBL_BACKORDERS: "PRODUCT_BLOCKED",
  BLOCKED_FOR_ZBL_MP: "PRODUCT_BLOCKED",
  MOQ_VALID_WHILE_STOCK_LAST: "MOQ_VALID_WHILE_STOCKS_LAST",
};

export const tmeProductStatusDescriptions: Record<
  TmeProductStatusCode,
  Record<Locale, string>
> = {
  AVAILABLE_WHILE_STOCKS_LAST: {
    es: "El producto está disponible para la venta hasta agotar existencias",
    en: "The product is available for sale while stocks last",
  },
  CANNOT_BE_ORDERED: {
    es: "Este producto no está disponible para la venta en su país",
    en: "This product is not available for sale in your country",
  },
  DANGEROUS: {
    es: "Especifica mercancías peligrosas (explosivos, materiales combustibles, gases, etc.) que no pueden transportarse, por ejemplo, vía aérea",
    en: "Indicates dangerous goods (explosives, combustibles, gases, etc.) that cannot be shipped by air, for example",
  },
  EXTERNAL_WAREHOUSE: {
    es: "Producto procedente de un almacén externo",
    en: "Product from an external warehouse",
  },
  HARDLY_AVAILABLE: {
    es: "Esta condición indica que el producto tiene una disponibilidad limitada en el mercado",
    en: "This condition indicates limited market availability for the product",
  },
  INVALID: {
    es: "Este tipo de producto no se puede mover entre directorios de estacionamiento. No se puede agregar después de eliminarlo. No tenemos información al respecto. La API no devuelve un enlace PiP para este producto",
    en: "This product type cannot be moved between parking directories. It cannot be added after removal. No further information is available. The API does not return a PiP link for this product",
  },
  MOQ_VALID_WHILE_STOCKS_LAST: {
    es: "La cantidad mínima de pedido (MOQ) puede cambiar una vez que se agote el producto",
    en: "The minimum order quantity (MOQ) may change once the product is out of stock",
  },
  NEW: {
    es: "Este producto es nuevo en el catálogo",
    en: "This product is new in the catalog",
  },
  NOT_IN_OFFER: {
    es: "Este producto ya no está disponible. La API no debería devolver información sobre el stock ni los precios. No podemos mostrar el plazo de entrega",
    en: "This product is no longer available. The API should not return stock or price information. Lead time cannot be shown",
  },
  ONLY_FOR_SPECIAL_ORDER: {
    es: "Este producto solo está disponible bajo pedido especial. Para solicitarlo, póngase en contacto con el departamento de ventas",
    en: "This product is only available on special order. Contact sales to request it",
  },
  OVERSIZED: {
    es: "Producto/paquete grande. No se puede entregar, por ejemplo, por vía aérea",
    en: "Oversized product/package. Cannot be delivered by air, for example",
  },
  PRODUCT_BLOCKED: {
    es: "Producto bloqueado para la venta",
    en: "Product blocked for sale",
  },
};

export const tmeStockTypeLabels: Record<TmeStockType, Record<Locale, string>> =
  {
    tme_warehouse: {
      es: "Stock almacén TME",
      en: "TME warehouse stock",
    },
    external_warehouse: {
      es: "Stock almacén externo",
      en: "External warehouse stock",
    },
    no_stock: {
      es: "Sin stock",
      en: "No stock",
    },
  };

export function normalizeTmeProductStatus(
  raw: string,
): TmeProductStatusCode | null {
  const key = raw.trim().toUpperCase();
  if (!key) return null;
  if (key in tmeProductStatusDescriptions) {
    return key as TmeProductStatusCode;
  }
  return STATUS_ALIASES[key] ?? null;
}

export function normalizeTmeProductStatuses(
  statuses: readonly string[] | undefined | null,
): TmeProductStatusCode[] {
  const out: TmeProductStatusCode[] = [];
  const seen = new Set<TmeProductStatusCode>();
  for (const raw of statuses ?? []) {
    const code = normalizeTmeProductStatus(raw);
    if (!code || seen.has(code)) continue;
    seen.add(code);
    out.push(code);
  }
  return out;
}

export function isExternalWarehouseStatus(
  statuses: readonly string[] | undefined | null,
): boolean {
  return normalizeTmeProductStatuses(statuses).includes("EXTERNAL_WAREHOUSE");
}

export function getTmeStockType(
  statuses: readonly string[] | undefined | null,
  stockQuantity: number | null | undefined,
): TmeStockType {
  if (isExternalWarehouseStatus(statuses)) return "external_warehouse";
  if ((stockQuantity ?? 0) > 0) return "tme_warehouse";
  return "no_stock";
}

export function getTmeStatusDescription(
  code: TmeProductStatusCode,
  locale: Locale,
): string {
  return tmeProductStatusDescriptions[code][locale];
}

export function getTmeStatusDescriptions(
  statuses: readonly string[] | undefined | null,
  locale: Locale,
): string[] {
  return normalizeTmeProductStatuses(statuses).map((code) =>
    getTmeStatusDescription(code, locale),
  );
}
