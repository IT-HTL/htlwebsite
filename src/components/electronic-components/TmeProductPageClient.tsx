/**
 * Ficha de producto TME (sin hero): info, precios, specs, similares + CTA landing.
 */

"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ChevronDown,
  Minus,
  Package,
  Plus,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { WishlistHeartButton } from "@/components/account/WishlistHeartButton";
import { TmeAllianceClosingCta } from "@/components/electronic-components/TmeAllianceClosingCta";
import { TmeSearchLoading } from "@/components/electronic-components/TmeSearchLoading";
import { ManufacturerBrandRow } from "@/components/electronic-components/shop/ManufacturerBrandRow";
import { ShopProductActions } from "@/components/electronic-components/shop/ShopProductActions";
import { ShopProductCard } from "@/components/electronic-components/shop/ShopProductCard";
import { TmeImportLeadNote } from "@/components/electronic-components/shop/TmeImportLeadNote";
import { useLanguage } from "@/contexts/language-context";
import { ecShopCopy } from "@/data/ec-shop-content";
import type { EcShopProduct, EcShopSpecSection } from "@/data/ec-shop-types";
import type { Locale } from "@/data/navigation";
import { tmeLandingCopy, tmeLandingPaths } from "@/data/tme-landing-content";
import {
  getTmeStatusDescription,
  tmeStockTypeLabels,
} from "@/data/tme-product-status";
import { tmeShopCopy } from "@/data/tme-shop-content";
import { useRememberShopBrowse } from "@/hooks/use-remember-shop-browse";
import {
  ecSpecRowKey,
  localizedSpecValue,
} from "@/lib/ec-shop-utils";
import { formatTmeUnitPrice, tmeSymbolFromId } from "@/lib/tme-mapper";
import { tmeProductHref } from "@/lib/tme-product-routes";
import { registerTmeProducts } from "@/lib/tme-product-cache";

const easOut = [0.22, 1, 0.36, 1] as const;

type CategoryOption = {
  id: number;
  name: string;
  productsCount?: number;
};

function uniqueCategoriesById(list: CategoryOption[]): CategoryOption[] {
  const seen = new Set<number>();
  const out: CategoryOption[] = [];
  for (const category of list) {
    if (seen.has(category.id)) continue;
    seen.add(category.id);
    out.push(category);
  }
  return out;
}

function buildCategoryCatalogHref(brandQuery: string, categoryId: number) {
  const params = new URLSearchParams();
  if (brandQuery.trim()) params.set("q", brandQuery.trim());
  params.set("category", String(categoryId));
  return `${tmeLandingPaths.catalog}?${params.toString()}`;
}

function unitPriceForQty(product: EcShopProduct, qty: number): number | null {
  const tiers = product.tmePriceTiers;
  if (!tiers?.length) return product.tmeUnitPrice ?? null;
  let price = tiers[0]?.price ?? product.tmeUnitPrice ?? null;
  for (const tier of tiers) {
    if (qty >= tier.amount) price = tier.price;
  }
  return price;
}

function CollapsibleSpecSection({
  section,
  locale,
}: {
  section: EcShopSpecSection;
  locale: Locale;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="overflow-hidden rounded-xl border border-onSurface/10 bg-onSurface/[0.03]">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-3 px-3.5 py-3 text-left sm:px-4"
      >
        <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent-glow">
          {section.title[locale]}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-steel transition ${open ? "rotate-180" : ""}`}
          aria-hidden
        />
      </button>
      {open && (
        <dl className="grid gap-2 border-t border-onSurface/8 px-3.5 pb-3.5 pt-2 sm:grid-cols-2 sm:px-4 sm:pb-4">
          {section.specs.map((s, i) => (
            <div key={ecSpecRowKey(s, i)}>
              <dt className="text-[10px] uppercase tracking-wider text-steel">
                {s.label[locale]}
              </dt>
              <dd className="text-sm text-frost">
                {localizedSpecValue(s.value, locale)}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

type Props = {
  symbol: string;
};

export function TmeProductPageClient({ symbol }: Props) {
  const { locale } = useLanguage();
  const L: Locale = locale === "es" ? "es" : "en";
  const reduceMotion = useReducedMotion();
  const router = useRouter();
  const pageHref = tmeProductHref(symbol);

  useRememberShopBrowse({
    href: pageHref,
    kind: "tme-product",
    labelEs: "ficha TME",
    labelEn: "TME product",
  });

  const [product, setProduct] = useState<EcShopProduct | null>(null);
  const [related, setRelated] = useState<EcShopProduct[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [relatedLoading, setRelatedLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [configured, setConfigured] = useState(true);
  const [qty, setQty] = useState(1);

  const loadBrandContext = useCallback(
    async (brand: string, excludeId: string) => {
      const trimmed = brand.trim();
      if (trimmed.length < 2) {
        setRelated([]);
        setCategories([]);
        return;
      }
      setRelatedLoading(true);
      try {
        const params = new URLSearchParams({
          q: trimmed,
          page: "1",
          lang: L,
        });
        const response = await fetch(`/api/tme/search?${params.toString()}`);
        const data = (await response.json()) as {
          products?: EcShopProduct[];
          categories?: CategoryOption[];
          manufacturer?: { name?: string } | null;
        };
        if (!response.ok) {
          setRelated([]);
          setCategories([]);
          return;
        }
        const next = (data.products ?? [])
          .filter((p) => p.id !== excludeId)
          .slice(0, 8);
        registerTmeProducts(next);
        setRelated(next);
        setCategories(uniqueCategoriesById(data.categories ?? []));
      } catch {
        setRelated([]);
        setCategories([]);
      } finally {
        setRelatedLoading(false);
      }
    },
    [L],
  );

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      setLoading(true);
      setError(null);
      setProduct(null);
      setRelated([]);
      setCategories([]);
      try {
        const params = new URLSearchParams({ symbol, lang: L });
        const response = await fetch(`/api/tme/product?${params.toString()}`, {
          cache: "no-store",
        });
        const data = (await response.json()) as {
          configured?: boolean;
          error?: string;
          product?: EcShopProduct;
        };

        if (cancelled) return;

        if (response.status === 503) {
          setConfigured(false);
          setError(data.error ?? tmeShopCopy.notConfigured[L]);
          return;
        }

        setConfigured(true);

        if (!response.ok || !data.product) {
          // Fallback: búsqueda por símbolo y tomar el primer hit exacto / primero
          const searchParams = new URLSearchParams({
            q: symbol,
            page: "1",
            lang: L,
          });
          const searchRes = await fetch(
            `/api/tme/search?${searchParams.toString()}`,
          );
          const searchData = (await searchRes.json()) as {
            products?: EcShopProduct[];
            error?: string;
          };
          if (cancelled) return;

          const candidates = searchData.products ?? [];
          const exact =
            candidates.find(
              (p) =>
                p.sku.toLowerCase() === symbol.toLowerCase() ||
                p.mpn.toLowerCase() === symbol.toLowerCase() ||
                tmeSymbolFromId(p.id)?.toLowerCase() === symbol.toLowerCase(),
            ) ?? candidates[0];

          if (!exact) {
            setError(data.error ?? tmeShopCopy.apiError[L]);
            return;
          }

          registerTmeProducts([exact]);
          setProduct(exact);
          setQty(Math.max(1, exact.minQty || 1));
          void loadBrandContext(exact.brand, exact.id);
          return;
        }

        registerTmeProducts([data.product]);
        setProduct(data.product);
        setQty(Math.max(1, data.product.minQty || 1));
        void loadBrandContext(data.product.brand, data.product.id);
      } catch {
        if (!cancelled) setError(tmeShopCopy.apiError[L]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [symbol, L, loadBrandContext]);

  const moq = Math.max(1, product?.minQty || 1);
  const unitPrice = product ? unitPriceForQty(product, qty) : null;
  const currency = product?.tmeCurrency ?? "USD";
  const lineTotal =
    unitPrice != null ? Number((unitPrice * qty).toFixed(2)) : null;
  const tiers = product?.tmePriceTiers?.slice(0, 6) ?? [];
  const imageIsRemote = Boolean(product?.imageSrc?.startsWith("http"));

  const bumpQty = (delta: number) => {
    const step = Math.max(1, product?.minQty || 1);
    setQty((current) => Math.max(step, current + delta * step));
  };

  const stockLabel = product
    ? product.stockQuantity != null
      ? `${product.stockQuantity.toLocaleString(
          L === "es" ? "es-MX" : "en-US",
        )} · ${ecShopCopy.stock[product.stock][L]}`
      : ecShopCopy.stock[product.stock][L]
    : "";

  return (
    <div className="tme-accent-scope min-w-0 flex-1">
      <main className="relative min-h-[calc(100dvh-4rem)]">
        <div className="relative mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
          <nav className="mb-5 flex flex-wrap items-center gap-2 text-xs text-steel sm:mb-7 sm:text-sm">
            <Link
              href={tmeLandingPaths.page}
              className="inline-flex items-center gap-1.5 font-semibold text-frost transition hover:text-accent-glow"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
              {L === "es" ? "Landing TME" : "TME landing"}
            </Link>
            <span aria-hidden className="text-steel/50">
              /
            </span>
            <Link
              href={tmeLandingPaths.catalog}
              className="transition hover:text-accent-glow"
            >
              {L === "es" ? "Catálogo" : "Catalog"}
            </Link>
            <span aria-hidden className="text-steel/50">
              /
            </span>
            <span className="truncate font-mono text-accent-glow">{symbol}</span>
          </nav>

          {loading ? (
            <div className="flex min-h-[40vh] items-center justify-center py-16">
              <TmeSearchLoading label={tmeShopCopy.loading[L]} />
            </div>
          ) : !product ? (
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: easOut }}
              className="rounded-2xl border border-dashed border-onSurface/14 bg-graphite/40 px-5 py-14 text-center sm:px-8"
            >
              <Package className="mx-auto h-10 w-10 text-steel/60" />
              <h1 className="mt-4 font-display text-xl font-semibold text-heading sm:text-2xl">
                {!configured
                  ? tmeLandingCopy.emptyErrorTitle[L]
                  : tmeLandingCopy.emptyNoMatchTitle[L]}
              </h1>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-steel">
                {error ?? tmeLandingCopy.emptyNoMatchBody[L]}
              </p>
              <div className="mt-6 flex flex-col items-stretch justify-center gap-2 sm:flex-row sm:items-center">
                <Link
                  href={`${tmeLandingPaths.page}?q=${encodeURIComponent(symbol)}`}
                  className="inline-flex min-h-11 items-center justify-center rounded-full bg-accent px-5 text-sm font-bold text-void shadow-accent-glow transition hover:bg-accent-glow"
                >
                  {tmeLandingCopy.emptyErrorRetry[L]}
                </Link>
                <Link
                  href={tmeLandingPaths.catalog}
                  className="inline-flex min-h-11 items-center justify-center rounded-full border border-onSurface/12 bg-onSurface/[0.04] px-5 text-sm font-semibold text-frost transition hover:border-accent/35 hover:text-accent-glow"
                >
                  {tmeLandingCopy.exploreMore[L]}
                </Link>
              </div>
            </motion.div>
          ) : (
            <div className="space-y-10 sm:space-y-12">
              <motion.article
                initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: easOut }}
                className="overflow-hidden rounded-2xl border border-onSurface/10 bg-graphite shadow-[0_18px_50px_rgba(15,21,32,0.06)]"
              >
                <div className="border-b border-onSurface/10 bg-graphite px-4 py-3 sm:px-5">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-accent-glow">
                    {tmeLandingCopy.specsPanelTitle[L]}
                  </p>
                  <p className="mt-1 truncate text-sm font-semibold text-heading">
                    {tmeLandingCopy.resultForLabel[L](product.mpn || symbol)}
                  </p>
                </div>

                <div className="grid gap-0 lg:grid-cols-[minmax(0,1.15fr)_minmax(16rem,0.85fr)]">
                  <div className="min-w-0 space-y-4 p-4 sm:p-5 lg:p-6">
                    <div>
                      <ManufacturerBrandRow brand={product.brand} size="md" />
                      <h1 className="mt-2 break-words font-display text-xl font-semibold text-heading sm:text-2xl md:text-3xl">
                        {product.name[L]}
                      </h1>
                      <p className="mt-2 text-sm leading-relaxed text-steel sm:text-[15px]">
                        {product.summary[L]}
                      </p>
                      <dl className="mt-3 grid gap-2 font-mono text-[11px] text-steel sm:grid-cols-2">
                        <div className="min-w-0">
                          <dt className="uppercase tracking-wider opacity-70">
                            MPN
                          </dt>
                          <dd className="mt-0.5 break-all text-frost">
                            {product.mpn}
                          </dd>
                        </div>
                        <div className="min-w-0">
                          <dt className="uppercase tracking-wider opacity-70">
                            SKU
                          </dt>
                          <dd className="mt-0.5 break-all text-frost">
                            {product.sku}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    <div className="grid grid-cols-3 gap-2 rounded-xl border border-onSurface/10 bg-void/40 p-3 sm:gap-3 sm:p-3.5">
                      <div className="min-w-0">
                        <p className="font-mono text-[9px] font-semibold uppercase tracking-wider text-steel">
                          {tmeLandingCopy.factsStockLabel[L]}
                        </p>
                        <p
                          className={`mt-1 truncate text-xs font-semibold sm:text-sm ${
                            product.stock === "in_stock"
                              ? "text-success"
                              : product.stock === "low_stock"
                                ? "text-ember"
                                : "text-accent-glow"
                          }`}
                        >
                          {stockLabel}
                        </p>
                      </div>
                      <div className="min-w-0 border-l border-onSurface/10 pl-2 sm:pl-3">
                        <p className="font-mono text-[9px] font-semibold uppercase tracking-wider text-steel">
                          {tmeLandingCopy.factsMoqLabel[L]}
                        </p>
                        <p className="mt-1 text-xs font-semibold text-heading sm:text-sm">
                          {moq}
                        </p>
                      </div>
                      <div className="min-w-0 border-l border-onSurface/10 pl-2 sm:pl-3">
                        <p className="font-mono text-[9px] font-semibold uppercase tracking-wider text-steel">
                          {tmeShopCopy.priceLabel[L]}
                        </p>
                        <p className="mt-1 truncate text-xs font-semibold text-heading sm:text-sm">
                          {unitPrice != null
                            ? formatTmeUnitPrice(unitPrice, currency)
                            : "—"}
                        </p>
                      </div>
                    </div>

                    {product.tmeStockType ? (
                      <span className="inline-flex rounded-full border border-onSurface/15 bg-onSurface/5 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wide text-frost">
                        {tmeStockTypeLabels[product.tmeStockType][L]}
                      </span>
                    ) : null}

                    <div className="rounded-xl border border-onSurface/10 bg-graphite p-3.5 shadow-[0_10px_28px_rgba(15,21,32,0.05)] sm:p-4">
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent-glow">
                        {tmeShopCopy.priceLabel[L]}
                      </p>
                      {unitPrice != null ? (
                        <p className="mt-1 font-display text-2xl font-semibold text-heading sm:text-3xl">
                          {formatTmeUnitPrice(unitPrice, currency)}
                        </p>
                      ) : (
                        <p className="mt-1 text-sm text-steel">
                          {tmeShopCopy.priceUnavailable[L]}
                        </p>
                      )}
                      <p className="mt-0.5 text-xs text-steel">
                        {tmeShopCopy.pricePerUnit[L]}
                      </p>
                      <p className="mt-3 text-xs leading-relaxed text-steel">
                        {tmeLandingCopy.priceDdpNote[L]}
                      </p>

                      {tiers.length > 1 ? (
                        <div className="mt-3 overflow-hidden rounded-lg border border-onSurface/10">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-onSurface/[0.04] font-mono text-[10px] uppercase tracking-wider text-steel">
                              <tr>
                                <th className="px-3 py-2 font-semibold">
                                  {tmeShopCopy.priceTierQty[L]}
                                </th>
                                <th className="px-3 py-2 font-semibold">
                                  {tmeShopCopy.priceTierUnit[L]}
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {tiers.map((tier) => (
                                <tr
                                  key={tier.amount}
                                  className="border-t border-onSurface/8 text-frost"
                                >
                                  <td className="px-3 py-2">{tier.amount}+</td>
                                  <td className="px-3 py-2 font-semibold text-heading">
                                    {formatTmeUnitPrice(tier.price, currency)}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : null}
                    </div>

                    {(product.tmeStatuses?.length ?? 0) > 0 ? (
                      <div className="rounded-xl border border-onSurface/10 bg-onSurface/3 p-4">
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent-glow">
                          {tmeShopCopy.productStatusLabel[L]}
                        </p>
                        <ul className="mt-2.5 space-y-2">
                          {product.tmeStatuses!.map((code) => (
                            <li
                              key={code}
                              className="text-sm leading-snug text-steel"
                            >
                              {getTmeStatusDescription(code, L)}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </div>

                  <div className="flex flex-col border-t border-onSurface/10 bg-void/25 p-4 sm:p-5 lg:border-l lg:border-t-0 lg:p-6">
                    <div className="relative mx-auto aspect-square w-full max-w-[280px] overflow-hidden rounded-2xl border border-onSurface/10 bg-gradient-to-b from-night/80 to-void/50 lg:max-w-none">
                      {product.imageSrc ? (
                        <Image
                          src={product.imageSrc}
                          alt={product.name[L]}
                          fill
                          priority
                          unoptimized={imageIsRemote}
                          className="object-contain p-5"
                          sizes="(max-width: 1024px) 70vw, 320px"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-accent-glow/70">
                          <Package className="h-16 w-16" strokeWidth={1.25} />
                        </div>
                      )}
                      <WishlistHeartButton
                        className="absolute bottom-3 left-3 z-10"
                        size="sm"
                        product={{
                          source: "tme",
                          productId: product.id,
                          name: product.name[L],
                          sku: product.sku,
                          brand: product.brand,
                          image: product.imageSrc,
                          mpn: product.mpn,
                          url: pageHref,
                        }}
                      />
                    </div>

                    <div className="mt-5 space-y-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => bumpQty(-1)}
                          className="flex h-11 w-11 items-center justify-center rounded-xl border border-onSurface/12 bg-onSurface/4 text-frost transition hover:border-accent/35 hover:bg-accent/10"
                          aria-label={
                            L === "es" ? "Disminuir cantidad" : "Decrease qty"
                          }
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <input
                          type="number"
                          min={moq}
                          value={qty}
                          onChange={(e) => {
                            const next = Number(e.target.value);
                            if (!Number.isFinite(next)) return;
                            setQty(Math.max(moq, Math.floor(next)));
                          }}
                          className="h-11 min-w-0 flex-1 rounded-xl border border-onSurface/12 bg-void/50 text-center font-display text-base font-semibold text-heading focus:border-accent/40 focus:outline-none focus:ring-1 focus:ring-accent/25"
                        />
                        <button
                          type="button"
                          onClick={() => bumpQty(1)}
                          className="flex h-11 w-11 items-center justify-center rounded-xl border border-onSurface/12 bg-onSurface/4 text-frost transition hover:border-accent/35 hover:bg-accent/10"
                          aria-label={
                            L === "es" ? "Aumentar cantidad" : "Increase qty"
                          }
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="text-center text-xs text-steel">
                        {tmeLandingCopy.multiplicityLabel[L](moq)}
                      </p>
                      <ShopProductActions
                        product={product}
                        size="sheet"
                        qty={qty}
                        hideQuote
                        addLabel={tmeLandingCopy.ctaAddToQuoteList[L]}
                        className="pt-1"
                      />
                      {lineTotal != null ? (
                        <p className="text-center text-sm text-steel">
                          {tmeLandingCopy.cartTotalLabel[L]}:{" "}
                          <span className="font-semibold text-heading">
                            {formatTmeUnitPrice(lineTotal, currency)}
                          </span>
                        </p>
                      ) : null}
                      <TmeImportLeadNote
                        className="w-full"
                        stockQuantity={product.stockQuantity}
                      />
                    </div>
                  </div>
                </div>
              </motion.article>

              {(categories.length > 0 || relatedLoading) && (
                <section
                  aria-labelledby="tme-product-categories-heading"
                  className="space-y-4"
                >
                  <div>
                    <h2
                      id="tme-product-categories-heading"
                      className="font-display text-lg font-semibold text-heading sm:text-xl"
                    >
                      {tmeLandingCopy.manufacturerCategoriesTitle[L]}
                    </h2>
                    <p className="mt-1 text-sm text-steel">
                      {tmeLandingCopy.manufacturerCategoriesLead[L]}
                      {product.brand ? ` · ${product.brand}` : ""}
                    </p>
                  </div>
                  {categories.length > 0 ? (
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                      {uniqueCategoriesById(categories)
                        .slice(0, 12)
                        .map((category) => (
                          <Link
                            key={`${category.id}-${category.name}`}
                            href={buildCategoryCatalogHref(
                              product.brand,
                              category.id,
                            )}
                            className="group rounded-2xl border border-onSurface/10 bg-graphite/40 px-4 py-3.5 shadow-glass backdrop-blur-md transition hover:-translate-y-0.5 hover:border-accent/35 hover:bg-graphite/55"
                          >
                            <p className="font-display text-sm font-semibold uppercase tracking-wide text-accent-glow transition group-hover:text-heading">
                              {category.name}
                              {category.productsCount != null
                                ? ` (${category.productsCount.toLocaleString(
                                    L === "es" ? "es-MX" : "en-US",
                                  )})`
                                : ""}
                            </p>
                            <p className="mt-1 text-xs text-steel">
                              {product.brand || category.name}
                            </p>
                          </Link>
                        ))}
                    </div>
                  ) : (
                    <p className="text-sm text-steel">{tmeShopCopy.loading[L]}</p>
                  )}
                </section>
              )}

              {(product.specs.length > 0 ||
                (product.specSections?.length ?? 0) > 0) && (
                <section aria-labelledby="tme-product-specs-heading">
                  <h2
                    id="tme-product-specs-heading"
                    className="font-display text-lg font-semibold text-heading sm:text-xl"
                  >
                    {ecShopCopy.specs[L]}
                  </h2>
                  <div className="mt-4 space-y-3">
                    {product.specs.length > 0 ? (
                      <dl className="grid gap-3 rounded-2xl border border-onSurface/10 bg-graphite/45 p-4 shadow-glass sm:grid-cols-2 sm:p-5">
                        {product.specs.map((s, i) => (
                          <div key={ecSpecRowKey(s, i)}>
                            <dt className="text-[10px] uppercase tracking-wider text-steel">
                              {s.label[L]}
                            </dt>
                            <dd className="mt-0.5 text-sm text-frost">
                              {localizedSpecValue(s.value, L)}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    ) : null}
                    {product.specSections?.map((section) => (
                      <CollapsibleSpecSection
                        key={section.id}
                        section={section}
                        locale={L}
                      />
                    ))}
                  </div>
                </section>
              )}

              <section aria-labelledby="tme-product-related-heading">
                <h2
                  id="tme-product-related-heading"
                  className="font-display text-lg font-semibold text-heading sm:text-xl"
                >
                  {L === "es" ? "Productos similares" : "Similar products"}
                </h2>
                <p className="mt-1 text-sm text-steel">
                  {L === "es"
                    ? `Más opciones de ${product.brand} en el catálogo TME.`
                    : `More ${product.brand} options in the TME catalog.`}
                </p>

                {relatedLoading ? (
                  <div className="mt-6 flex justify-center py-10">
                    <TmeSearchLoading label={tmeShopCopy.loading[L]} />
                  </div>
                ) : related.length === 0 ? (
                  <p className="mt-6 text-sm text-steel">
                    {L === "es"
                      ? "No hay productos relacionados disponibles ahora."
                      : "No related products available right now."}
                  </p>
                ) : (
                  <div className="mt-6 grid auto-rows-fr items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {related.map((item) => (
                      <ShopProductCard
                        key={item.id}
                        product={item}
                        detailsHref={tmeProductHref(
                          tmeSymbolFromId(item.id) ?? item.sku,
                        )}
                        onOpen={(id) => {
                          const sym = tmeSymbolFromId(id);
                          if (sym) router.push(tmeProductHref(sym));
                        }}
                        hideQuote
                        addLabel={tmeLandingCopy.ctaAddToQuoteList[L]}
                      />
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}
        </div>

        <TmeAllianceClosingCta />
      </main>
    </div>
  );
}
