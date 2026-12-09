"use client";

import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Loader2,
  Search,
  ShoppingBag,
  SlidersHorizontal,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { ShopProductCard } from "@/components/electronic-components/shop/ShopProductCard";
import { ShopProductSheet } from "@/components/electronic-components/shop/ShopProductSheet";
import { TmeHeroVisual } from "@/components/electronic-components/TmeHeroVisual";
import { TmeSearchLoading } from "@/components/electronic-components/TmeSearchLoading";
import { useEcQuote } from "@/contexts/ec-quote-context";
import { useLanguage } from "@/contexts/language-context";
import { ecShopCopy } from "@/data/ec-shop-content";
import type { EcShopProduct } from "@/data/ec-shop-types";
import type { Locale } from "@/data/navigation";
import { tmeLandingCopy } from "@/data/tme-landing-content";
import { tmeShopCopy, tmeShopPaths } from "@/data/tme-shop-content";
import { useRememberShopBrowse } from "@/hooks/use-remember-shop-browse";
import { getEcProductById } from "@/lib/ec-shop-utils";
import { cartHrefWithReturn, rememberShopBrowse } from "@/lib/shop-browse-return";
import {
  clearTmeProductCache,
  registerTmeProducts,
} from "@/lib/tme-product-cache";
import { tmeSymbolFromId } from "@/lib/tme-mapper";

const PAGE_SIZE = 20;
const SEARCH_DEBOUNCE_MS = 450;

type TmeCategoryOption = {
  id: number;
  name: string;
  productsCount: number | null;
};

type TmeManufacturerInfo = {
  id: number;
  name: string;
  productsCount: number | null;
};

type SearchState = {
  products: EcShopProduct[];
  total: number;
  page: number;
  query: string;
  manufacturer: TmeManufacturerInfo | null;
  categories: TmeCategoryOption[];
};

function TmeFilterChip({
  active,
  disabled,
  label,
  onClick,
}: {
  active: boolean;
  disabled?: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
        active
          ? "border-accent/50 bg-accent/15 text-accent-glow"
          : "border-onSurface/12 bg-onSurface/3 text-steel hover:border-accent/30 hover:text-frost"
      } disabled:cursor-not-allowed disabled:opacity-40`}
    >
      {label}
    </button>
  );
}

export function TmeShopPageClient() {
  const { locale } = useLanguage();
  const L: Locale = locale === "es" ? "es" : "en";
  const { count } = useEcQuote();
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const browseHref = `${pathname}${searchParams.toString() ? `?${searchParams.toString()}` : ""}`;

  useRememberShopBrowse({
    href: browseHref,
    kind: "tme-catalog",
    labelEs: "catálogo TME",
    labelEn: "TME catalog",
  });

  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [withStock, setWithStock] = useState(searchParams.get("stock") === "1");
  const [page, setPage] = useState(
    Math.max(1, Number(searchParams.get("page") ?? "1") || 1),
  );
  const [categoryId, setCategoryId] = useState<number | null>(() => {
    const raw = searchParams.get("category");
    if (!raw) return null;
    const n = Number(raw);
    return Number.isFinite(n) && n > 0 ? n : null;
  });
  const [searchState, setSearchState] = useState<SearchState | null>(null);
  const [loading, setLoading] = useState(false);
  const [configured, setConfigured] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [detailProduct, setDetailProduct] = useState<EcShopProduct | null>(
    null,
  );
  const [detailLoading, setDetailLoading] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [scrollMinimized, setScrollMinimized] = useState(false);
  const [panelPinnedOpen, setPanelPinnedOpen] = useState(false);
  const [filtersDismissed, setFiltersDismissed] = useState(false);
  const [scrollSyncReady, setScrollSyncReady] = useState(false);

  const catalogSentinelRef = useRef<HTMLDivElement>(null);
  const scrollMinimizedAtRef = useRef(0);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSyncedUrlRef = useRef<string | null>(null);
  const skipPageScrollRef = useRef(true);
  const pendingPageScrollRef = useRef(false);
  const suppressScrollSyncUntilRef = useRef(0);

  const products = searchState?.products ?? [];
  const total = searchState?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const manufacturer = searchState?.manufacturer ?? null;
  const categories = searchState?.categories ?? [];
  const activeFilterCount =
    (query.trim() ? 1 : 0) +
    (withStock ? 1 : 0) +
    (manufacturer && categoryId ? 1 : 0);
  const panelExpanded =
    !scrollSyncReady ||
    panelPinnedOpen ||
    (!scrollMinimized && !filtersDismissed);

  const buildCatalogUrl = useCallback(
    (opts: {
      q: string;
      page: number;
      stock: boolean;
      category: number | null;
      product: string | null;
    }) => {
      const params = new URLSearchParams();
      if (opts.q.trim()) params.set("q", opts.q.trim());
      if (opts.page > 1) params.set("page", String(opts.page));
      if (opts.stock) params.set("stock", "1");
      if (opts.category) params.set("category", String(opts.category));
      if (opts.product) params.set("product", opts.product);
      const qs = params.toString();
      return qs ? `${pathname}?${qs}` : pathname;
    },
    [pathname],
  );

  const replaceUrlIfChanged = useCallback(
    (opts: {
      q: string;
      page: number;
      stock: boolean;
      category: number | null;
      product: string | null;
    }) => {
      const nextUrl = buildCatalogUrl(opts);
      if (lastSyncedUrlRef.current === nextUrl) return;
      lastSyncedUrlRef.current = nextUrl;
      router.replace(nextUrl, { scroll: false });
    },
    [buildCatalogUrl, router],
  );

  const scrollToCatalogTop = useCallback(() => {
    const marker = catalogSentinelRef.current;
    if (!marker) return;

    // Evita que el IntersectionObserver colapse/expanda el panel a mitad del salto.
    suppressScrollSyncUntilRef.current = Date.now() + 600;

    const html = document.documentElement;
    const previousBehavior = html.style.scrollBehavior;
    // Anula el `scroll-behavior: smooth` global de globals.css durante el salto.
    html.style.scrollBehavior = "auto";

    const navOffset = 72; // navbar sticky aprox. (top-16 / safe area)
    const absoluteTop =
      marker.getBoundingClientRect().top + window.scrollY - navOffset;
    const target = Math.max(0, absoluteTop);

    window.scrollTo({ top: target, left: 0, behavior: "instant" as ScrollBehavior });
    html.scrollTop = target;
    document.body.scrollTop = target;

    requestAnimationFrame(() => {
      window.scrollTo({ top: target, left: 0, behavior: "instant" as ScrollBehavior });
      html.scrollTop = target;
      html.style.scrollBehavior = previousBehavior;
    });
  }, []);

  const runSearch = useCallback(
    async (
      searchQuery: string,
      searchPage: number,
      stockOnly: boolean,
      searchCategoryId: number | null,
    ) => {
      const trimmed = searchQuery.trim();
      if (trimmed.length < 2) {
        setSearchState(null);
        setError(null);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams({
          q: trimmed,
          page: String(searchPage),
          lang: L,
        });
        if (stockOnly) params.set("stock", "1");
        if (searchCategoryId) params.set("category", String(searchCategoryId));

        const response = await fetch(`/api/tme/search?${params.toString()}`);
        const data = (await response.json()) as {
          configured?: boolean;
          error?: string;
          products?: EcShopProduct[];
          total?: number;
          page?: number;
          manufacturer?: TmeManufacturerInfo | null;
          categories?: TmeCategoryOption[];
          categoryId?: number | null;
        };

        if (response.status === 503) {
          setConfigured(false);
          setSearchState(null);
          setError(data.error ?? tmeShopCopy.notConfigured[L]);
          return;
        }

        setConfigured(true);

        if (!response.ok) {
          setSearchState({
            products: [],
            total: 0,
            page: searchPage,
            query: trimmed,
            manufacturer: null,
            categories: [],
          });
          setError(data.error ?? tmeShopCopy.apiError[L]);
          return;
        }

        const nextProducts = data.products ?? [];
        registerTmeProducts(nextProducts);
        const nextManufacturer = data.manufacturer ?? null;
        const nextCategories = data.categories ?? [];
        setSearchState({
          products: nextProducts,
          total: data.total ?? nextProducts.length,
          page: data.page ?? searchPage,
          query: trimmed,
          manufacturer: nextManufacturer,
          categories: nextCategories,
        });

        if (!nextManufacturer) {
          setCategoryId(null);
        } else if (
          searchCategoryId &&
          !nextCategories.some((c) => c.id === searchCategoryId)
        ) {
          setCategoryId(null);
        } else if (data.categoryId != null) {
          setCategoryId(data.categoryId);
        }
      } catch {
        setError(tmeShopCopy.apiError[L]);
      } finally {
        setLoading(false);
      }
    },
    [L],
  );

  useEffect(() => {
    lastSyncedUrlRef.current = buildCatalogUrl({
      q: query,
      page,
      stock: withStock,
      category: categoryId,
      product: searchParams.get("product"),
    });
    // Solo al montar: alinear ref con la URL inicial del navegador.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      replaceUrlIfChanged({
        q: query,
        page,
        stock: withStock,
        category: categoryId,
        product: detailId,
      });
      void runSearch(query, page, withStock, categoryId);
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
    // detailId no dispara nueva búsqueda: solo se sincroniza en URL abajo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, page, withStock, categoryId, runSearch, replaceUrlIfChanged]);

  useEffect(() => {
    replaceUrlIfChanged({
      q: query,
      page,
      stock: withStock,
      category: categoryId,
      product: detailId,
    });
  }, [detailId, query, page, withStock, categoryId, replaceUrlIfChanged]);

  useEffect(() => {
    if (skipPageScrollRef.current) {
      skipPageScrollRef.current = false;
      return;
    }
    pendingPageScrollRef.current = true;
  }, [page]);

  useEffect(() => {
    if (!pendingPageScrollRef.current) return;
    if (loading) return;
    // Esperar a que los productos correspondan a la página pedida
    // (el debounce de búsqueda evita scrollear con la página anterior).
    if (!searchState || searchState.page !== page) return;

    pendingPageScrollRef.current = false;
    const id = window.setTimeout(() => {
      scrollToCatalogTop();
    }, 0);
    return () => window.clearTimeout(id);
  }, [loading, products, page, searchState, scrollToCatalogTop]);

  const loadProductDetail = useCallback(async (id: string) => {
    const symbol = tmeSymbolFromId(id);
    if (!symbol) return;

    const cached = getEcProductById(id);

    setDetailId(id);
    // Mostrar caché al instante, pero siempre reconsultar precio/stock TME.
    if (cached) setDetailProduct(cached);
    setDetailLoading(true);
    try {
      const params = new URLSearchParams({ symbol, lang: L });
      const response = await fetch(`/api/tme/product?${params.toString()}`, {
        cache: "no-store",
      });
      const data = (await response.json()) as {
        product?: EcShopProduct;
        error?: string;
      };
      if (response.ok && data.product) {
        registerTmeProducts([data.product]);
        setDetailProduct(getEcProductById(data.product.id) ?? data.product);
        setDetailId(data.product.id);
      }
    } finally {
      setDetailLoading(false);
    }
  }, [L]);

  const prevLocaleRef = useRef(L);
  useEffect(() => {
    if (prevLocaleRef.current === L) return;
    prevLocaleRef.current = L;
    clearTmeProductCache();
  }, [L]);

  const openProduct = useCallback(
    (id: string) => {
      void loadProductDetail(id);
      replaceUrlIfChanged({
        q: query,
        page,
        stock: withStock,
        category: categoryId,
        product: id,
      });
    },
    [
      categoryId,
      loadProductDetail,
      page,
      query,
      replaceUrlIfChanged,
      withStock,
    ],
  );

  const closeProduct = useCallback(() => {
    setDetailId(null);
    setDetailProduct(null);
    replaceUrlIfChanged({
      q: query,
      page,
      stock: withStock,
      category: categoryId,
      product: null,
    });
  }, [categoryId, page, query, replaceUrlIfChanged, withStock]);

  const productParam = searchParams.get("product");
  useEffect(() => {
    if (!productParam) {
      setDetailId(null);
      setDetailProduct(null);
      return;
    }
    void loadProductDetail(productParam);
  }, [productParam, loadProductDetail]);

  const openFiltersPanel = useCallback(() => {
    setFiltersDismissed(false);
    setPanelPinnedOpen(scrollMinimized);
    setMobileFiltersOpen(true);
    if (scrollMinimized) {
      scrollToCatalogTop();
    }
  }, [scrollMinimized, scrollToCatalogTop]);

  const minimizeFiltersPanel = useCallback(() => {
    setFiltersDismissed(true);
    setPanelPinnedOpen(false);
    setMobileFiltersOpen(false);
  }, []);

  const goToPage = useCallback((nextPage: number) => {
    pendingPageScrollRef.current = true;
    setPage(nextPage);
  }, []);

  useEffect(() => {
    const marker = catalogSentinelRef.current;
    if (!marker) return;

    const navOffset = 88;
    const minimizeCooldownMs = 400;
    let debounceId: ReturnType<typeof setTimeout> | undefined;
    let observer: IntersectionObserver | undefined;
    let cancelled = false;

    const startObserver = () => {
      if (cancelled || !marker) return;
      observer = new IntersectionObserver(
        ([entry]) => {
          if (Date.now() < suppressScrollSyncUntilRef.current) return;
          if (debounceId) clearTimeout(debounceId);
          if (!entry.isIntersecting) {
            debounceId = setTimeout(() => {
              if (Date.now() < suppressScrollSyncUntilRef.current) return;
              scrollMinimizedAtRef.current = Date.now();
              setScrollMinimized(true);
              setFiltersDismissed(true);
              setScrollSyncReady(true);
            }, 60);
            return;
          }
          debounceId = setTimeout(() => {
            if (Date.now() < suppressScrollSyncUntilRef.current) return;
            setScrollMinimized(false);
            if (Date.now() - scrollMinimizedAtRef.current > minimizeCooldownMs) {
              setFiltersDismissed(false);
            }
            setScrollSyncReady(true);
          }, 160);
        },
        {
          root: null,
          rootMargin: `-${navOffset}px 0px 0px 0px`,
          threshold: 0,
        },
      );
      observer.observe(marker);
    };

    const rafId = requestAnimationFrame(() => {
      requestAnimationFrame(startObserver);
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      if (debounceId) clearTimeout(debounceId);
      observer?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!scrollMinimized) setPanelPinnedOpen(false);
  }, [scrollMinimized]);

  const trimmedQuery = query.trim();
  const querying = trimmedQuery.length >= 2 && loading;

  const statusMessage = useMemo(() => {
    if (!configured) return tmeShopCopy.notConfigured[L];
    if (error) return error;
    if (trimmedQuery.length < 2) return tmeShopCopy.idle[L];
    if (products.length === 0) return tmeShopCopy.noResults[L];
    return null;
  }, [L, configured, error, products.length, trimmedQuery.length]);

  const filterPanelInner = (
    <>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-steel" />
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setPage(1);
            setCategoryId(null);
            setQuery(e.target.value);
          }}
          placeholder={tmeShopCopy.searchPlaceholder[L]}
          className="w-full rounded-xl border border-onSurface/10 bg-onSurface/4 py-2.5 pl-10 pr-3 text-sm text-frost placeholder:text-steel/70 focus:border-accent/40 focus:outline-none focus:ring-1 focus:ring-accent/25"
        />
      </div>

      <button
        type="button"
        className="flex w-full items-center justify-between rounded-xl border border-onSurface/10 bg-onSurface/3 px-3 py-2.5 text-sm font-semibold text-frost lg:hidden"
        onClick={() => setMobileFiltersOpen((o) => !o)}
      >
        <span>{tmeShopCopy.filtersPanel[L]}</span>
        <span className="font-mono text-xs text-steel">
          {total} {tmeShopCopy.results[L]}
        </span>
      </button>

      <div className={`space-y-4 ${mobileFiltersOpen ? "block" : "hidden lg:block"}`}>
        <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-onSurface/10 bg-onSurface/3 px-3 py-2.5 text-sm text-frost">
          <input
            type="checkbox"
            checked={withStock}
            onChange={(e) => {
              setPage(1);
              setWithStock(e.target.checked);
            }}
            className="h-4 w-4 rounded border-onSurface/20 accent-accent"
          />
          {tmeShopCopy.withStockOnly[L]}
        </label>

        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-steel">
              {tmeShopCopy.filterCategory[L]}
            </p>
            {manufacturer && (
              <span className="truncate font-mono text-[10px] text-accent-glow">
                {tmeShopCopy.manufacturerDetected[L]}: {manufacturer.name}
              </span>
            )}
          </div>

          {manufacturer && categories.length > 0 ? (
            <div className="flex max-h-48 flex-wrap gap-2 overflow-y-auto pr-1">
              <TmeFilterChip
                active={!categoryId}
                label={tmeShopCopy.categoryAll[L]}
                onClick={() => {
                  setPage(1);
                  setCategoryId(null);
                }}
              />
              {categories.map((category) => (
                <TmeFilterChip
                  key={category.id}
                  active={categoryId === category.id}
                  label={
                    category.productsCount != null
                      ? `${category.name} (${category.productsCount})`
                      : category.name
                  }
                  onClick={() => {
                    setPage(1);
                    setCategoryId(category.id);
                  }}
                />
              ))}
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-onSurface/12 bg-onSurface/2 px-3 py-2.5 text-xs text-steel/80">
              {tmeShopCopy.categoriesIdle[L]}
            </p>
          )}
        </div>
      </div>

      <p className="font-mono text-[11px] text-steel">
        {querying ? (
          tmeShopCopy.loading[L]
        ) : (
          <>
            {total} {tmeShopCopy.results[L]}
          </>
        )}
      </p>
    </>
  );

  return (
    <div className="tme-page relative min-w-0 flex-1">
      <div className="relative isolate overflow-hidden border-b border-onSurface/8">
        <div className="relative min-h-[220px] sm:min-h-[260px] lg:min-h-[300px]">
          <TmeHeroVisual variant="catalog" />
          <div className="tme-catalog-hero relative z-[1] mx-auto max-w-7xl px-3 py-10 sm:px-4 sm:py-12 lg:px-8 lg:py-14">
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={tmeShopPaths.landing}
                className="text-keep-white inline-flex items-center gap-1.5 text-sm font-medium text-white/75 transition hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" />
                {L === "es" ? "Landing TME" : "TME landing"}
              </Link>
              <span className="text-white/35">·</span>
              <Link
                href={tmeShopPaths.service}
                className="text-keep-white text-sm font-medium text-white/75 transition hover:text-white"
              >
                {tmeShopCopy.backEc[L]}
              </Link>
              <span className="text-white/35">·</span>
              <Link
                href={tmeShopPaths.mainShop}
                className="text-keep-white text-sm font-medium text-white/75 transition hover:text-white"
              >
                {tmeShopCopy.backMainShop[L]}
              </Link>
            </div>

            <header className="mt-6 max-w-2xl">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8ec4ff] sm:text-xs">
                {tmeShopCopy.eyebrow[L]}
              </p>
              <h1 className="text-keep-white mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl md:text-5xl">
                {tmeShopCopy.title[L]}
              </h1>
              <p className="text-keep-white mt-5 text-sm leading-relaxed text-white/72 sm:text-base md:text-lg">
                {tmeShopCopy.lead[L]}
              </p>
            </header>

            <ul className="mt-8 flex min-h-[4.5rem] flex-wrap content-start gap-2 sm:min-h-[2.75rem] sm:gap-3">
              {tmeShopCopy.trust.map((line) => (
                <li
                  key={line.es}
                  className="text-keep-white inline-flex max-w-full items-center rounded-full border border-white/14 bg-white/[0.07] px-3 py-1.5 text-[10px] font-medium leading-snug text-white/80 backdrop-blur-sm sm:text-[11px]"
                >
                  <span className="uppercase tracking-wide">{line[L]}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="relative mx-auto max-w-7xl px-3 py-8 pb-28 sm:px-4 sm:py-10 sm:pb-16 lg:px-8 lg:pb-20">
        <div
          ref={catalogSentinelRef}
          id="tme-catalog-top"
          className="pointer-events-none h-px w-full scroll-mt-[calc(env(safe-area-inset-top)+3.5rem)] sm:scroll-mt-16"
          aria-hidden
        />

        <div>
          <div className="min-w-0">
            <div className="sticky top-[calc(env(safe-area-inset-top)+3.5rem)] z-20 mb-6 min-h-[3.25rem] [overflow-anchor:none] sm:top-16">
              {panelExpanded ? (
                <div className="overflow-hidden rounded-2xl border border-onSurface/8 bg-void/90 shadow-glass backdrop-blur-xl">
                  <div className="flex items-center justify-between gap-2 border-b border-onSurface/8 px-4 py-2.5 sm:px-5">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent-glow">
                      {tmeShopCopy.filtersPanel[L]}
                    </span>
                    <button
                      type="button"
                      onClick={minimizeFiltersPanel}
                      className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold text-steel transition hover:bg-onSurface/6 hover:text-frost"
                    >
                      <ChevronDown className="h-4 w-4" />
                      <span className="hidden sm:inline">
                        {tmeShopCopy.minimizeFilters[L]}
                      </span>
                    </button>
                  </div>
                  <div className="space-y-4 p-4 sm:p-5">{filterPanelInner}</div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={openFiltersPanel}
                  className="flex w-full items-center justify-between gap-3 rounded-2xl border border-onSurface/8 bg-void/90 px-4 py-3 text-left shadow-glass backdrop-blur-xl transition hover:border-accent/30 sm:px-5"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <SlidersHorizontal className="h-4 w-4 shrink-0 text-accent" />
                    <span className="truncate font-mono text-[10px] font-semibold uppercase tracking-wider text-accent-glow sm:text-xs">
                      {tmeShopCopy.filtersPanel[L]}
                    </span>
                    {activeFilterCount > 0 && (
                      <span className="shrink-0 rounded-full bg-accent px-2 py-0.5 font-mono text-[10px] font-bold text-void">
                        {activeFilterCount}
                      </span>
                    )}
                  </span>
                  <span className="flex shrink-0 items-center gap-2">
                    <span className="hidden font-mono text-[10px] text-steel sm:inline">
                      {total} {tmeShopCopy.results[L]}
                    </span>
                    <ChevronUp className="h-4 w-4 text-steel" aria-hidden />
                  </span>
                </button>
              )}
            </div>

            {querying ? (
              <div
                className="mt-6 flex min-h-[18rem] items-center justify-center rounded-2xl border border-onSurface/10 bg-graphite px-5 py-8 shadow-[0_16px_48px_rgba(15,21,32,0.06)] sm:min-h-[22rem]"
                role="status"
                aria-live="polite"
              >
                <div className="flex w-full flex-col items-center gap-3">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-accent-glow">
                    {tmeLandingCopy.resultForLabel[L](trimmedQuery)}
                  </p>
                  <TmeSearchLoading label={tmeShopCopy.loading[L]} />
                </div>
              </div>
            ) : statusMessage && products.length === 0 ? (
              <p
                className={`mt-12 rounded-2xl border border-dashed px-6 py-12 text-center text-sm ${
                  !configured || error
                    ? "border-ember/30 bg-ember/5 text-ember"
                    : "border-onSurface/14 bg-onSurface/3 text-steel"
                }`}
              >
                {statusMessage}
              </p>
            ) : (
              <>
                <h2 className="sr-only">{tmeShopCopy.catalogHeading[L]}</h2>
                <ul className="grid gap-4 [overflow-anchor:none] sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-3">
                  {products.map((product) => (
                    <li key={product.id} className="[overflow-anchor:none]">
                      <ShopProductCard
                        product={product}
                        onOpen={openProduct}
                        hideQuote
                        addLabel={tmeLandingCopy.ctaAddToQuoteList[L]}
                      />
                    </li>
                  ))}
                </ul>

                {totalPages > 1 && (
                  <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      disabled={page <= 1 || loading}
                      onClick={() => goToPage(Math.max(1, page - 1))}
                      className="rounded-full border border-onSurface/12 px-4 py-2 text-sm font-semibold text-frost transition hover:border-accent/35 disabled:opacity-40"
                    >
                      {tmeShopCopy.prev[L]}
                    </button>
                    <span className="font-mono text-xs text-steel">
                      {tmeShopCopy.page[L]} {page} / {totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={page >= totalPages || loading}
                      onClick={() => goToPage(page + 1)}
                      className="rounded-full border border-onSurface/12 px-4 py-2 text-sm font-semibold text-frost transition hover:border-accent/35 disabled:opacity-40"
                    >
                      {tmeShopCopy.next[L]}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      <ShopProductSheet
        product={detailLoading && !detailProduct ? null : detailProduct}
        onClose={closeProduct}
        hideQuote
        addLabel={tmeLandingCopy.ctaAddToQuoteList[L]}
      />

      {detailLoading && !detailProduct && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <Loader2 className="h-10 w-10 animate-spin text-accent-glow" />
        </div>
      )}

      <div
        className="fixed inset-x-0 bottom-0 z-[56] grid min-h-[4.25rem] grid-cols-2 gap-2 border-t border-onSurface/10 bg-graphite/98 p-3 shadow-[0_-12px_40px_rgba(0,0,0,0.35)] backdrop-blur-xl pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden"
        role="toolbar"
      >
        <button
          type="button"
          onClick={openFiltersPanel}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-accent/40 bg-onSurface/6 px-3 py-2.5 text-sm font-bold text-accent-glow"
        >
          <SlidersHorizontal className="h-5 w-5 shrink-0" />
          <span className="truncate">{tmeShopCopy.filtersPanel[L]}</span>
        </button>
        <Link
          href={cartHrefWithReturn(browseHref)}
          onClick={() =>
            rememberShopBrowse({
              href: browseHref,
              kind: "tme-catalog",
              labelEs: "catálogo TME",
              labelEn: "TME catalog",
            })
          }
          className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold transition ${
            count > 0
              ? "bg-accent text-void shadow-accent-glow hover:bg-accent-glow"
              : "border border-onSurface/12 bg-onSurface/4 text-steel/70"
          }`}
        >
          <ShoppingBag className="h-5 w-5 shrink-0" />
          <span className="truncate">
            {L === "es" ? "Carrito" : "Cart"}
          </span>
          <span
            className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-xs ${
              count > 0 ? "bg-void/25 text-void" : "bg-onSurface/8 text-steel"
            }`}
          >
            {count}
          </span>
        </Link>
      </div>
    </div>
  );
}
