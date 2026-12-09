import type { EcShopProduct } from "@/data/ec-shop-types";
import { ecMirShopCatalog } from "@/data/ec-shop-mir-catalog";
import { ecUrShopCatalog } from "@/data/ec-shop-ur-catalog";

export const ecShopCatalog: readonly EcShopProduct[] = [
  ...ecUrShopCatalog,
  ...ecMirShopCatalog,
];

export const ecShopBrands = [
  ...new Set(ecShopCatalog.map((p) => p.brand)),
].sort((a, b) => a.localeCompare(b));
