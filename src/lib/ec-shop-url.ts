import { ecPagePaths } from "@/data/electronic-components-page-content";

/** URL de tienda que abre la ficha del producto (`?product=`). */
export function shopProductHref(productId: string): string {
  const base = ecPagePaths.shopPlaceholder;
  const params = new URLSearchParams({ product: productId });
  return `${base}?${params.toString()}`;
}
