"use client";

import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Filter,
  Search,
  ShoppingBag,
  SlidersHorizontal,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { ShopProductCard } from "@/components/electronic-components/shop/ShopProductCard";
import { ShopProductSheet } from "@/components/electronic-components/shop/ShopProductSheet";
import { useEcQuote } from "@/contexts/ec-quote-context";
import { useLanguage } from "@/contexts/language-context";
import { ecShopBrands } from "@/data/ec-shop-catalog";
import {
  ecShopCategories,
  ecShopCopy,
  ecShopLineFilters,
  ecShopMirSubFilters,
} from "@/data/ec-shop-content";
import type { EcShopCategoryId, EcShopLineFilter } from "@/data/ec-shop-types";
import type { Locale } from "@/data/navigation";
import { useRememberShopBrowse } from "@/hooks/use-remember-shop-browse";
import {
  defaultShopFilters,
  filterEcShopProducts,
  getEcProductById,
  type EcMirSubFilter,
  type EcShopFilters,
} from "@/lib/ec-shop-utils";
import { shopBrowseKindFromTiendaLine, cartHrefWithReturn, rememberShopBrowse } from "@/lib/shop-browse-return";

const CATEGORY_IDS = Object.keys(ecShopCategories) as EcShopCategoryId[];
const LINE_FILTER_IDS = Object.keys(ecShopLineFilters) as EcShopLineFilter[];
const MIR_SUB_IDS = Object.keys(ecShopMirSubFilters) as EcMirSubFilter[];
function countActiveFilters(filters: EcShopFilters): number {
  let n = 0;
  if (filters.q.trim()) n++;
  if (filters.line !== "all") n++;
  if (filters.category !== "all") n++;
  if (filters.brand !== "all") n++;
  if (filters.stock !== "all") n++;
  if (filters.sort !== "relevance") n++;
  if (filters.line === "mir" && filters.mirSub !== "all") n++;
  return n;
}

export function ElectronicShopPageClient() {
  const { locale } = useLanguage();
  const L: Locale = locale === "es" ? "es" : "en";
  const { count } = useEcQuote();
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const [filters, setFilters] = useState<EcShopFilters>(defaultShopFilters);
  const [lineUrlReady, setLineUrlReady] = useState(false);

  // Aplicar ?line= / ?mirSub= al montar y cuando cambia la URL (vuelta desde el carrito).
  useEffect(() => {
    const lineRaw = searchParams.get("line");
    const line =
      lineRaw && LINE_FILTER_IDS.includes(lineRaw as EcShopLineFilter)
        ? (lineRaw as EcShopLineFilter)
        : "all";
    const mirRaw = searchParams.get("mirSub");
    const mirSub =
      line === "mir" && mirRaw && MIR_SUB_IDS.includes(mirRaw as EcMirSubFilter)
        ? (mirRaw as EcMirSubFilter)
        : "all";
    setFilters((prev) =>
      prev.line === line && prev.mirSub === mirSub
        ? prev
        : { ...prev, line, mirSub },
    );
    setLineUrlReady(true);
  }, [searchParams]);

  const browseMeta = shopBrowseKindFromTiendaLine(filters.line);
  const browseHref = useMemo(() => {
    const params = new URLSearchParams();
    if (filters.line !== "all") params.set("line", filters.line);
    if (filters.line === "mir" && filters.mirSub !== "all") {
      params.set("mirSub", filters.mirSub);
    }
    const qs = params.toString();
    return qs ? `${pathname}?${qs}` : pathname;
  }, [filters.line, filters.mirSub, pathname]);

  useRememberShopBrowse({
    href: browseHref,
    kind: browseMeta.kind,
    labelEs: browseMeta.labelEs,
    labelEn: browseMeta.labelEn,
    enabled: lineUrlReady,
  });

  // Escribir ?line= solo después de hidratar desde la URL (no borrar el return).
  useEffect(() => {
    if (!lineUrlReady) return;
    const params = new URLSearchParams(searchParams.toString());
    const prevLine = params.get("line");
    const prevMir = params.get("mirSub");
    if (filters.line === "all") params.delete("line");
    else params.set("line", filters.line);
    if (filters.line === "mir" && filters.mirSub !== "all") {
      params.set("mirSub", filters.mirSub);
    } else {
      params.delete("mirSub");
    }
    const nextLine = params.get("line");
    const nextMir = params.get("mirSub");
    if (prevLine === nextLine && prevMir === nextMir) return;
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [
    filters.line,
    filters.mirSub,
    lineUrlReady,
    pathname,
    router,
    searchParams,
  ]);

  const [detailId, setDetailId] = useState<string | null>(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [scrollMinimized, setScrollMinimized] = useState(false);
  const [panelPinnedOpen, setPanelPinnedOpen] = useState(false);
  /** Colapsado manualmente desde el panel superior (sin depender del scroll). */
  const [filtersDismissed, setFiltersDismissed] = useState(false);
  /** Evita colapsar el panel antes del primer layout estable (reduce CLS). */
  const [scrollSyncReady, setScrollSyncReady] = useState(false);

  const catalogSentinelRef = useRef<HTMLDivElement>(null);
  const scrollMinimizedAtRef = useRef(0);

  const products = useMemo(() => filterEcShopProducts(filters), [filters]);
  const detailProduct = detailId ? getEcProductById(detailId) : null;
  const activeFilterCount = countActiveFilters(filters);
  const panelExpanded =
    !scrollSyncReady ||
    panelPinnedOpen ||
    (!scrollMinimized && !filtersDismissed);
  const setFilter = <K extends keyof EcShopFilters>(
    key: K,
    value: EcShopFilters[K],
  ) => setFilters((f) => ({ ...f, [key]: value }));

  const openProduct = useCallback(
    (id: string) => {
      if (!getEcProductById(id)) return;
      setDetailId(id);
      const params = new URLSearchParams(searchParams.toString());
      params.set("product", id);
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  const closeProduct = useCallback(() => {
    setDetailId(null);
    const params = new URLSearchParams(searchParams.toString());
    if (!params.has("product")) return;
    params.delete("product");
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [pathname, router, searchParams]);

  useEffect(() => {
    const id = searchParams.get("product");
    if (!id) {
      setDetailId(null);
      return;
    }
    if (getEcProductById(id)) {
      setDetailId(id);
    }
  }, [searchParams]);

  const openFiltersPanel = useCallback(() => {
    setFiltersDismissed(false);
    setPanelPinnedOpen(scrollMinimized);
    setMobileFiltersOpen(true);
    if (scrollMinimized) {
      catalogSentinelRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [scrollMinimized]);

  const minimizeFiltersPanel = useCallback(() => {
    setFiltersDismissed(true);
    setPanelPinnedOpen(false);
    setMobileFiltersOpen(false);
  }, []);

  // Sentinel antes del catálogo. Al colapsar el panel cambia la altura del flujo y puede
  // re-disparar el observer; el cooldown evita re-expandir de inmediato (parpadeo).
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
          if (debounceId) clearTimeout(debounceId);
          if (!entry.isIntersecting) {
            debounceId = setTimeout(() => {
              scrollMinimizedAtRef.current = Date.now();
              setScrollMinimized(true);
              setFiltersDismissed(true);
              setScrollSyncReady(true);
            }, 60);
            return;
          }
          debounceId = setTimeout(() => {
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

  const filterPanelInner = (
    <>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-steel" />
        <input
          type="search"
          value={filters.q}
          onChange={(e) => setFilter("q", e.target.value)}
          placeholder={ecShopCopy.searchPlaceholder[L]}
          className="w-full rounded-xl border border-onSurface/10 bg-onSurface/4 py-2.5 pl-10 pr-3 text-sm text-frost placeholder:text-steel/70 focus:border-accent/40 focus:outline-none focus:ring-1 focus:ring-accent/25"
        />
      </div>

      <button
        type="button"
        className="flex w-full items-center justify-between rounded-xl border border-onSurface/10 bg-onSurface/3 px-3 py-2.5 text-sm font-semibold text-frost lg:hidden"
        onClick={() => setMobileFiltersOpen((o) => !o)}
      >
        <span className="inline-flex items-center gap-2">
          <Filter className="h-4 w-4 text-accent" />
          {ecShopCopy.filterCategory[L]}
        </span>
        <span className="font-mono text-xs text-steel">
          {products.length} {ecShopCopy.results[L]}
        </span>
      </button>

      <div
        className={`space-y-4 ${mobileFiltersOpen ? "block" : "hidden lg:block"}`}
      >
        <div>
          <p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-steel">
            {ecShopCopy.filterLine[L]}
          </p>
          <div className="flex flex-wrap gap-2">
            {LINE_FILTER_IDS.map((id) => (
              <FilterChip
                key={id}
                active={filters.line === id}
                onClick={() => {
                  setFilter("line", id);
                  if (id === "e-series" || id === "ur-series" || id === "g-series") {
                    setFilter("category", "cobots");
                  } else if (id === "mir") {
                    setFilter("category", "all");
                    setFilter("mirSub", "all");
                  } else {
                    setFilter("mirSub", "all");
                  }
                }}
                label={ecShopLineFilters[id][L]}
              />
            ))}
          </div>
        </div>

        {filters.line === "mir" && (
          <>
            <div>
              <p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-steel">
                {ecShopCopy.mirSubline[L]}
              </p>
              <div className="flex flex-wrap gap-2">
                {MIR_SUB_IDS.map((id) => (
                  <FilterChip
                    key={id}
                    active={filters.mirSub === id}
                    onClick={() => {
                      setFilter("mirSub", id);
                      if (id === "mc") setFilter("category", "cobots");
                      else if (id === "amr") setFilter("category", "amr");
                      else if (id === "solution")
                        setFilter("category", "automation");
                    }}
                    label={ecShopMirSubFilters[id][L]}
                  />
                ))}
              </div>
            </div>
          </>
        )}

        <div className="flex flex-wrap gap-2">
          <p className="mb-2 w-full font-mono text-[10px] font-semibold uppercase tracking-wider text-steel">
            {ecShopCopy.filterCategory[L]}
          </p>
          <FilterChip
            active={filters.category === "all"}
            onClick={() => setFilter("category", "all")}
            label={ecShopCopy.all[L]}
          />
          {CATEGORY_IDS.map((id) => (
            <FilterChip
              key={id}
              active={filters.category === id}
              onClick={() => setFilter("category", id)}
              label={ecShopCategories[id][L]}
            />
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-xs font-medium text-steel">
            {ecShopCopy.filterBrand[L]}
            <select
              value={filters.brand}
              onChange={(e) =>
                setFilter("brand", e.target.value as EcShopFilters["brand"])
              }
              className="mt-1.5 w-full rounded-xl border border-onSurface/10 bg-onSurface/4 px-3 py-2 text-sm text-frost focus:border-accent/40 focus:outline-none"
            >
              <option value="all">{ecShopCopy.all[L]}</option>
              {ecShopBrands.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-xs font-medium text-steel">
            {ecShopCopy.sortLabel[L]}
            <select
              value={filters.sort}
              onChange={(e) =>
                setFilter("sort", e.target.value as EcShopFilters["sort"])
              }
              className="mt-1.5 w-full rounded-xl border border-onSurface/10 bg-onSurface/4 px-3 py-2 text-sm text-frost focus:border-accent/40 focus:outline-none"
            >
              <option value="relevance">{ecShopCopy.sortRelevance[L]}</option>
              <option value="brand">{ecShopCopy.sortBrand[L]}</option>
              <option value="lead">{ecShopCopy.sortLead[L]}</option>
            </select>
          </label>
        </div>
      </div>

      <p className="font-mono text-[11px] text-steel">
        {products.length} {ecShopCopy.results[L]}
      </p>
    </>
  );

  return (
    <div className="relative min-w-0 flex-1">
      <div className="relative mx-auto max-w-7xl px-3 py-12 pb-28 sm:px-4 sm:py-16 sm:pb-16 lg:px-8 lg:py-20 lg:pb-20">
        <Link
          href="/electronic-components"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-steel transition hover:text-accent-glow"
        >
          <ArrowLeft className="h-4 w-4" />
          {ecShopCopy.backEc[L]}
        </Link>

        <header className="mt-6 max-w-3xl">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-accent-glow sm:text-xs">
            {ecShopCopy.eyebrow[L]}
          </p>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-heading sm:text-4xl md:text-5xl">
            {ecShopCopy.title[L]}
          </h1>
          <p className="mt-5 text-sm leading-relaxed text-steel sm:text-base md:text-lg">
            {ecShopCopy.lead[L]}
          </p>
        </header>

        <ul className="mt-8 flex min-h-[4.5rem] flex-wrap content-start gap-2 sm:min-h-[2.75rem] sm:gap-3">
          {ecShopCopy.trust.map((line) => (
            <li
              key={line.es}
              className="inline-flex max-w-full items-center rounded-full border border-onSurface/10 bg-onSurface/4 px-3 py-1.5 text-[10px] font-medium leading-snug text-steel sm:text-[11px]"
            >
              <span className="uppercase tracking-wide">{line[L]}</span>
            </li>
          ))}
        </ul>

        <div
          ref={catalogSentinelRef}
          className="pointer-events-none mt-10 h-px w-full"
          aria-hidden
        />

        <div>
          <div className="min-w-0">
            <div className="sticky top-[calc(env(safe-area-inset-top)+3.5rem)] z-20 mb-6 min-h-[3.25rem] [overflow-anchor:none] sm:top-16">
              {panelExpanded ? (
                <div className="overflow-hidden rounded-2xl border border-onSurface/8 bg-void/90 shadow-glass backdrop-blur-xl">
                  <div className="flex items-center justify-between gap-2 border-b border-onSurface/8 px-4 py-2.5 sm:px-5">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent-glow">
                      {ecShopCopy.filtersPanel[L]}
                    </span>
                    <button
                      type="button"
                      onClick={minimizeFiltersPanel}
                      className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold text-steel transition hover:bg-onSurface/6 hover:text-frost"
                      aria-label={ecShopCopy.minimizeFilters[L]}
                    >
                      <ChevronDown className="h-4 w-4" />
                      <span className="hidden sm:inline">
                        {ecShopCopy.minimizeFilters[L]}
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
                  aria-expanded={false}
                  aria-label={ecShopCopy.openFilters[L]}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <SlidersHorizontal className="h-4 w-4 shrink-0 text-accent" />
                    <span className="truncate font-mono text-[10px] font-semibold uppercase tracking-wider text-accent-glow sm:text-xs">
                      {ecShopCopy.filtersPanel[L]}
                    </span>
                    {activeFilterCount > 0 && (
                      <span className="shrink-0 rounded-full bg-accent px-2 py-0.5 font-mono text-[10px] font-bold text-void">
                        {activeFilterCount}
                      </span>
                    )}
                  </span>
                  <span className="flex shrink-0 items-center gap-2">
                    <span className="hidden font-mono text-[10px] text-steel sm:inline">
                      {products.length} {ecShopCopy.results[L]}
                    </span>
                    <ChevronUp className="h-4 w-4 text-steel" aria-hidden />
                  </span>
                </button>
              )}
            </div>

            {products.length === 0 ? (
              <p className="mt-12 rounded-2xl border border-dashed border-onSurface/14 bg-onSurface/3 px-6 py-12 text-center text-sm text-steel">
                {ecShopCopy.noResults[L]}
              </p>
            ) : (
              <>
                <h2 className="sr-only">{ecShopCopy.catalogHeading[L]}</h2>
                <ul className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-3">
                {products.map((product) => (
                  <li key={product.id}>
                    <ShopProductCard
                      product={product}
                      onOpen={openProduct}
                    />
                  </li>
                ))}
                </ul>
              </>
            )}
          </div>
        </div>
      </div>

      <ShopProductSheet
        product={detailProduct ?? null}
        onClose={closeProduct}
      />

      <div
        className="fixed inset-x-0 bottom-0 z-[56] grid min-h-[4.25rem] grid-cols-2 gap-2 border-t border-onSurface/10 bg-graphite/98 p-3 shadow-[0_-12px_40px_rgba(0,0,0,0.35)] backdrop-blur-xl pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden"
        role="toolbar"
        aria-label={L === "es" ? "Acciones de tienda" : "Shop actions"}
      >
        <button
          type="button"
          onClick={openFiltersPanel}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-accent/40 bg-onSurface/6 px-3 py-2.5 text-sm font-bold text-accent-glow"
          aria-label={ecShopCopy.openFilters[L]}
        >
          <SlidersHorizontal className="h-5 w-5 shrink-0" />
          <span className="truncate">{ecShopCopy.filtersPanel[L]}</span>
          {activeFilterCount > 0 && (
            <span className="shrink-0 rounded-full bg-accent px-2 py-0.5 font-mono text-xs text-void">
              {activeFilterCount}
            </span>
          )}
        </button>
        <Link
          href={cartHrefWithReturn(browseHref)}
          onClick={() =>
            rememberShopBrowse({
              href: browseHref,
              kind: browseMeta.kind,
              labelEs: browseMeta.labelEs,
              labelEn: browseMeta.labelEn,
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

function FilterChip({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
        active
          ? "bg-accent/20 text-accent-glow ring-1 ring-accent/40"
          : "bg-onSurface/4 text-steel hover:bg-onSurface/8 hover:text-frost"
      }`}
    >
      {label}
    </button>
  );
}
