"use client";

import { ArrowUpRight, Package } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { ManufacturerBrandRow } from "@/components/electronic-components/shop/ManufacturerBrandRow";
import { ShopProductActions } from "@/components/electronic-components/shop/ShopProductActions";
import { TmeImportLeadNote } from "@/components/electronic-components/shop/TmeImportLeadNote";
import { WishlistHeartButton } from "@/components/account/WishlistHeartButton";
import { useLanguage } from "@/contexts/language-context";
import { ecShopCopy, ecShopUrSeriesLabels } from "@/data/ec-shop-content";
import { tmeShopCopy } from "@/data/tme-shop-content";
import type { EcShopProduct } from "@/data/ec-shop-types";
import type { Locale } from "@/data/navigation";
import {
  getTmeStatusDescription,
  tmeStockTypeLabels,
} from "@/data/tme-product-status";
import { formatTmeUnitPrice } from "@/lib/tme-mapper";

function stockStyles(stock: EcShopProduct["stock"]) {
  switch (stock) {
    case "in_stock":
      return "border-success/35 bg-success/10 text-success";
    case "low_stock":
      return "border-ember/35 bg-ember/10 text-ember";
    case "backorder":
      return "border-onSurface/20 bg-onSurface/6 text-steel";
    default:
      return "border-accent/30 bg-accent/10 text-accent-glow";
  }
}

type Props = {
  product: EcShopProduct;
  onOpen: (id: string) => void;
  /**
   * Si se define, "Ver ficha" navega a esta URL (p. ej. catálogo TME con `q` y `product`).
   * El resto del card sigue usando `onOpen` (vista previa / selección).
   */
  detailsHref?: string;
  /**
   * En landings de fabricante TME, ocultar el CTA “Ver productos de…” (ya estás ahí).
   */
  showBrandLandingLink?: boolean;
  /** Solo “Agregar a lista” (catálogo / categorías TME). */
  hideQuote?: boolean;
  addLabel?: string;
};

export function ShopProductCard({
  product,
  onOpen,
  detailsHref,
  showBrandLandingLink = true,
  hideQuote = false,
  addLabel,
}: Props) {
  const { locale } = useLanguage();
  const L: Locale = locale === "es" ? "es" : "en";
  const imageIsRemote = Boolean(product.imageSrc?.startsWith("http"));
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-onSurface/10 bg-graphite/45 shadow-glass backdrop-blur-xl transition-colors hover:border-accent/30">
      <div className="relative aspect-[5/4] w-full overflow-hidden border-b border-onSurface/8 bg-gradient-to-b from-night/80 to-void/40">
        <button
          type="button"
          onClick={() => onOpen(product.id)}
          className="absolute inset-0 text-left"
          aria-label={product.name[L]}
        >
          {product.imageSrc ? (
            <Image
              src={product.imageSrc}
              alt={product.name[L]}
              fill
              unoptimized={imageIsRemote}
              className="object-contain p-4 transition-transform duration-500 group-hover:scale-[1.03]"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-accent-glow/70">
              <Package className="h-14 w-14" strokeWidth={1.25} />
            </div>
          )}
        </button>
        <div className="pointer-events-none absolute left-3 top-3 z-[1] flex flex-wrap gap-1.5">
          {product.tmeSource && (
            <span className="rounded-full border border-accent/40 bg-void/80 px-2.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wide text-accent-glow backdrop-blur-sm">
              {tmeShopCopy.tmeBadge[L]}
            </span>
          )}
          {product.urSeries && (
            <span className="rounded-full border border-accent/35 bg-void/80 px-2.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wide text-accent-glow backdrop-blur-sm">
              {ecShopUrSeriesLabels[product.urSeries][L]}
            </span>
          )}
          {product.mirLine && (
            <span className="rounded-full border border-accent/35 bg-void/80 px-2.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wide text-accent-glow backdrop-blur-sm">
              MiR
            </span>
          )}
        </div>
        <span
          className={`pointer-events-none absolute right-3 top-3 z-[1] rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide ${stockStyles(product.stock)}`}
        >
          {ecShopCopy.stock[product.stock][L]}
        </span>
        <WishlistHeartButton
          className="absolute bottom-3 right-3 z-10"
          size="sm"
          product={{
            source: product.tmeSource ? "tme" : "htl",
            productId: product.id,
            name: product.name[L],
            sku: product.sku,
            brand: product.brand,
            image: product.imageSrc,
            mpn: product.mpn,
            url: detailsHref,
          }}
        />
      </div>

      <div className="flex flex-1 flex-col p-4">
        <ManufacturerBrandRow
          brand={product.brand}
          size="sm"
          showProductsLink={showBrandLandingLink}
          className="min-h-[3.25rem]"
        />
        <button
          type="button"
          onClick={() => onOpen(product.id)}
          className="mt-2 flex flex-1 flex-col text-left"
        >
          <h3 className="line-clamp-3 min-h-[4.15rem] font-display text-base font-semibold leading-snug text-heading group-hover:text-accent-glow">
            {product.name[L]}
          </h3>
          <p className="mt-2 line-clamp-2 min-h-[2.85rem] text-sm leading-relaxed text-steel">
            {product.summary[L]}
          </p>

          <dl className="mt-3 grid grid-cols-2 gap-2 font-mono text-[10px] text-steel sm:text-[11px]">
            <div className="min-w-0">
              <dt className="uppercase tracking-wider opacity-70">
                {product.urSeries || product.mirLine
                  ? L === "es"
                    ? "Modelo"
                    : "Model"
                  : "MPN"}
              </dt>
              <dd className="mt-0.5 truncate text-frost">{product.mpn}</dd>
            </div>
            <div className="min-w-0">
              <dt className="uppercase tracking-wider opacity-70">SKU</dt>
              <dd className="mt-0.5 truncate text-frost">{product.sku}</dd>
            </div>
          </dl>

          {product.tmeSource && (
            <div className="mt-3">
              <p className="font-mono text-[9px] font-semibold uppercase tracking-wider text-steel/80">
                {tmeShopCopy.priceLabel[L]}
              </p>
              {product.tmeUnitPrice != null && product.tmeCurrency ? (
                <>
                  <p className="mt-0.5 font-display text-base font-semibold text-heading">
                    {formatTmeUnitPrice(
                      product.tmeUnitPrice,
                      product.tmeCurrency,
                    )}
                  </p>
                  <p className="text-[11px] text-steel">
                    {tmeShopCopy.pricePerUnit[L]}
                    {" · "}
                    {tmeShopCopy.priceForQty[L](
                      product.tmePriceBreakAmount ?? 1,
                    )}
                  </p>
                </>
              ) : (
                <p className="mt-0.5 text-sm text-steel">
                  {tmeShopCopy.priceUnavailable[L]}
                </p>
              )}
            </div>
          )}

          <div className="mt-3 min-h-[5.25rem] rounded-xl border border-onSurface/10 bg-onSurface/[0.03] px-3 py-2.5">
            <p className="font-mono text-[9px] font-semibold uppercase tracking-wider text-steel/80">
              {ecShopCopy.stockSection[L]}
            </p>
            <p className="mt-1 text-sm font-semibold text-heading">
              {product.stockQuantity != null
                ? ecShopCopy.stockUnits[L](product.stockQuantity)
                : ecShopCopy.stock[product.stock][L]}
            </p>
            {product.tmeSource && product.tmeStockType && (
              <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-steel">
                {tmeShopCopy.stockOriginLabel[L]}:{" "}
                <span className="text-frost">
                  {tmeStockTypeLabels[product.tmeStockType][L]}
                </span>
              </p>
            )}
            {product.leadTimeDays != null && (
              <p className="mt-1 text-xs text-steel">
                {ecShopCopy.leadDays[L](product.leadTimeDays)}
              </p>
            )}
          </div>

          {product.tmeSource && (product.tmeStatuses?.length ?? 0) > 0 && (
            <div className="mt-2.5">
              <p className="font-mono text-[9px] font-semibold uppercase tracking-wider text-steel/80">
                {tmeShopCopy.productStatusLabel[L]}
              </p>
              <ul className="mt-1 space-y-1">
                {product.tmeStatuses!.slice(0, 2).map((code) => (
                  <li
                    key={code}
                    className="line-clamp-2 text-[11px] leading-snug text-steel"
                  >
                    {getTmeStatusDescription(code, L)}
                  </li>
                ))}
                {product.tmeStatuses!.length > 2 && (
                  <li className="text-[10px] text-steel/80">
                    +{product.tmeStatuses!.length - 2}
                  </li>
                )}
              </ul>
            </div>
          )}
        </button>

        {product.tmeSource ? (
          <TmeImportLeadNote
            compact
            className="mt-4"
            stockQuantity={product.stockQuantity}
          />
        ) : (
          <div className="mt-auto" />
        )}

        {detailsHref ? (
          <Link
            href={detailsHref}
            className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-accent-glow transition hover:text-accent"
          >
            {ecShopCopy.viewDetails[L]}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => onOpen(product.id)}
            className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-accent-glow opacity-0 transition-opacity group-hover:opacity-100"
          >
            {ecShopCopy.viewDetails[L]}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="border-t border-onSurface/8 p-4 sm:px-5">
        <ShopProductActions
          product={product}
          size="card"
          hideQuote={hideQuote}
          addLabel={addLabel}
        />
      </div>
    </article>
  );
}
