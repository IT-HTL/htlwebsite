import type { EcShopProduct, EcStockStatus } from "@/data/ec-shop-types";
import {
  getTmeStockType,
  normalizeTmeProductStatuses,
} from "@/data/tme-product-status";
import type {
  TmeV2DataElement,
  TmeV2ParameterElement,
  TmeV2ParametersElement,
  TmeV2PriceElement,
  TmeV2SearchElement,
} from "@/lib/tme-api";

export const TME_PRODUCT_ID_PREFIX = "tme:";

export const TME_PRICE_SPEC_LABEL = {
  es: "Precio de referencia",
  en: "Reference price",
} as const;

export function tmeProductId(symbol: string): string {
  return `${TME_PRODUCT_ID_PREFIX}${symbol}`;
}

export function isTmeProductId(id: string): boolean {
  return id.startsWith(TME_PRODUCT_ID_PREFIX);
}

export function tmeSymbolFromId(id: string): string | null {
  if (!isTmeProductId(id)) return null;
  return id.slice(TME_PRODUCT_ID_PREFIX.length);
}

function toHttpsUrl(url?: string | null): string | undefined {
  if (!url) return undefined;
  if (url.startsWith("//")) return `https:${url}`;
  if (url.startsWith("http")) return url;
  return url;
}

function mapStock(amount: number | undefined): EcStockStatus {
  if (amount == null || amount <= 0) return "quote";
  if (amount < 10) return "low_stock";
  return "in_stock";
}

function toFiniteNumber(value: unknown): number | null {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : null;
}

/** Factor con el que la tienda convierte el precio neto de TME en el precio HTL. */
export const TME_LIST_PRICE_FACTOR = 1.45;

export function toListPrice(price: number): number {
  return Math.round(price * TME_LIST_PRICE_FACTOR * 100) / 100;
}

/**
 * Normaliza y ordena tramos de precio TME (cantidad ascendente).
 * El primer tramo es el precio unitario de catálogo para la compra mínima.
 */
function collectTiers(
  tiers: readonly TmeV2PriceElement[] | undefined,
  mapPrice: (price: number) => number,
): { amount: number; price: number }[] {
  if (!tiers?.length) return [];

  const normalized = tiers
    .map((tier) => {
      const amount = toFiniteNumber(tier.amount);
      const price = toFiniteNumber(tier.price);
      if (amount == null || amount <= 0 || price == null) return null;
      return { amount, price: mapPrice(price) };
    })
    .filter((tier): tier is { amount: number; price: number } => tier != null);

  normalized.sort((a, b) => a.amount - b.amount);

  const unique: { amount: number; price: number }[] = [];
  for (const tier of normalized) {
    if (unique.some((item) => item.amount === tier.amount)) continue;
    unique.push(tier);
  }
  return unique;
}

export function normalizeTmePriceTiers(
  tiers: readonly TmeV2PriceElement[] | undefined,
): { amount: number; price: number }[] {
  return collectTiers(tiers, toListPrice);
}

/** Tramos con el precio neto que devuelve TME, antes del factor de lista HTL. */
export function normalizeTmeSourcePriceTiers(
  tiers: readonly TmeV2PriceElement[] | undefined,
): { amount: number; price: number }[] {
  return collectTiers(tiers, (price) => price);
}

export function pickTierPrice(
  tiers: readonly { amount: number; price: number }[] | undefined,
  quantity: number,
  fallback?: number | null,
): number | null {
  if (!tiers?.length) return fallback ?? null;
  const qty = Math.max(1, quantity);
  let price = tiers[0]?.price ?? fallback ?? null;
  for (const tier of tiers) {
    if (qty >= tier.amount) price = tier.price;
  }
  return price;
}

/**
 * Precio unitario de catálogo: tramo vigente para la cantidad mínima (MOQ).
 * Si no hay MOQ, se usa el primer tramo (menor cantidad).
 */
export function resolveTmeCatalogUnitPrice(
  tiers: readonly TmeV2PriceElement[] | undefined,
  quantity = 1,
): { amount: number; price: number } | null {
  const normalized = normalizeTmePriceTiers(tiers);
  if (!normalized.length) return null;

  const qty = Math.max(1, toFiniteNumber(quantity) ?? 1);
  let selected = normalized[0]!;
  for (const tier of normalized) {
    if (qty >= tier.amount) selected = tier;
  }
  return selected;
}

/** @deprecated Usar resolveTmeCatalogUnitPrice; se mantiene por compatibilidad. */
export function resolveTmeUnitPriceTier(
  tiers: readonly TmeV2PriceElement[] | undefined,
  quantity = 1,
): TmeV2PriceElement | null {
  const selected = resolveTmeCatalogUnitPrice(tiers, quantity);
  if (!selected) return null;
  return { amount: selected.amount, price: selected.price };
}

/** Formatea el monto de catálogo con 2 decimales (12.50, 64.00). */
export function formatTmePriceAmount(price: number): string {
  return price.toFixed(2);
}

export function formatTmeUnitPrice(
  price: number | null | undefined,
  currency: string,
): string | null {
  if (price == null || !Number.isFinite(price)) return null;
  return `${formatTmePriceAmount(price)} ${currency}`;
}

function isPriceSpecLabel(label: { es?: string; en?: string } | undefined) {
  if (!label) return false;
  return (
    label.es === TME_PRICE_SPEC_LABEL.es ||
    label.en === TME_PRICE_SPEC_LABEL.en ||
    label.es === "Precio TME" ||
    label.en === "TME price"
  );
}

function mapParametersToSpecs(
  parameters?: TmeV2ParametersElement,
): EcShopProduct["specs"] {
  const elements = parameters?.parameters?.elements ?? [];
  return elements.map((param: TmeV2ParameterElement) => {
    const name = (param.name ?? "Spec").trim() || "Spec";
    const value =
      param.values
        ?.map((v) => v.value)
        .filter((v): v is string => Boolean(v?.trim()))
        .join(", ") ?? "";
    return {
      // TME ya entrega el texto en el idioma solicitado; se copia a ambos
      // locales del modelo y el cliente vuelve a pedir al cambiar idioma.
      label: { es: name, en: name },
      value,
    };
  });
}

export function mapTmeSearchProductToEcShopProduct(
  product: TmeV2SearchElement,
  options?: {
    data?: TmeV2DataElement;
    currency?: string;
    parameters?: TmeV2ParametersElement;
  },
): EcShopProduct {
  const description = product.description?.trim() || product.symbol;
  const categoryName = product.category?.name?.trim() || "TME";
  const brand = product.manufacturer?.name?.trim() || "TME";
  const mpn = product.manufacturer_symbols?.[0] || product.symbol;
  const currency =
    options?.data?.prices?.currency?.trim() ||
    options?.currency ||
    "USD";
  const stockQty = options?.data?.stock_quantity;
  const minQty = Math.max(product.minimal_amount ?? 1, 1);
  const tmeSourcePriceTiers = normalizeTmeSourcePriceTiers(
    options?.data?.prices?.elements,
  );
  let sourceSelected = tmeSourcePriceTiers[0] ?? null;
  for (const tier of tmeSourcePriceTiers) {
    if (minQty >= tier.amount) sourceSelected = tier;
  }
  const tmeSourceUnitPrice = sourceSelected?.price ?? null;
  const tmePriceTiers = tmeSourcePriceTiers.map((tier) => ({
    amount: tier.amount,
    price: toListPrice(tier.price),
  }));
  const tmeUnitPrice =
    tmeSourceUnitPrice == null ? null : toListPrice(tmeSourceUnitPrice);
  const tmePriceBreakAmount = sourceSelected?.amount ?? null;
  const priceLabel = formatTmeUnitPrice(tmeUnitPrice, currency);
  const priceType = options?.data?.prices?.type?.toUpperCase() ?? null;
  const tmeStatuses = normalizeTmeProductStatuses(product.product_status);
  const tmeStockType = getTmeStockType(product.product_status, stockQty);

  const priceQtySuffix =
    tmePriceBreakAmount != null && tmePriceBreakAmount > 1
      ? {
          es: `${tmePriceBreakAmount}+ uds`,
          en: `${tmePriceBreakAmount}+ pcs`,
        }
      : { es: "1 ud", en: "1 pc" };

  const netSuffix =
    priceType === "GROSS"
      ? { es: "bruto", en: "gross" }
      : { es: "neto", en: "net" };

  const specs = [
    ...(priceLabel
      ? [
          {
            label: { ...TME_PRICE_SPEC_LABEL },
            value: {
              es: `${priceLabel} · ${netSuffix.es} (${priceQtySuffix.es})`,
              en: `${priceLabel} · ${netSuffix.en} (${priceQtySuffix.en})`,
            },
          },
        ]
      : []),
    {
      label: { es: "Categoría TME", en: "TME category" },
      value: categoryName,
    },
    {
      label: { es: "Cantidad mínima (MOQ)", en: "Minimum qty (MOQ)" },
      value: String(product.minimal_amount ?? 1),
    },
    {
      label: { es: "Múltiplos", en: "Multiples" },
      value: String(product.multiples ?? 1),
    },
    ...mapParametersToSpecs(options?.parameters),
  ] as EcShopProduct["specs"];

  const photo =
    product.assets?.primary_photo?.prime ||
    product.assets?.primary_photo?.thumbnail;

  return {
    id: tmeProductId(product.symbol),
    sku: product.symbol,
    mpn,
    brand,
    name: { es: description, en: description },
    summary: {
      es: `${categoryName} · Catálogo TME`,
      en: `${categoryName} · TME catalog`,
    },
    category: "automation",
    stock: mapStock(stockQty),
    stockQuantity: stockQty ?? null,
    leadTimeDays: null,
    minQty,
    unit: {
      es:
        product.unit?.short_name ||
        product.unit?.singular_translation ||
        "pza",
      en:
        product.unit?.short_name ||
        product.unit?.singular_translation ||
        "pcs",
    },
    specs,
    tags: ["TME", categoryName, brand],
    imageSrc: toHttpsUrl(photo),
    tmeSource: true,
    tmeStatuses,
    tmeStockType,
    tmeUnitPrice,
    tmeCurrency: currency,
    tmePriceType: priceType,
    tmePriceBreakAmount,
    tmePriceTiers,
    tmeSourceUnitPrice,
    tmeSourcePriceTiers,
  };
}

/** Fusiona specs técnicas ricas con el precio fresco del producto entrante. */
export function mergeTmeProductSpecs(
  existingSpecs: EcShopProduct["specs"] | undefined,
  incoming: EcShopProduct,
): EcShopProduct["specs"] {
  // Preferir el payload entrante cuando trae igual o más filas (idioma / ficha rica).
  // Si la búsqueda trae menos specs, conservar las técnicas previas y refrescar precio.
  const base =
    (incoming.specs?.length ?? 0) >= (existingSpecs?.length ?? 0)
      ? [...incoming.specs]
      : [...(existingSpecs ?? [])];

  const withoutPrice = base.filter((spec) => !isPriceSpecLabel(spec.label));
  const freshPrice = incoming.specs.find((spec) =>
    isPriceSpecLabel(spec.label),
  );

  if (freshPrice) return [freshPrice, ...withoutPrice];

  if (incoming.tmeUnitPrice != null && incoming.tmeCurrency) {
    const label = formatTmeUnitPrice(
      incoming.tmeUnitPrice,
      incoming.tmeCurrency,
    );
    if (label) {
      const qtyEs =
        incoming.tmePriceBreakAmount != null &&
        incoming.tmePriceBreakAmount > 1
          ? `${incoming.tmePriceBreakAmount}+ uds`
          : "1 ud";
      const qtyEn =
        incoming.tmePriceBreakAmount != null &&
        incoming.tmePriceBreakAmount > 1
          ? `${incoming.tmePriceBreakAmount}+ pcs`
          : "1 pc";
      const netEs =
        incoming.tmePriceType === "GROSS" ? "bruto" : "neto";
      const netEn =
        incoming.tmePriceType === "GROSS" ? "gross" : "net";
      return [
        {
          label: { ...TME_PRICE_SPEC_LABEL },
          value: {
            es: `${label} · ${netEs} (${qtyEs})`,
            en: `${label} · ${netEn} (${qtyEn})`,
          },
        },
        ...withoutPrice,
      ];
    }
  }

  return withoutPrice;
}
