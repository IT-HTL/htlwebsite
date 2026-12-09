"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Minus,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { WishlistHeartButton } from "@/components/account/WishlistHeartButton";
import { ManufacturerBrandRow } from "@/components/electronic-components/shop/ManufacturerBrandRow";
import { ShopProductActions } from "@/components/electronic-components/shop/ShopProductActions";
import { ShopProductCard } from "@/components/electronic-components/shop/ShopProductCard";
import { TmeImportLeadNote } from "@/components/electronic-components/shop/TmeImportLeadNote";
import { TmeSearchLoading } from "@/components/electronic-components/TmeSearchLoading";
import { useLanguage } from "@/contexts/language-context";
import { ecShopCopy } from "@/data/ec-shop-content";
import type { EcShopProduct, EcShopSpecSection } from "@/data/ec-shop-types";
import type { Locale } from "@/data/navigation";
import {
  getTmeStatusDescription,
  tmeStockTypeLabels,
} from "@/data/tme-product-status";
import { tmeLandingCopy, tmeLandingPaths } from "@/data/tme-landing-content";
import { tmeShopCopy } from "@/data/tme-shop-content";
import {
  getEcProductById,
  localizedSpecValue,
  ecSpecRowKey,
} from "@/lib/ec-shop-utils";
import { formatTmeUnitPrice, tmeSymbolFromId } from "@/lib/tme-mapper";
import {
  clearTmeProductCache,
  registerTmeProducts,
} from "@/lib/tme-product-cache";

const easOut = [0.22, 1, 0.36, 1] as const;

const exploreBtn =
  "group inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-accent/40 bg-accent px-5 py-3 text-center text-sm font-bold text-void shadow-accent-glow transition duration-300 hover:-translate-y-0.5 hover:bg-accent-glow sm:w-auto sm:min-w-[260px]";

type ManufacturerInfo = {
  id: number;
  name: string;
  productsCount: number | null;
};

type CategoryOption = {
  id: number;
  name: string;
  productsCount: number | null;
};

type SearchCtx = {
  query: string;
  setQuery: (value: string) => void;
  /** Ejecuta búsqueda (Enter o botón Buscar). */
  submitSearch: () => void;
  /** Fija el query y busca de inmediato (chips de ejemplo). */
  searchFor: (value: string) => void;
  /** Último término enviado a la API (para “Resultado para…”). */
  lastSearchQuery: string;
  loading: boolean;
  error: string | null;
  configured: boolean;
  products: EcShopProduct[];
  selectedId: string | null;
  detailProduct: EcShopProduct | null;
  detailLoading: boolean;
  manufacturer: ManufacturerInfo | null;
  categories: CategoryOption[];
  relatedProducts: EcShopProduct[];
  relatedLoading: boolean;
  statusMessage: string | null;
  resultsScrollToken: number;
  openCatalog: (productId: string) => void;
  catalogHref: (productId: string) => string;
  categoryCatalogHref: (categoryId: number) => string;
  selectRelated: (productId: string) => void;
  /** Hay una búsqueda activa: el input vive en la barra sticky, no en el hero. */
  searchPinned: boolean;
};

const TmeLandingSearchContext = createContext<SearchCtx | null>(null);

export function useTmeLandingSearch() {
  const ctx = useContext(TmeLandingSearchContext);
  if (!ctx) {
    throw new Error(
      "TmeLandingQuickSearch* debe usarse dentro de TmeLandingSearchProvider",
    );
  }
  return ctx;
}

function buildCatalogProductHref(query: string, productId: string) {
  const params = new URLSearchParams();
  const trimmed = query.trim();
  if (trimmed) params.set("q", trimmed);
  params.set("product", productId);
  return `${tmeLandingPaths.catalog}?${params.toString()}`;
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

/** TME a veces repite el mismo CategoryId; React exige keys únicas. */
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

export function TmeLandingSearchProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { locale } = useLanguage();
  const L: Locale = locale === "es" ? "es" : "en";
  const router = useRouter();
  const searchParams = useSearchParams();

  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [configured, setConfigured] = useState(true);
  const [products, setProducts] = useState<EcShopProduct[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detailProduct, setDetailProduct] = useState<EcShopProduct | null>(
    null,
  );
  const [detailLoading, setDetailLoading] = useState(false);
  const [manufacturer, setManufacturer] = useState<ManufacturerInfo | null>(
    null,
  );
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [relatedProducts, setRelatedProducts] = useState<EcShopProduct[]>([]);
  const [relatedLoading, setRelatedLoading] = useState(false);
  const [resultsScrollToken, setResultsScrollToken] = useState(0);
  const [lastSearchQuery, setLastSearchQuery] = useState("");
  const brandRequestRef = useRef(0);
  const urlBootstrappedQ = useRef<string | null>(null);

  const loadBrandContext = useCallback(
    async (brand: string, excludeProductId: string) => {
      const trimmed = brand.trim();
      const requestId = ++brandRequestRef.current;
      if (trimmed.length < 2) {
        setManufacturer(null);
        setCategories([]);
        setRelatedProducts([]);
        setRelatedLoading(false);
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
          manufacturer?: ManufacturerInfo | null;
          categories?: CategoryOption[];
          products?: EcShopProduct[];
        };
        if (requestId !== brandRequestRef.current) return;
        if (!response.ok) {
          setManufacturer(null);
          setCategories([]);
          setRelatedProducts([]);
          return;
        }

        const nextRelated = (data.products ?? [])
          .filter((p) => p.id !== excludeProductId)
          .slice(0, 12);
        registerTmeProducts(nextRelated);
        setManufacturer(data.manufacturer ?? null);
        setCategories(uniqueCategoriesById(data.categories ?? []));
        setRelatedProducts(nextRelated);
      } catch {
        if (requestId !== brandRequestRef.current) return;
        setManufacturer(null);
        setCategories([]);
        setRelatedProducts([]);
      } finally {
        if (requestId === brandRequestRef.current) {
          setRelatedLoading(false);
        }
      }
    },
    [L],
  );

  const loadDetail = useCallback(
    async (id: string) => {
      const symbol = tmeSymbolFromId(id);
      if (!symbol) return;

      const cached = getEcProductById(id);
      setSelectedId(id);
      if (cached) setDetailProduct(cached);
      setDetailLoading(true);
      try {
        const params = new URLSearchParams({ symbol, lang: L });
        const response = await fetch(`/api/tme/product?${params.toString()}`, {
          cache: "no-store",
        });
        const data = (await response.json()) as {
          product?: EcShopProduct;
        };
        if (response.ok && data.product) {
          registerTmeProducts([data.product]);
          const next =
            getEcProductById(data.product.id) ?? data.product;
          setDetailProduct(next);
          setSelectedId(next.id);
          void loadBrandContext(next.brand, next.id);
        }
      } finally {
        setDetailLoading(false);
      }
    },
    [L, loadBrandContext],
  );

  const runSearch = useCallback(
    async (searchQuery: string) => {
      const trimmed = searchQuery.trim();
      if (trimmed.length < 2) {
        // Conservar el último resultado (y el sticky search) hasta una búsqueda nueva.
        setError(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);
      setLastSearchQuery(trimmed);
      // Quitar ficha anterior de inmediato: el card pasa a estado de carga.
      setDetailProduct(null);
      setSelectedId(null);
      setResultsScrollToken((token) => token + 1);
      try {
        const params = new URLSearchParams({
          q: trimmed,
          page: "1",
          lang: L,
        });
        const response = await fetch(`/api/tme/search?${params.toString()}`);
        const data = (await response.json()) as {
          configured?: boolean;
          error?: string;
          products?: EcShopProduct[];
          manufacturer?: ManufacturerInfo | null;
          categories?: CategoryOption[];
        };

        if (response.status === 503) {
          setConfigured(false);
          setProducts([]);
          setManufacturer(null);
          setCategories([]);
          setRelatedProducts([]);
          setError(data.error ?? tmeShopCopy.notConfigured[L]);
          return;
        }

        setConfigured(true);
        if (!response.ok) {
          setProducts([]);
          setManufacturer(null);
          setCategories([]);
          setRelatedProducts([]);
          setError(data.error ?? tmeShopCopy.apiError[L]);
          return;
        }

        const next = data.products ?? [];
        registerTmeProducts(next);
        setProducts(next);
        if (data.manufacturer) {
          setManufacturer(data.manufacturer);
          setCategories(uniqueCategoriesById(data.categories ?? []));
        }
        if (next[0]) {
          void loadDetail(next[0].id);
          setResultsScrollToken((token) => token + 1);
        } else {
          setSelectedId(null);
          setDetailProduct(null);
          setRelatedProducts([]);
          if (!data.manufacturer) {
            setManufacturer(null);
            setCategories([]);
          }
        }
      } catch {
        setError(tmeShopCopy.apiError[L]);
      } finally {
        setLoading(false);
      }
    },
    [L, loadDetail],
  );

  const prevLocaleRef = useRef(L);
  useEffect(() => {
    if (prevLocaleRef.current === L) return;
    prevLocaleRef.current = L;
    clearTmeProductCache();
  }, [L]);

  const submitSearch = useCallback(() => {
    void runSearch(query);
  }, [query, runSearch]);

  const searchFor = useCallback(
    (value: string) => {
      setQuery(value);
      void runSearch(value);
    },
    [runSearch],
  );

  /** Carrito (u otros) → `/tme?q=MPN`: autocompletar y buscar. */
  useEffect(() => {
    const q = (searchParams.get("q") ?? "").trim();
    if (q.length < 2) return;
    if (urlBootstrappedQ.current === q) return;
    urlBootstrappedQ.current = q;
    setQuery(q);
    void runSearch(q);
  }, [searchParams, runSearch]);

  const statusMessage = useMemo(() => {
    if (!configured) return tmeShopCopy.notConfigured[L];
    if (error) return error;
    return null;
  }, [L, configured, error]);

  const catalogHref = useCallback(
    (productId: string) => buildCatalogProductHref(query, productId),
    [query],
  );

  const categoryCatalogHref = useCallback(
    (categoryId: number) =>
      buildCategoryCatalogHref(
        manufacturer?.name ?? detailProduct?.brand ?? query,
        categoryId,
      ),
    [manufacturer?.name, detailProduct?.brand, query],
  );

  const openCatalog = useCallback(
    (productId: string) => {
      router.push(catalogHref(productId));
    },
    [catalogHref, router],
  );

  const selectRelated = useCallback(
    (productId: string) => {
      void loadDetail(productId);
      setResultsScrollToken((token) => token + 1);
    },
    [loadDetail],
  );

  const value = useMemo(
    () => ({
      query,
      setQuery,
      submitSearch,
      searchFor,
      lastSearchQuery,
      loading,
      error,
      configured,
      products,
      selectedId,
      detailProduct,
      detailLoading,
      manufacturer,
      categories,
      relatedProducts,
      relatedLoading,
      statusMessage,
      resultsScrollToken,
      openCatalog,
      catalogHref,
      categoryCatalogHref,
      selectRelated,
      searchPinned:
        Boolean(detailProduct) ||
        products.length > 0 ||
        loading ||
        Boolean(error) ||
        Boolean(lastSearchQuery),
    }),
    [
      query,
      submitSearch,
      searchFor,
      lastSearchQuery,
      loading,
      error,
      configured,
      products,
      selectedId,
      detailProduct,
      detailLoading,
      manufacturer,
      categories,
      relatedProducts,
      relatedLoading,
      statusMessage,
      resultsScrollToken,
      openCatalog,
      catalogHref,
      categoryCatalogHref,
      selectRelated,
    ],
  );

  return (
    <TmeLandingSearchContext.Provider value={value}>
      {children}
    </TmeLandingSearchContext.Provider>
  );
}

function CollapsibleSpecSection({
  section,
  locale,
}: {
  section: EcShopSpecSection;
  locale: Locale;
}) {
  const [open, setOpen] = useState(!section.defaultCollapsed);

  return (
    <div className="mt-3 overflow-hidden rounded-xl border border-onSurface/10 bg-onSurface/3">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left sm:px-4 sm:py-3"
        aria-expanded={open}
      >
        <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent-glow">
          {section.title[locale]}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-steel transition-transform ${open ? "rotate-180" : ""}`}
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

function LandingProductSpotlight({
  product,
  detailsHref,
  searchedQuery,
}: {
  product: EcShopProduct;
  detailsHref: string;
  searchedQuery?: string;
}) {
  const { locale } = useLanguage();
  const L: Locale = locale === "es" ? "es" : "en";
  const [qty, setQty] = useState(Math.max(1, product.minQty || 1));
  const imageIsRemote = Boolean(product.imageSrc?.startsWith("http"));
  const unitPrice = unitPriceForQty(product, qty);
  const currency = product.tmeCurrency ?? "USD";
  const lineTotal =
    unitPrice != null ? Number((unitPrice * qty).toFixed(2)) : null;
  const tiers = product.tmePriceTiers?.slice(0, 4) ?? [];
  const moq = Math.max(1, product.minQty || 1);
  const resultLabel =
    searchedQuery?.trim() || product.mpn || product.sku || "";

  useEffect(() => {
    setQty(Math.max(1, product.minQty || 1));
  }, [product.id, product.minQty]);

  const bumpQty = (delta: number) => {
    const step = Math.max(1, product.minQty || 1);
    setQty((current) => {
      const next = current + delta * step;
      return Math.max(step, next);
    });
  };

  const stockLabel =
    product.stockQuantity != null
      ? `${product.stockQuantity.toLocaleString(
          L === "es" ? "es-MX" : "en-US",
        )} · ${ecShopCopy.stock[product.stock][L]}`
      : ecShopCopy.stock[product.stock][L];

  return (
    <article className="overflow-hidden rounded-2xl border border-onSurface/10 bg-graphite shadow-[0_18px_50px_rgba(15,21,32,0.06)]">
      <div className="border-b border-onSurface/10 bg-graphite px-4 py-3 sm:px-5">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-accent-glow">
          {tmeLandingCopy.specsPanelTitle[L]}
        </p>
        {resultLabel ? (
          <p className="mt-1 truncate text-sm font-semibold text-heading">
            {tmeLandingCopy.resultForLabel[L](resultLabel)}
          </p>
        ) : null}
      </div>

      <div className="grid gap-0 lg:grid-cols-[minmax(0,1.15fr)_minmax(16rem,0.85fr)]">
        <div className="min-w-0 space-y-4 p-4 sm:p-5 lg:p-6">
          <div>
            <ManufacturerBrandRow brand={product.brand} size="md" />
            <h3 className="mt-2 break-words font-display text-xl font-semibold text-heading sm:text-2xl">
              {product.name[L]}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-steel sm:text-[15px]">
              {product.summary[L]}
            </p>
            <dl className="mt-3 grid gap-2 font-mono text-[11px] text-steel sm:grid-cols-2">
              <div className="min-w-0">
                <dt className="uppercase tracking-wider opacity-70">MPN</dt>
                <dd className="mt-0.5 break-all text-frost">{product.mpn}</dd>
              </div>
              <div className="min-w-0">
                <dt className="uppercase tracking-wider opacity-70">SKU</dt>
                <dd className="mt-0.5 break-all text-frost">{product.sku}</dd>
              </div>
            </dl>
          </div>

          {/* Bloque fijo: stock / MOQ / precio unitario */}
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

          <div className="flex flex-wrap items-center gap-2">
            {product.tmeSource && product.tmeStockType ? (
              <span className="rounded-full border border-onSurface/15 bg-onSurface/5 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wide text-frost">
                {tmeStockTypeLabels[product.tmeStockType][L]}
              </span>
            ) : null}
          </div>

          {product.leadTimeDays != null ? (
            <p className="text-sm text-steel">
              {ecShopCopy.leadDays[L](product.leadTimeDays)}
            </p>
          ) : null}

          {product.tmeSource ? (
            <div className="rounded-xl border border-onSurface/10 bg-graphite p-3.5 shadow-[0_10px_28px_rgba(15,21,32,0.05)] sm:p-4">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent-glow">
                    {tmeShopCopy.priceLabel[L]}
                  </p>
                  {unitPrice != null ? (
                    <p className="mt-1 font-display text-2xl font-semibold text-heading">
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
                </div>
              </div>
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
          ) : null}

          {product.tmeSource && (product.tmeStatuses?.length ?? 0) > 0 ? (
            <div className="rounded-xl border border-onSurface/10 bg-onSurface/3 p-4">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent-glow">
                {tmeShopCopy.productStatusLabel[L]}
              </p>
              <ul className="mt-2.5 space-y-2">
                {product.tmeStatuses!.map((code) => (
                  <li key={code} className="text-sm leading-snug text-steel">
                    {getTmeStatusDescription(code, L)}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {product.specs.length > 0 ? (
            <dl className="space-y-3 rounded-xl border border-onSurface/10 bg-onSurface/3 p-4">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent-glow">
                {ecShopCopy.specs[L]}
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {product.specs.map((s, i) => (
                  <div key={ecSpecRowKey(s, i)}>
                    <dt className="text-[10px] uppercase tracking-wider text-steel">
                      {s.label[L]}
                    </dt>
                    <dd className="text-sm text-frost">
                      {localizedSpecValue(s.value, L)}
                    </dd>
                  </div>
                ))}
              </div>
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

        <div className="flex flex-col border-t border-onSurface/10 bg-void/25 p-4 sm:p-5 lg:border-l lg:border-t-0 lg:p-6">
          <div className="relative mx-auto aspect-square w-full max-w-[280px] overflow-hidden rounded-2xl border border-onSurface/10 bg-gradient-to-b from-night/80 to-void/50 lg:max-w-none">
            {product.imageSrc ? (
              <Image
                src={product.imageSrc}
                alt={product.name[L]}
                fill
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

          <div className="mt-5 space-y-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => bumpQty(-1)}
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-onSurface/12 bg-onSurface/4 text-frost transition hover:border-accent/35 hover:bg-accent/10"
                aria-label={L === "es" ? "Disminuir cantidad" : "Decrease qty"}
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
                aria-label={L === "es" ? "Aumentar cantidad" : "Increase qty"}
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
            {product.tmeSource ? (
              <TmeImportLeadNote
                className="w-full"
                stockQuantity={product.stockQuantity}
              />
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}

function LandingCategoryList({
  categories,
  manufacturerName,
  hrefFor,
  layout,
}: {
  categories: CategoryOption[];
  manufacturerName: string;
  hrefFor: (categoryId: number) => string;
  layout: "panel" | "mobile";
}) {
  const { locale } = useLanguage();
  const L: Locale = locale === "es" ? "es" : "en";
  if (categories.length === 0) return null;

  const items = uniqueCategoriesById(categories).slice(0, 8);
  const linkClass =
    layout === "panel"
      ? "group block rounded-xl border border-onSurface/10 bg-void/40 px-3 py-2.5 transition hover:border-accent/35 hover:bg-accent/[0.07]"
      : "group rounded-2xl border border-onSurface/10 bg-graphite/40 px-4 py-3.5 shadow-glass backdrop-blur-md transition hover:-translate-y-0.5 hover:border-accent/35 hover:bg-graphite/55";

  return (
    <div
      className={
        layout === "panel"
          ? "flex max-h-[min(70vh,36rem)] flex-col gap-2 overflow-y-auto pr-1"
          : "grid gap-3 sm:grid-cols-2"
      }
    >
      {items.map((category) => (
        <Link
          key={`${category.id}-${category.name}`}
          href={hrefFor(category.id)}
          className={linkClass}
        >
          <p
            className={
              layout === "panel"
                ? "font-display text-xs font-semibold uppercase tracking-wide text-accent-glow transition group-hover:text-heading"
                : "font-display text-sm font-semibold uppercase tracking-wide text-accent-glow transition group-hover:text-heading"
            }
          >
            {category.name}
            {category.productsCount != null
              ? ` (${category.productsCount.toLocaleString(
                  L === "es" ? "es-MX" : "en-US",
                )})`
              : ""}
          </p>
          <p className="mt-1 text-xs text-steel">
            {manufacturerName || category.name}
          </p>
        </Link>
      ))}
    </div>
  );
}

/** Panel izquierdo colapsable (solo escritorio). En flujo cuando está abierto. */
function LandingCategoriesDesktopPanel({
  categories,
  manufacturerName,
  hrefFor,
  loading,
  expanded,
  onExpandedChange,
}: {
  categories: CategoryOption[];
  manufacturerName: string;
  hrefFor: (categoryId: number) => string;
  loading?: boolean;
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
}) {
  const { locale } = useLanguage();
  const L: Locale = locale === "es" ? "es" : "en";

  if (categories.length === 0 && !loading) return null;

  const toggleLabel = expanded
    ? tmeLandingCopy.categoriesPanelCollapse[L]
    : tmeLandingCopy.categoriesPanelExpand[L];

  return (
    <aside
      className={
        expanded
          ? "hidden w-72 shrink-0 transition-[width] duration-300 ease-out lg:block xl:w-80"
          : "absolute left-0 top-0 z-20 hidden w-11 lg:block"
      }
      aria-label={tmeLandingCopy.manufacturerCategoriesTitle[L]}
    >
      <div className="sticky top-28 overflow-hidden rounded-2xl border border-onSurface/10 bg-graphite/55 shadow-glass backdrop-blur-md">
        {expanded ? (
          <div className="flex flex-col gap-3 p-3.5 sm:p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="font-display text-base font-semibold text-heading">
                  {tmeLandingCopy.manufacturerCategoriesTitle[L]}
                </h3>
                <p className="mt-1 text-xs text-steel">
                  {tmeLandingCopy.manufacturerCategoriesLead[L]}
                  {manufacturerName ? ` · ${manufacturerName}` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onExpandedChange(false)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-onSurface/10 bg-onSurface/4 text-frost transition hover:border-accent/30 hover:bg-accent/10"
                aria-expanded={true}
                aria-label={toggleLabel}
                title={toggleLabel}
              >
                <PanelLeftClose className="h-4 w-4" aria-hidden />
              </button>
            </div>
            {categories.length > 0 ? (
              <LandingCategoryList
                categories={categories}
                manufacturerName={manufacturerName}
                hrefFor={hrefFor}
                layout="panel"
              />
            ) : loading ? (
              <p className="text-sm text-steel">{tmeShopCopy.loading[L]}</p>
            ) : null}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 py-3">
            <button
              type="button"
              onClick={() => onExpandedChange(true)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-onSurface/10 bg-onSurface/4 text-frost transition hover:border-accent/30 hover:bg-accent/10"
              aria-expanded={false}
              aria-label={toggleLabel}
              title={toggleLabel}
            >
              <PanelLeftOpen className="h-4 w-4" aria-hidden />
            </button>
            <span
              className="select-none font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-accent-glow [writing-mode:vertical-rl] rotate-180"
              aria-hidden
            >
              {tmeLandingCopy.manufacturerCategoriesTitle[L]}
            </span>
          </div>
        )}
      </div>
    </aside>
  );
}

/** Categorías apiladas bajo la ficha (móvil / tablet). Colapsadas por defecto. */
function LandingCategoriesMobileBlock({
  categories,
  manufacturerName,
  hrefFor,
  loading,
}: {
  categories: CategoryOption[];
  manufacturerName: string;
  hrefFor: (categoryId: number) => string;
  loading?: boolean;
}) {
  const { locale } = useLanguage();
  const L: Locale = locale === "es" ? "es" : "en";
  const [open, setOpen] = useState(false);

  if (categories.length === 0 && !loading) return null;

  return (
    <section
      className="space-y-3 lg:hidden"
      aria-label={tmeLandingCopy.manufacturerCategoriesTitle[L]}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-3 rounded-2xl border border-onSurface/10 bg-graphite/40 px-4 py-3.5 text-left shadow-glass backdrop-blur-md transition hover:border-accent/30"
        aria-expanded={open}
      >
        <div className="min-w-0">
          <h3 className="font-display text-base font-semibold text-heading sm:text-lg">
            {tmeLandingCopy.categoriesMobileToggle[L]}
          </h3>
          <p className="mt-0.5 truncate text-xs text-steel">
            {manufacturerName
              ? manufacturerName
              : tmeLandingCopy.manufacturerCategoriesLead[L]}
            {categories.length > 0
              ? ` · ${categories.length}`
              : loading
                ? ` · ${tmeShopCopy.loading[L]}`
                : ""}
          </p>
        </div>
        <ChevronDown
          className={`h-5 w-5 shrink-0 text-accent-glow transition ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden
        />
      </button>
      {open ? (
        categories.length > 0 ? (
          <LandingCategoryList
            categories={categories}
            manufacturerName={manufacturerName}
            hrefFor={hrefFor}
            layout="mobile"
          />
        ) : loading ? (
          <p className="text-sm text-steel">{tmeShopCopy.loading[L]}</p>
        ) : null
      ) : null}
    </section>
  );
}

function LandingPopularCarousel({
  products,
  onOpen,
  catalogHref,
}: {
  products: EcShopProduct[];
  onOpen: (productId: string) => void;
  catalogHref: (productId: string) => string;
}) {
  const { locale } = useLanguage();
  const L: Locale = locale === "es" ? "es" : "en";
  const reduceMotion = useReducedMotion();
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollBy = useCallback((direction: -1 | 1) => {
    const el = scrollRef.current;
    if (!el) return;
    const cardWidth =
      el.querySelector<HTMLElement>("[data-carousel-card]")?.offsetWidth ?? 280;
    el.scrollBy({ left: direction * (cardWidth + 16), behavior: "smooth" });
  }, []);

  if (products.length === 0) return null;

  return (
    <section className="space-y-4" aria-label={tmeLandingCopy.popularProductsTitle[L]}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-semibold text-heading sm:text-xl">
            {tmeLandingCopy.popularProductsTitle[L]}
          </h3>
          <p className="mt-1 max-w-xl text-sm text-steel">
            {tmeLandingCopy.popularProductsLead[L]}
          </p>
        </div>
        <div className="hidden gap-2 sm:flex">
          <button
            type="button"
            onClick={() => scrollBy(-1)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-onSurface/10 bg-onSurface/4 text-frost transition hover:border-accent/30 hover:bg-accent/10"
            aria-label={L === "es" ? "Anterior" : "Previous"}
          >
            <ChevronLeft className="h-5 w-5" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => scrollBy(1)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-onSurface/10 bg-onSurface/4 text-frost transition hover:border-accent/30 hover:bg-accent/10"
            aria-label={L === "es" ? "Siguiente" : "Next"}
          >
            <ChevronRight className="h-5 w-5" aria-hidden />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {products.map((product, i) => (
          <motion.div
            key={product.id}
            data-carousel-card
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-30px" }}
            transition={{ duration: 0.4, delay: i * 0.04, ease: easOut }}
            className="w-[min(85vw,300px)] shrink-0 snap-start sm:w-[320px]"
          >
            <ShopProductCard
              product={product}
              onOpen={onOpen}
              detailsHref={catalogHref(product.id)}
              hideQuote
              addLabel={tmeLandingCopy.ctaAddToQuoteList[L]}
            />
          </motion.div>
        ))}
      </div>
    </section>
  );
}

/** Input del buscador: protagonista del hero, o compacto bajo el marquee. */
export function TmeLandingQuickSearchInput({
  variant = "default",
}: {
  variant?: "default" | "hero";
}) {
  const { locale } = useLanguage();
  const L: Locale = locale === "es" ? "es" : "en";
  const {
    query,
    setQuery,
    submitSearch,
    searchFor,
    loading,
    configured,
    searchPinned,
  } = useTmeLandingSearch();

  if (searchPinned) return null;

  const isHero = variant === "hero";

  return (
    <div
      id="tme-busqueda-rapida"
      className={`relative z-10 scroll-mt-28 ${isHero ? "w-full" : "max-w-xl sm:max-w-2xl"}`}
    >
      <label
        htmlFor="tme-landing-quick-search"
        className={`font-mono text-[10px] font-semibold uppercase tracking-[0.2em] sm:text-xs ${
          isHero ? "text-[#8ec4ff]" : "text-accent-glow"
        }`}
      >
        {isHero
          ? tmeLandingCopy.heroSearchLabel[L]
          : tmeLandingCopy.quickSearchTitle[L]}
      </label>

      {!isHero ? (
        <p className="mt-1.5 text-xs leading-relaxed text-steel sm:text-[13px]">
          {tmeLandingCopy.searchTrustLine[L]}
        </p>
      ) : null}

      <div className={`relative flex gap-2 ${isHero ? "mt-2.5" : "mt-3"}`}>
        <div className="relative min-w-0 flex-1">
          <Search
            className={`pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 ${
              isHero ? "h-[18px] w-[18px] text-white/45" : "h-4 w-4 text-steel"
            }`}
          />
          <input
            id="tme-landing-quick-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                submitSearch();
              }
            }}
            placeholder={tmeShopCopy.searchPlaceholder[L]}
            className={
              isHero
                ? "text-keep-white w-full rounded-2xl border border-white/18 bg-white/[0.08] py-3.5 pl-11 pr-4 text-[15px] text-white shadow-[0_12px_40px_rgba(0,12,36,0.28)] backdrop-blur-md placeholder:text-white/40 [color-scheme:dark] focus:border-white/45 focus:outline-none focus:ring-2 focus:ring-white/15 sm:py-4"
                : "w-full rounded-xl border border-onSurface/10 bg-void/55 py-3 pl-11 pr-4 text-sm text-frost shadow-glass backdrop-blur-md placeholder:text-steel/70 focus:border-accent/40 focus:outline-none focus:ring-1 focus:ring-accent/25"
            }
          />
          {loading ? (
            <span
              className={`pointer-events-none absolute right-3.5 top-1/2 h-2 w-2 -translate-y-1/2 animate-pulse rounded-full ${
                isHero ? "bg-[#8ec4ff]" : "bg-accent-glow shadow-glow-dot"
              }`}
              aria-hidden
            />
          ) : null}
        </div>
        <button
          type="button"
          onClick={submitSearch}
          disabled={loading || query.trim().length < 2}
          className={
            isHero
              ? "text-keep-white inline-flex shrink-0 items-center justify-center rounded-2xl border border-accent/50 bg-accent px-4 py-3.5 text-sm font-bold text-white shadow-accent-glow transition hover:bg-accent-glow disabled:cursor-not-allowed disabled:opacity-50 sm:min-w-[7.5rem] sm:px-5 sm:py-4"
              : "inline-flex shrink-0 items-center justify-center rounded-xl border border-accent/40 bg-accent px-4 py-3 text-sm font-bold text-void shadow-accent-glow transition hover:bg-accent-glow disabled:cursor-not-allowed disabled:opacity-50"
          }
        >
          {tmeLandingCopy.searchButton[L]}
        </button>
      </div>

      <p
        className={`mt-2 leading-relaxed ${
          isHero
            ? "text-[11px] text-white/50 sm:text-xs"
            : "text-[11px] text-steel/90 sm:text-xs"
        }`}
      >
        {tmeLandingCopy.searchHint[L]}
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span
          className={`font-mono text-[10px] font-semibold uppercase tracking-[0.14em] ${
            isHero ? "text-white/45" : "text-steel"
          }`}
        >
          {tmeLandingCopy.tryExampleLabel[L]}
        </span>
        {tmeLandingCopy.exampleMpns.map((mpn) => (
          <button
            key={mpn}
            type="button"
            onClick={() => searchFor(mpn)}
            className={
              isHero
                ? "rounded-lg border border-white/14 bg-white/[0.06] px-2.5 py-1 font-mono text-[11px] font-semibold text-white/85 transition hover:border-white/35 hover:bg-white/12"
                : "rounded-lg border border-onSurface/12 bg-onSurface/[0.04] px-2.5 py-1 font-mono text-[11px] font-semibold text-frost transition hover:border-accent/40 hover:bg-accent/10 hover:text-accent-glow"
            }
          >
            {mpn}
          </button>
        ))}
      </div>

      {!configured ? (
        <p
          className={`mt-2.5 text-xs sm:text-sm ${isHero ? "text-white/60" : "text-steel"}`}
          role="status"
        >
          {tmeShopCopy.notConfigured[L]}
        </p>
      ) : null}
    </div>
  );
}

/**
 * Buscador compacto para la barra sticky: sustituye al del hero tras buscar.
 */
export function TmeLandingStickySearch() {
  const { locale } = useLanguage();
  const L: Locale = locale === "es" ? "es" : "en";
  const { query, setQuery, submitSearch, loading, searchPinned } =
    useTmeLandingSearch();

  if (!searchPinned) return null;

  return (
    <div
      id="tme-busqueda-rapida"
      className="relative flex w-full min-w-0 gap-1.5"
    >
      <label htmlFor="tme-landing-sticky-search" className="sr-only">
        {tmeLandingCopy.quickSearchTitle[L]}
      </label>
      <div className="relative min-w-0 flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-steel" />
        <input
          id="tme-landing-sticky-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              submitSearch();
            }
          }}
          placeholder={
            L === "es"
              ? "Buscar otro MPN / símbolo…"
              : "Search another MPN / symbol…"
          }
          className="w-full rounded-xl border border-accent/25 bg-void/70 py-2 pl-9 pr-3 text-sm text-frost shadow-glass backdrop-blur-md placeholder:text-steel/65 focus:border-accent/45 focus:outline-none focus:ring-1 focus:ring-accent/30"
        />
        {loading ? (
          <span className="pointer-events-none absolute right-3 top-1/2 h-1.5 w-1.5 -translate-y-1/2 animate-pulse rounded-full bg-accent-glow" />
        ) : null}
      </div>
      <button
        type="button"
        onClick={submitSearch}
        disabled={loading || query.trim().length < 2}
        className="inline-flex shrink-0 items-center justify-center rounded-xl border border-accent/35 bg-accent/90 px-3 py-2 text-xs font-bold text-void transition hover:bg-accent-glow disabled:cursor-not-allowed disabled:opacity-50"
        aria-label={tmeLandingCopy.searchButton[L]}
      >
        {tmeLandingCopy.searchButton[L]}
      </button>
    </div>
  );
}

/** Resultados: ficha principal + categorías del fabricante + carrusel. */
export function TmeLandingQuickSearchResults() {
  const { locale } = useLanguage();
  const L: Locale = locale === "es" ? "es" : "en";
  const reduceMotion = useReducedMotion();
  const {
    query,
    products,
    detailProduct,
    detailLoading,
    loading,
    error,
    lastSearchQuery,
    manufacturer,
    categories,
    relatedProducts,
    relatedLoading,
    resultsScrollToken,
    catalogHref,
    categoryCatalogHref,
    selectRelated,
    submitSearch,
    searchFor,
  } = useTmeLandingSearch();
  const [categoriesExpanded, setCategoriesExpanded] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => setCategoriesExpanded(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const showResults = products.length > 0;
  const querying = query.trim().length >= 2 && (loading || detailLoading);
  const showEmptyExplore =
    products.length === 0 &&
    lastSearchQuery.trim().length >= 2 &&
    !loading &&
    !detailLoading &&
    !error;
  const showErrorCard =
    Boolean(error) &&
    lastSearchQuery.trim().length >= 2 &&
    !loading &&
    !detailLoading;
  const manufacturerName =
    manufacturer?.name ?? detailProduct?.brand ?? "";
  const showCategoriesBlock =
    !querying &&
    !showErrorCard &&
    !showEmptyExplore &&
    (categories.length > 0 || relatedLoading);

  useEffect(() => {
    if (
      !resultsScrollToken ||
      (!showResults && !showEmptyExplore && !querying && !showErrorCard)
    )
      return;
    const preferReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = window.setTimeout(() => {
      document.getElementById("tme-busqueda-resultados")?.scrollIntoView({
        behavior: preferReduced || reduceMotion ? "auto" : "smooth",
        block: "start",
      });
    }, 80);
    return () => window.clearTimeout(id);
  }, [
    resultsScrollToken,
    showResults,
    showEmptyExplore,
    showErrorCard,
    querying,
    reduceMotion,
  ]);

  if (!showResults && !showEmptyExplore && !querying && !showErrorCard)
    return null;

  const statusCardShell =
    "flex min-h-[18rem] flex-col items-center justify-center rounded-2xl border border-onSurface/10 bg-graphite px-5 py-8 text-center shadow-[0_16px_48px_rgba(15,21,32,0.06)] sm:min-h-[20rem]";

  return (
    <motion.section
      id="tme-busqueda-resultados"
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: easOut }}
      className="scroll-mt-32 space-y-8 pt-2 sm:scroll-mt-36 sm:space-y-10"
      aria-label={
        L === "es" ? "Resultados de búsqueda TME" : "TME search results"
      }
    >
      {showErrorCard ? (
        <div className={statusCardShell} role="alert">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-accent-glow">
            {lastSearchQuery
              ? tmeLandingCopy.resultForLabel[L](lastSearchQuery)
              : tmeLandingCopy.specsPanelTitle[L]}
          </p>
          <h3 className="mt-3 font-display text-xl font-semibold text-heading">
            {tmeLandingCopy.emptyErrorTitle[L]}
          </h3>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-steel">
            {error}
          </p>
          <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={submitSearch}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-accent/40 bg-accent px-5 py-3 text-sm font-bold text-void shadow-accent-glow transition hover:bg-accent-glow"
            >
              {tmeLandingCopy.emptyErrorRetry[L]}
            </button>
            <Link href={tmeLandingPaths.catalog} className={exploreBtn}>
              {tmeLandingCopy.exploreMore[L]}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </div>
      ) : null}

      {showEmptyExplore ? (
        <div className={statusCardShell} role="status">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-accent-glow">
            {tmeLandingCopy.resultForLabel[L](lastSearchQuery)}
          </p>
          <h3 className="mt-3 font-display text-xl font-semibold text-heading">
            {tmeLandingCopy.emptyNoMatchTitle[L]}
          </h3>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-steel">
            {tmeLandingCopy.emptyNoMatchBody[L]}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-steel">
              {tmeLandingCopy.tryExampleLabel[L]}
            </span>
            {tmeLandingCopy.exampleMpns.map((mpn) => (
              <button
                key={mpn}
                type="button"
                onClick={() => searchFor(mpn)}
                className="rounded-lg border border-onSurface/12 bg-onSurface/[0.04] px-2.5 py-1 font-mono text-[11px] font-semibold text-frost transition hover:border-accent/40 hover:bg-accent/10 hover:text-accent-glow"
              >
                {mpn}
              </button>
            ))}
          </div>
          <Link href={tmeLandingPaths.catalog} className={`${exploreBtn} mt-6`}>
            {tmeLandingCopy.exploreMore[L]}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      ) : null}

      {showResults || querying ? (
        <div className="space-y-8 sm:space-y-10">
          <div
            className={
              showCategoriesBlock && categoriesExpanded
                ? "relative lg:left-1/2 lg:w-screen lg:max-w-[100vw] lg:-translate-x-1/2 lg:px-4 xl:px-8"
                : "relative w-full"
            }
          >
            <div
              className={
                showCategoriesBlock && categoriesExpanded
                  ? "mx-auto flex w-full flex-col gap-8 lg:max-w-[calc(72rem+20rem+1.25rem)] lg:flex-row lg:items-start lg:gap-5"
                  : showCategoriesBlock
                    ? "relative w-full lg:pl-14"
                    : "relative w-full"
              }
            >
              {showCategoriesBlock ? (
                <LandingCategoriesDesktopPanel
                  categories={categories}
                  manufacturerName={manufacturerName}
                  hrefFor={categoryCatalogHref}
                  loading={relatedLoading}
                  expanded={categoriesExpanded}
                  onExpandedChange={setCategoriesExpanded}
                />
              ) : null}

              <div className="min-w-0 w-full lg:max-w-6xl lg:flex-1">
                {querying ? (
                  <div className="flex min-h-[18rem] items-center justify-center rounded-2xl border border-onSurface/10 bg-graphite px-5 py-8 shadow-[0_16px_48px_rgba(15,21,32,0.06)] sm:min-h-[22rem]">
                    <div className="flex w-full flex-col items-center gap-3">
                      {lastSearchQuery ? (
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-accent-glow">
                          {tmeLandingCopy.resultForLabel[L](lastSearchQuery)}
                        </p>
                      ) : null}
                      <TmeSearchLoading label={tmeShopCopy.loading[L]} />
                    </div>
                  </div>
                ) : detailProduct ? (
                  <LandingProductSpotlight
                    product={detailProduct}
                    detailsHref={catalogHref(detailProduct.id)}
                    searchedQuery={lastSearchQuery}
                  />
                ) : (
                  <div className="flex min-h-[16rem] items-center justify-center rounded-2xl border border-dashed border-onSurface/15 bg-onSurface/[0.03] px-6 text-center text-sm text-steel">
                    {tmeLandingCopy.selectProductHint[L]}
                  </div>
                )}
              </div>
            </div>
          </div>

          {!querying ? (
            <div className="w-full space-y-8 sm:space-y-10">
              {showCategoriesBlock ? (
                <LandingCategoriesMobileBlock
                  categories={categories}
                  manufacturerName={manufacturerName}
                  hrefFor={categoryCatalogHref}
                  loading={relatedLoading}
                />
              ) : null}

              {relatedProducts.length > 0 ? (
                <LandingPopularCarousel
                  products={relatedProducts}
                  onOpen={selectRelated}
                  catalogHref={catalogHref}
                />
              ) : null}

              <Link href={tmeLandingPaths.catalog} className={exploreBtn}>
                {tmeLandingCopy.exploreMore[L]}
                <ArrowRight
                  className="h-4 w-4 transition group-hover:translate-x-0.5"
                  aria-hidden
                />
              </Link>
            </div>
          ) : null}
        </div>
      ) : null}
    </motion.section>
  );
}
