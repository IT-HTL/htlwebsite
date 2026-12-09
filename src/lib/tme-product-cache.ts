import type { EcShopProduct } from "@/data/ec-shop-types";
import { mergeTmeProductSpecs } from "@/lib/tme-mapper";

const tmeProductCache = new Map<string, EcShopProduct>();

/**
 * Conserva parámetros técnicos ya cargados, pero siempre refresca
 * precio, stock y estados comerciales del producto entrante.
 */
export function registerTmeProducts(products: EcShopProduct[]): void {
  for (const product of products) {
    const existing = tmeProductCache.get(product.id);
    if (!existing) {
      tmeProductCache.set(product.id, product);
      continue;
    }

    tmeProductCache.set(product.id, {
      ...existing,
      ...product,
      // Textos localizados: siempre del payload más reciente (idioma activo).
      name: product.name,
      summary: product.summary,
      unit: product.unit,
      specs: mergeTmeProductSpecs(existing.specs, product),
      specSections: product.specSections ?? existing.specSections,
      applications: product.applications ?? existing.applications,
      advantages: product.advantages ?? existing.advantages,
      // Campos vivos: siempre del payload más reciente
      stock: product.stock,
      stockQuantity: product.stockQuantity,
      tmeUnitPrice: product.tmeUnitPrice,
      tmeCurrency: product.tmeCurrency,
      tmePriceType: product.tmePriceType,
      tmePriceBreakAmount: product.tmePriceBreakAmount,
      tmePriceTiers: product.tmePriceTiers,
      tmeSourceUnitPrice: product.tmeSourceUnitPrice,
      tmeSourcePriceTiers: product.tmeSourcePriceTiers,
      tmeStatuses: product.tmeStatuses,
      tmeStockType: product.tmeStockType,
      minQty: product.minQty,
    });
  }
}

export function getTmeCachedProduct(id: string): EcShopProduct | undefined {
  return tmeProductCache.get(id);
}

export function clearTmeProductCache(): void {
  tmeProductCache.clear();
}
