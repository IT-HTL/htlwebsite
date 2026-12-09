"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Layers,
  Loader2,
  PackageSearch,
  Search,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { ShopProductCard } from "@/components/electronic-components/shop/ShopProductCard";
import { ShopProductSheet } from "@/components/electronic-components/shop/ShopProductSheet";
import { ManufacturerHeroVisual } from "@/components/electronic-components/shop/ManufacturerHeroVisual";
import { TmeSearchLoading } from "@/components/electronic-components/TmeSearchLoading";
import { useEcQuote } from "@/contexts/ec-quote-context";
import { useLanguage } from "@/contexts/language-context";
import type { EcShopProduct } from "@/data/ec-shop-types";
import type { Locale } from "@/data/navigation";
import type { TmeManufacturerPageContent } from "@/data/tme-manufacturer-pages";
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

const SEARCH_DEBOUNCE_MS = 450;
const POPULAR_LIMIT = 9;

const easOut = [0.22, 1, 0.36, 1] as const;

const productGridClass =
  "grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-3";

const primaryBtn =
  "group inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-md bg-accent px-5 py-3 text-center text-sm font-semibold text-white shadow-[0_10px_28px_rgba(229,26,36,0.28)] transition duration-200 hover:bg-accent-glow sm:w-auto sm:min-w-[220px]";

const secondaryBtn =
  "group inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-md border border-onSurface/15 bg-onSurface/[0.04] px-5 py-3 text-center text-sm font-semibold text-frost transition duration-200 hover:border-accent/45 hover:bg-accent/[0.06] sm:w-auto sm:min-w-[200px]";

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

type PreviewState = {
  products: EcShopProduct[];
  categories: TmeCategoryOption[];
  manufacturer: TmeManufacturerInfo | null;
  total: number;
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

function ManufacturerPopularCarousel({
  products,
  onOpen,
  title,
  lead,
  viewAllLabel,
  onViewAll,
}: {
  products: EcShopProduct[];
  onOpen: (id: string) => void;
  title: string;
  lead: string;
  viewAllLabel: string;
  onViewAll: () => void;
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
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="max-w-2xl">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-accent-glow sm:text-xs">
            {tmeShopCopy.tmeBadge[L]} · {L === "es" ? "En vivo" : "Live"}
          </p>
          <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-heading sm:text-3xl">
            {title}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-steel sm:text-base">
            {lead}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onViewAll}
            className="inline-flex items-center gap-2 text-sm font-semibold text-accent-glow transition hover:text-accent"
          >
            {viewAllLabel}
            <ArrowRight className="h-4 w-4" />
          </button>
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
              showBrandLandingLink={false}
              hideQuote
              addLabel={tmeLandingCopy.ctaAddToQuoteList[L]}
            />
          </motion.div>
        ))}
      </div>
    </div>
  );
}

type Props = {
  page: TmeManufacturerPageContent;
};

export function TmeManufacturerPageClient({ page }: Props) {
  const { locale } = useLanguage();
  const L: Locale = locale === "es" ? "es" : "en";
  const reduceMotion = useReducedMotion();
  const { count } = useEcQuote();
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const browseHref = `${pathname}${searchParams.toString() ? `?${searchParams.toString()}` : ""}`;
  const browseLabelEs = `catálogo ${page.displayName}`;
  const browseLabelEn = `${page.displayName} catalog`;

  useRememberShopBrowse({
    href: browseHref,
    kind: "tme-manufacturer",
    labelEs: browseLabelEs,
    labelEn: browseLabelEn,
  });

  const [catalogActive, setCatalogActive] = useState(
    searchParams.get("catalog") === "1",
  );
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [withStock, setWithStock] = useState(searchParams.get("stock") === "1");
  const [pageNum, setPageNum] = useState(
    Math.max(1, Number(searchParams.get("page") ?? "1") || 1),
  );
  const [categoryId, setCategoryId] = useState<number | null>(() => {
    const raw = searchParams.get("category");
    if (!raw) return null;
    const n = Number(raw);
    return Number.isFinite(n) && n > 0 ? n : null;
  });
  const [searchState, setSearchState] = useState<SearchState | null>(null);
  const [preview, setPreview] = useState<PreviewState | null>(null);
  const [previewLoading, setPreviewLoading] = useState(true);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [configured, setConfigured] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [detailProduct, setDetailProduct] = useState<EcShopProduct | null>(
    null,
  );
  const [detailLoading, setDetailLoading] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  /** Overlay de carga al paginar / filtrar (antes del debounce de la API). */
  const [catalogTransition, setCatalogTransition] = useState(false);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSyncedUrlRef = useRef<string | null>(null);
  const catalogSectionRef = useRef<HTMLElement>(null);
  const catalogResultsRef = useRef<HTMLDivElement>(null);
  const previewLoadedRef = useRef(false);
  const skipPageScrollRef = useRef(true);
  const pendingPageScrollRef = useRef(false);

  const products = searchState?.products ?? [];
  const total = searchState?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / 20));
  const manufacturer =
    searchState?.manufacturer ?? preview?.manufacturer ?? null;
  const categories =
    searchState?.categories?.length
      ? searchState.categories
      : (preview?.categories ?? []);
  const popularProducts = useMemo(
    () => (preview?.products ?? []).slice(0, POPULAR_LIMIT),
    [preview],
  );
  const featuredCategories = useMemo(() => {
    const list = [...categories];
    list.sort((a, b) => (b.productsCount ?? 0) - (a.productsCount ?? 0));
    return list;
  }, [categories]);

  const buildUrl = useCallback(
    (opts: {
      catalog: boolean;
      q: string;
      page: number;
      stock: boolean;
      category: number | null;
      product: string | null;
    }) => {
      const params = new URLSearchParams();
      if (opts.catalog) params.set("catalog", "1");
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
      catalog: boolean;
      q: string;
      page: number;
      stock: boolean;
      category: number | null;
      product: string | null;
    }) => {
      const nextUrl = buildUrl(opts);
      if (lastSyncedUrlRef.current === nextUrl) return;
      lastSyncedUrlRef.current = nextUrl;
      router.replace(nextUrl, { scroll: false });
    },
    [buildUrl, router],
  );

  const parseSearchPayload = useCallback(
    (data: {
      products?: EcShopProduct[];
      total?: number;
      page?: number;
      manufacturer?: TmeManufacturerInfo | null;
      categories?: TmeCategoryOption[];
      categoryId?: number | null;
    }) => ({
      products: data.products ?? [],
      total: data.total ?? data.products?.length ?? 0,
      page: data.page ?? 1,
      manufacturer: data.manufacturer ?? null,
      categories: data.categories ?? [],
      categoryId: data.categoryId ?? null,
    }),
    [],
  );

  const loadPreview = useCallback(async () => {
    setPreviewLoading(true);
    setPreviewError(null);

    try {
      const withStockParams = new URLSearchParams({
        manufacturer: page.slug,
        page: "1",
        lang: L,
        stock: "1",
      });
      let response = await fetch(
        `/api/tme/search?${withStockParams.toString()}`,
      );
      let data = (await response.json()) as {
        configured?: boolean;
        error?: string;
        products?: EcShopProduct[];
        total?: number;
        page?: number;
        manufacturer?: TmeManufacturerInfo | null;
        categories?: TmeCategoryOption[];
      };

      if (response.status === 503) {
        setConfigured(false);
        setPreview(null);
        setPreviewError(data.error ?? tmeShopCopy.notConfigured[L]);
        return;
      }

      setConfigured(true);

      if (
        response.ok &&
        (data.products?.length ?? 0) === 0 &&
        (data.categories?.length ?? 0) === 0
      ) {
        const fallbackParams = new URLSearchParams({
          manufacturer: page.slug,
          page: "1",
          lang: L,
        });
        response = await fetch(`/api/tme/search?${fallbackParams.toString()}`);
        data = (await response.json()) as typeof data;
      }

      if (!response.ok) {
        setPreview(null);
        setPreviewError(data.error ?? tmeShopCopy.apiError[L]);
        return;
      }

      const parsed = parseSearchPayload(data);
      registerTmeProducts(parsed.products);
      setPreview({
        products: parsed.products,
        categories: parsed.categories,
        manufacturer: parsed.manufacturer,
        total: parsed.total,
      });
    } catch {
      setPreview(null);
      setPreviewError(tmeShopCopy.apiError[L]);
    } finally {
      setPreviewLoading(false);
    }
  }, [L, page.slug, parseSearchPayload]);

  const runSearch = useCallback(
    async (
      searchQuery: string,
      searchPage: number,
      stockOnly: boolean,
      searchCategoryId: number | null,
    ) => {
      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams({
          manufacturer: page.slug,
          page: String(searchPage),
          lang: L,
        });
        if (searchQuery.trim()) params.set("q", searchQuery.trim());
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
            query: searchQuery,
            manufacturer: preview?.manufacturer ?? null,
            categories: preview?.categories ?? [],
          });
          setError(data.error ?? tmeShopCopy.apiError[L]);
          return;
        }

        const parsed = parseSearchPayload(data);
        registerTmeProducts(parsed.products);
        setSearchState({
          products: parsed.products,
          total: parsed.total,
          page: parsed.page || searchPage,
          query: searchQuery,
          manufacturer: parsed.manufacturer,
          categories: parsed.categories.length
            ? parsed.categories
            : (preview?.categories ?? []),
        });

        if (
          searchCategoryId &&
          parsed.categories.length > 0 &&
          !parsed.categories.some((c) => c.id === searchCategoryId)
        ) {
          setCategoryId(null);
        } else if (parsed.categoryId != null) {
          setCategoryId(parsed.categoryId);
        }
      } catch {
        setError(tmeShopCopy.apiError[L]);
      } finally {
        setLoading(false);
        setCatalogTransition(false);
      }
    },
    [L, page.slug, parseSearchPayload, preview?.categories, preview?.manufacturer],
  );

  const scrollToCatalog = useCallback(() => {
    const marker = catalogResultsRef.current ?? catalogSectionRef.current;
    if (!marker) return;

    const html = document.documentElement;
    const previousBehavior = html.style.scrollBehavior;
    // Anula el `scroll-behavior: smooth` global durante el salto.
    html.style.scrollBehavior = "auto";

    const navOffset = 88; // header sticky + safe area
    const absoluteTop =
      marker.getBoundingClientRect().top + window.scrollY - navOffset;
    const target = Math.max(0, absoluteTop);

    window.scrollTo({
      top: target,
      left: 0,
      behavior: "instant" as ScrollBehavior,
    });
    html.scrollTop = target;
    document.body.scrollTop = target;

    requestAnimationFrame(() => {
      window.scrollTo({
        top: target,
        left: 0,
        behavior: "instant" as ScrollBehavior,
      });
      html.scrollTop = target;
      html.style.scrollBehavior = previousBehavior;
    });
  }, []);

  const beginCatalogTransition = useCallback(() => {
    setCatalogTransition(true);
    // Doble frame: el overlay ya está montado y el ancla de resultados es fiable.
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        scrollToCatalog();
      });
    });
  }, [scrollToCatalog]);

  const activateCatalog = useCallback(
    (opts?: { categoryId?: number | null; scroll?: boolean }) => {
      const nextCategory =
        opts && "categoryId" in opts ? (opts.categoryId ?? null) : categoryId;
      if (opts && "categoryId" in opts) {
        setCategoryId(nextCategory);
        setPageNum(1);
      }
      // Evita scroll de paginación en la primera activación.
      skipPageScrollRef.current = true;
      pendingPageScrollRef.current = false;
      setCatalogTransition(true);
      setCatalogActive(true);
      replaceUrlIfChanged({
        catalog: true,
        q: query,
        page: opts && "categoryId" in opts ? 1 : pageNum,
        stock: withStock,
        category: nextCategory,
        product: detailId,
      });
      if (opts?.scroll !== false) {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            scrollToCatalog();
          });
        });
      }
    },
    [
      categoryId,
      detailId,
      pageNum,
      query,
      replaceUrlIfChanged,
      scrollToCatalog,
      withStock,
    ],
  );

  useEffect(() => {
    if (previewLoadedRef.current) return;
    previewLoadedRef.current = true;
    void loadPreview();
  }, [loadPreview]);

  useEffect(() => {
    lastSyncedUrlRef.current = buildUrl({
      catalog: catalogActive,
      q: query,
      page: pageNum,
      stock: withStock,
      category: categoryId,
      product: searchParams.get("product"),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!catalogActive) return;

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      replaceUrlIfChanged({
        catalog: true,
        q: query,
        page: pageNum,
        stock: withStock,
        category: categoryId,
        product: detailId,
      });
      void runSearch(query, pageNum, withStock, categoryId);
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [catalogActive, query, pageNum, withStock, categoryId, runSearch]);

  // Al cambiar de hoja: overlay + scroll inmediato; al terminar la API se reajusta.
  useEffect(() => {
    if (!catalogActive) {
      skipPageScrollRef.current = true;
      pendingPageScrollRef.current = false;
      setCatalogTransition(false);
      return;
    }
    if (skipPageScrollRef.current) {
      skipPageScrollRef.current = false;
      return;
    }
    pendingPageScrollRef.current = true;
    beginCatalogTransition();
  }, [catalogActive, pageNum, beginCatalogTransition]);

  useEffect(() => {
    if (!pendingPageScrollRef.current) return;
    if (loading) return;
    // Esperar a que los productos correspondan a la hoja pedida.
    if (!searchState || searchState.page !== pageNum) return;

    pendingPageScrollRef.current = false;
    const id = window.setTimeout(() => {
      scrollToCatalog();
    }, 0);
    return () => window.clearTimeout(id);
  }, [loading, products, pageNum, searchState, scrollToCatalog]);

  useEffect(() => {
    if (!catalogActive) return;
    replaceUrlIfChanged({
      catalog: true,
      q: query,
      page: pageNum,
      stock: withStock,
      category: categoryId,
      product: detailId,
    });
  }, [
    catalogActive,
    categoryId,
    detailId,
    pageNum,
    query,
    replaceUrlIfChanged,
    withStock,
  ]);

  const loadProductDetail = useCallback(
    async (id: string) => {
      const symbol = tmeSymbolFromId(id);
      if (!symbol) return;

      const cached = getEcProductById(id);

      setDetailId(id);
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
    },
    [L],
  );

  const prevLocaleRef = useRef(L);
  useEffect(() => {
    if (prevLocaleRef.current === L) return;
    prevLocaleRef.current = L;
    clearTmeProductCache();
    setPreview(null);
    setSearchState(null);
    previewLoadedRef.current = true;
    void loadPreview();
  }, [L, loadPreview]);

  const openProduct = useCallback(
    (id: string) => {
      void loadProductDetail(id);
    },
    [loadProductDetail],
  );

  const closeProduct = useCallback(() => {
    setDetailId(null);
    setDetailProduct(null);
  }, []);

  const productParam = searchParams.get("product");
  useEffect(() => {
    if (!productParam) {
      setDetailId(null);
      setDetailProduct(null);
      return;
    }
    void loadProductDetail(productParam);
  }, [productParam, loadProductDetail]);

  const statusMessage = useMemo(() => {
    if (!catalogActive) return null;
    if (!configured) return tmeShopCopy.notConfigured[L];
    if (error) return error;
    if (loading || catalogTransition) return null;
    if (products.length === 0) return tmeShopCopy.noResults[L];
    return null;
  }, [
    L,
    catalogActive,
    catalogTransition,
    configured,
    error,
    loading,
    products.length,
  ]);

  const showCatalogLoading =
    catalogActive && (catalogTransition || loading);

  const [portalReady, setPortalReady] = useState(false);
  useEffect(() => setPortalReady(true), []);

  const catalogPageLoadingOverlay =
    portalReady &&
    showCatalogLoading &&
    products.length > 0 &&
    typeof document !== "undefined"
      ? createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-void/75 px-4 backdrop-blur-[3px]"
            role="status"
            aria-live="polite"
            aria-busy="true"
            aria-label={tmeShopCopy.loading[L]}
          >
            <div className="flex w-full max-w-md flex-col items-center gap-3 rounded-2xl border border-accent/30 bg-graphite/95 p-4 shadow-[0_24px_64px_rgba(0,0,0,0.55)] backdrop-blur-md sm:p-5">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-accent-glow">
                {tmeShopCopy.page[L]} {pageNum}
                {totalPages > 1 ? ` / ${totalPages}` : ""}
              </p>
              <TmeSearchLoading label={tmeShopCopy.loading[L]} />
            </div>
          </div>,
          document.body,
        )
      : null;

  const productCountLabel =
    manufacturer?.productsCount != null
      ? manufacturer.productsCount
      : (preview?.total ?? total);

  return (
    <div className="tme-page relative min-w-0 flex-1 pb-[max(5.5rem,env(safe-area-inset-bottom))] lg:pb-0">
      <section className="relative isolate min-h-[min(72dvh,680px)] overflow-hidden border-b border-onSurface/8 sm:min-h-[min(68dvh,720px)]">
        <ManufacturerHeroVisual accentColor={page.heroAccent ?? "#e00814"} />

        <div className="relative z-[1] mx-auto flex min-h-[min(72dvh,680px)] max-w-7xl flex-col justify-center px-3 py-10 sm:min-h-[min(68dvh,720px)] sm:px-4 sm:py-14 lg:px-8 lg:py-16">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={tmeShopPaths.catalog}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-steel transition hover:text-accent-glow"
            >
              <ArrowLeft className="h-4 w-4" />
              {page.backCatalog[L]}
            </Link>
            <span className="text-steel/40">·</span>
            <Link
              href={tmeShopPaths.landing}
              className="text-sm font-medium text-steel transition hover:text-accent-glow"
            >
              {L === "es" ? "Landing TME" : "TME landing"}
            </Link>
          </div>

          <div className="mt-6 grid items-center gap-8 lg:mt-8 lg:grid-cols-[minmax(0,1fr)_minmax(220px,400px)] lg:gap-12">
          <motion.header
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: easOut }}
            className="order-2 min-w-0 max-w-xl lg:order-1 lg:max-w-2xl"
          >
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-accent-glow sm:text-xs">
              {page.eyebrow[L]}
            </p>
            <h1 className="mt-3 font-display text-[clamp(1.75rem,5vw,3.25rem)] font-extrabold leading-[1.12] tracking-tight text-heading">
              {page.headline[L]}
            </h1>
            <p className="mt-3 text-sm font-medium text-accent-glow/90 sm:text-base">
              {page.subhead[L]}
            </p>
            <p className="mt-5 text-sm leading-relaxed text-steel sm:text-base md:text-lg">
              {page.intro[L]}
            </p>

            <ul className="mt-6 flex min-h-[4.5rem] flex-wrap content-start gap-2 sm:min-h-[2.75rem] sm:gap-3">
              {page.highlights.map((line) => (
                <li
                  key={line.es}
                  className="inline-flex max-w-full items-center rounded-full border border-onSurface/10 bg-void/50 px-3 py-1.5 text-[10px] font-medium leading-snug text-steel backdrop-blur-sm sm:text-[11px]"
                >
                  <span className="uppercase tracking-wide">{line[L]}</span>
                </li>
              ))}
            </ul>

            {(productCountLabel > 0 || featuredCategories.length > 0) && (
              <p className="mt-5 font-mono text-[11px] text-steel/90 sm:text-xs">
                {productCountLabel > 0 && (
                  <span>
                    {productCountLabel.toLocaleString(L === "es" ? "es-MX" : "en-US")}{" "}
                    {L === "es" ? "referencias en TME" : "TME part numbers"}
                  </span>
                )}
                {productCountLabel > 0 && featuredCategories.length > 0 && (
                  <span className="mx-2 text-steel/40">·</span>
                )}
                {featuredCategories.length > 0 && (
                  <span>
                    {featuredCategories.length}{" "}
                    {L === "es" ? "categorías" : "categories"}
                  </span>
                )}
              </p>
            )}

            <div className="mt-8 flex w-full max-w-xl flex-col gap-3 sm:max-w-none sm:flex-row sm:flex-wrap sm:gap-4">
              <button
                type="button"
                onClick={() => activateCatalog()}
                className={primaryBtn}
              >
                {page.loadCatalogCta[L]}
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </button>
              {page.website && (
                <a
                  href={page.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={secondaryBtn}
                >
                  {L === "es" ? "Sitio del fabricante" : "Manufacturer site"}
                  <ExternalLink className="h-4 w-4" />
                </a>
              )}
            </div>
          </motion.header>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: easOut }}
            className="order-1 lg:order-2"
          >
            <div className="mx-auto w-full max-w-[280px] rounded-md border border-black/5 bg-white px-5 py-4 shadow-[0_18px_50px_rgba(0,0,0,0.28)] sm:max-w-[340px] lg:max-w-none lg:px-8 lg:py-7">
              <Image
                src={page.logoSrc}
                alt={page.displayName}
                width={480}
                height={220}
                priority
                unoptimized
                className="mx-auto h-auto max-h-24 w-full object-contain sm:max-h-32 lg:max-h-40"
                sizes="(max-width: 1024px) 280px, 400px"
              />
            </div>
          </motion.div>
          </div>
        </div>
      </section>

      <div className="relative mx-auto max-w-7xl px-3 py-12 sm:px-4 sm:py-16 lg:px-8">
        <motion.section
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.5, ease: easOut }}
          className="scroll-mt-28"
        >
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-accent-glow sm:text-xs">
            {L === "es" ? "Fabricante" : "Manufacturer"}
          </p>
          <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-heading sm:text-3xl">
            {page.aboutTitle[L]}
          </h2>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-steel sm:text-base">
            {page.aboutBody[L]}
          </p>
        </motion.section>

        <motion.section
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.5, ease: easOut }}
          className="mt-14 scroll-mt-28 sm:mt-16"
        >
          <h2 className="font-display text-2xl font-semibold tracking-tight text-heading sm:text-3xl">
            {page.strengthsTitle[L]}
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {page.strengths.map((item, i) => (
              <motion.div
                key={item.title.es}
                initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-30px" }}
                transition={{ duration: 0.45, ease: easOut, delay: i * 0.05 }}
                className="rounded-2xl border border-onSurface/10 bg-graphite/40 p-5 shadow-glass backdrop-blur-xl sm:p-6"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent-glow">
                  <ShieldCheck className="h-4 w-4" aria-hidden />
                </span>
                <h3 className="mt-4 font-display text-base font-semibold text-heading sm:text-lg">
                  {item.title[L]}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-steel">
                  {item.body[L]}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.section>

        <motion.section
          id="categorias"
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.5, ease: easOut }}
          className="mt-14 scroll-mt-28 sm:mt-16"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-accent-glow sm:text-xs">
                {L === "es" ? "Explorar por familia" : "Browse by family"}
              </p>
              <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-heading sm:text-3xl">
                {page.categoriesTitle[L]}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-steel sm:text-base">
                {page.categoriesLead[L]}
              </p>
            </div>
            <button
              type="button"
              onClick={() => activateCatalog({ categoryId: null })}
              className="inline-flex shrink-0 items-center gap-2 self-start text-sm font-semibold text-accent-glow transition hover:text-accent sm:self-auto"
            >
              {page.viewAllCatalogCta[L]}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-8">
            {previewLoading && featuredCategories.length === 0 ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-28 animate-pulse rounded-2xl border border-onSurface/8 bg-onSurface/4"
                  />
                ))}
              </div>
            ) : previewError && featuredCategories.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-ember/30 bg-ember/5 px-6 py-10 text-center text-sm text-ember">
                {previewError}
              </p>
            ) : featuredCategories.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-onSurface/14 bg-onSurface/3 px-6 py-10 text-center text-sm text-steel">
                {tmeShopCopy.categoriesIdle[L]}
              </p>
            ) : (
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {featuredCategories.map((category, i) => (
                  <motion.li
                    key={category.id}
                    initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                    whileInView={
                      reduceMotion ? undefined : { opacity: 1, y: 0 }
                    }
                    viewport={{ once: true, margin: "-20px" }}
                    transition={{
                      duration: 0.4,
                      ease: easOut,
                      delay: Math.min(i, 8) * 0.03,
                    }}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        activateCatalog({ categoryId: category.id })
                      }
                      className="group flex h-full w-full flex-col rounded-2xl border border-onSurface/10 bg-graphite/40 p-4 text-left shadow-glass backdrop-blur-xl transition hover:-translate-y-0.5 hover:border-accent/35 hover:bg-accent/[0.06] sm:p-5"
                    >
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-accent/25 bg-accent/10 text-accent-glow transition group-hover:border-accent/45">
                        <Layers className="h-4 w-4" aria-hidden />
                      </span>
                      <span className="mt-3 font-display text-base font-semibold leading-snug text-heading sm:text-lg">
                        {category.name}
                      </span>
                      <span className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] text-steel">
                        {category.productsCount != null && (
                          <span>
                            {category.productsCount.toLocaleString(
                              L === "es" ? "es-MX" : "en-US",
                            )}{" "}
                            {L === "es" ? "productos" : "products"}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 font-sans text-xs font-semibold text-accent-glow opacity-90 transition group-hover:opacity-100">
                          {page.browseCategoryCta[L]}
                          <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                        </span>
                      </span>
                    </button>
                  </motion.li>
                ))}
              </ul>
            )}
          </div>
        </motion.section>

        {!catalogActive && (
          <motion.section
            id="populares"
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, ease: easOut }}
            className="mt-14 scroll-mt-28 sm:mt-16"
          >
            {previewLoading && popularProducts.length === 0 ? (
              <div className="space-y-4">
                <div className="h-8 w-64 animate-pulse rounded bg-onSurface/6" />
                <div className="flex gap-4 overflow-hidden">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-80 w-[min(85vw,300px)] shrink-0 animate-pulse rounded-2xl border border-onSurface/8 bg-onSurface/4 sm:w-[320px]"
                    />
                  ))}
                </div>
              </div>
            ) : previewError && popularProducts.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-ember/30 bg-ember/5 px-6 py-10 text-center text-sm text-ember">
                {previewError}
              </p>
            ) : popularProducts.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-onSurface/14 bg-onSurface/3 px-6 py-14 text-center">
                <PackageSearch
                  className="h-11 w-11 text-accent-glow/70"
                  strokeWidth={1.25}
                />
                <p className="mt-4 max-w-md text-sm text-steel">
                  {tmeShopCopy.noResults[L]}
                </p>
                <button
                  type="button"
                  onClick={() => activateCatalog()}
                  className={`${primaryBtn} mt-6`}
                >
                  {page.loadCatalogCta[L]}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <ManufacturerPopularCarousel
                products={popularProducts}
                onOpen={openProduct}
                title={page.popularTitle[L]}
                lead={page.popularLead[L]}
                viewAllLabel={page.viewAllCatalogCta[L]}
                onViewAll={() => activateCatalog({ categoryId: null })}
              />
            )}
          </motion.section>
        )}

        <section
          ref={catalogSectionRef}
          id="catalogo"
          className={`scroll-mt-28 border-t border-onSurface/8 pt-12 sm:pt-16 ${
            catalogActive ? "mt-10 sm:mt-12" : "mt-16 sm:mt-20"
          }`}
        >
          <div className="max-w-2xl">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-accent-glow sm:text-xs">
              {tmeShopCopy.tmeBadge[L]}
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-heading sm:text-3xl">
              {page.catalogTitle[L]}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-steel sm:text-base">
              {page.catalogLead[L]}
            </p>
          </div>

          {!catalogActive ? (
            <div className="mt-10 flex flex-col items-center justify-center rounded-2xl border border-dashed border-onSurface/14 bg-onSurface/3 px-6 py-14 text-center sm:py-16">
              <PackageSearch
                className="h-12 w-12 text-accent-glow/70"
                strokeWidth={1.25}
              />
              <p className="mt-4 max-w-md text-sm text-steel">
                {page.catalogLead[L]}
              </p>
              <button
                type="button"
                onClick={() => activateCatalog()}
                className={`${primaryBtn} mt-6`}
              >
                {page.loadCatalogCta[L]}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="mt-10 pb-28 lg:pb-8">
              <div className="min-w-0">
                <div className="mb-6 overflow-hidden rounded-2xl border border-onSurface/8 bg-void/90 shadow-glass backdrop-blur-xl">
                  <div className="border-b border-onSurface/8 px-4 py-2.5 sm:px-5">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent-glow">
                      {tmeShopCopy.filtersPanel[L]}
                    </span>
                  </div>
                  <div className="space-y-4 p-4 sm:p-5">
                    <div className="relative">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-steel" />
                      <input
                        type="search"
                        value={query}
                        onChange={(e) => {
                          setPageNum(1);
                          setCategoryId(null);
                          setQuery(e.target.value);
                        }}
                        placeholder={page.searchPlaceholder[L]}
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

                    <div
                      className={`space-y-4 ${mobileFiltersOpen ? "block" : "hidden lg:block"}`}
                    >
                      <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-onSurface/10 bg-onSurface/3 px-3 py-2.5 text-sm text-frost">
                        <input
                          type="checkbox"
                          checked={withStock}
                          onChange={(e) => {
                            setPageNum(1);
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
                              {manufacturer.name}
                            </span>
                          )}
                        </div>

                        {categories.length > 0 ? (
                          <div className="flex max-h-52 flex-wrap gap-2 overflow-y-auto pr-1 sm:max-h-64">
                            <TmeFilterChip
                              active={!categoryId}
                              label={tmeShopCopy.categoryAll[L]}
                              onClick={() => {
                                setPageNum(1);
                                setCategoryId(null);
                                beginCatalogTransition();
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
                                  setPageNum(1);
                                  setCategoryId(category.id);
                                  beginCatalogTransition();
                                }}
                              />
                            ))}
                          </div>
                        ) : loading ? (
                          <p className="text-xs text-steel">
                            {tmeShopCopy.loading[L]}
                          </p>
                        ) : (
                          <p className="rounded-xl border border-dashed border-onSurface/12 bg-onSurface/2 px-3 py-2.5 text-xs text-steel/80">
                            {tmeShopCopy.categoriesIdle[L]}
                          </p>
                        )}
                      </div>
                    </div>

                    <p className="font-mono text-[11px] text-steel">
                      {showCatalogLoading ? (
                        <span className="inline-flex items-center gap-2">
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          {tmeShopCopy.loading[L]}
                        </span>
                      ) : (
                        <>
                          {total} {tmeShopCopy.results[L]}
                        </>
                      )}
                    </p>
                  </div>
                </div>

                {statusMessage && products.length === 0 && !showCatalogLoading ? (
                  <p
                    className={`rounded-2xl border border-dashed px-6 py-12 text-center text-sm ${
                      !configured || error
                        ? "border-ember/30 bg-ember/5 text-ember"
                        : "border-onSurface/14 bg-onSurface/3 text-steel"
                    }`}
                  >
                    {statusMessage}
                  </p>
                ) : showCatalogLoading && products.length === 0 ? (
                  <div className="flex min-h-[18rem] items-center justify-center rounded-2xl border border-onSurface/10 bg-graphite px-5 py-8 shadow-[0_16px_48px_rgba(15,21,32,0.06)] sm:min-h-[22rem]">
                    <TmeSearchLoading label={tmeShopCopy.loading[L]} />
                  </div>
                ) : (
                  <>
                    <div className="relative">
                      <div
                        ref={catalogResultsRef}
                        className="pointer-events-none h-px w-full scroll-mt-[calc(env(safe-area-inset-top)+4.5rem)] sm:scroll-mt-24"
                        aria-hidden
                      />
                      <ul
                        className={`${productGridClass} transition-[opacity,filter] duration-200 ${
                          showCatalogLoading
                            ? "pointer-events-none opacity-35 blur-[1.5px]"
                            : ""
                        }`}
                        aria-busy={showCatalogLoading}
                      >
                        {products.map((product) => (
                          <li key={product.id} className="min-w-0">
                            <ShopProductCard
                              product={product}
                              onOpen={openProduct}
                              showBrandLandingLink={false}
                              hideQuote
                              addLabel={tmeLandingCopy.ctaAddToQuoteList[L]}
                            />
                          </li>
                        ))}
                      </ul>
                    </div>

                    {totalPages > 1 && (
                      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                        <button
                          type="button"
                          disabled={pageNum <= 1 || showCatalogLoading}
                          onClick={() => {
                            setPageNum((p) => Math.max(1, p - 1));
                          }}
                          className="rounded-full border border-onSurface/12 px-4 py-2 text-sm font-semibold text-frost transition hover:border-accent/35 disabled:opacity-40"
                        >
                          {tmeShopCopy.prev[L]}
                        </button>
                        <span className="font-mono text-xs text-steel">
                          {tmeShopCopy.page[L]} {pageNum} / {totalPages}
                        </span>
                        <button
                          type="button"
                          disabled={pageNum >= totalPages || showCatalogLoading}
                          onClick={() => {
                            setPageNum((p) => p + 1);
                          }}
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
          )}
        </section>
      </div>

      {catalogPageLoadingOverlay}

      <ShopProductSheet
        product={detailLoading && !detailProduct ? null : detailProduct}
        onClose={closeProduct}
        showBrandLandingLink={false}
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
          onClick={() => {
            if (!catalogActive) {
              activateCatalog();
              return;
            }
            setMobileFiltersOpen(true);
            scrollToCatalog();
          }}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-accent/40 bg-onSurface/6 px-3 py-2.5 text-sm font-bold text-accent-glow"
        >
          <SlidersHorizontal className="h-5 w-5 shrink-0" />
          <span className="truncate">
            {catalogActive
              ? tmeShopCopy.filtersPanel[L]
              : page.loadCatalogCta[L]}
          </span>
        </button>
        <Link
          href={cartHrefWithReturn(browseHref)}
          onClick={() =>
            rememberShopBrowse({
              href: browseHref,
              kind: "tme-manufacturer",
              labelEs: browseLabelEs,
              labelEn: browseLabelEn,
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
