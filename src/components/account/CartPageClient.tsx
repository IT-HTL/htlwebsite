/**
 * Página de carrito / lista de cotización (`/cuenta/carrito`).
 * Desktop: lista + panel sticky. Móvil: lista densa + CTA fija inferior.
 */

"use client";

import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  Mail,
  Minus,
  Package,
  Plus,
  Search,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

import { TmeQuoteComposeModal } from "@/components/electronic-components/shop/TmeQuoteComposeModal";
import { ShopProductSheet } from "@/components/electronic-components/shop/ShopProductSheet";
import { TmeImportLeadNote } from "@/components/electronic-components/shop/TmeImportLeadNote";
import { QuoteDiscountPickerModal } from "@/components/account/QuoteDiscountPickerModal";
import { useAuth } from "@/contexts/auth-context";
import { useEcQuote } from "@/contexts/ec-quote-context";
import { useLanguage } from "@/contexts/language-context";
import { useUserDiscounts } from "@/contexts/user-discounts-context";
import { ecShopCopy } from "@/data/ec-shop-content";
import type { EcShopProduct } from "@/data/ec-shop-types";
import type { Locale } from "@/data/navigation";
import { tmeLandingPaths } from "@/data/tme-landing-content";
import { fetchAddresses, pickCartShippingAddress } from "@/lib/account-service";
import { getEcProductById } from "@/lib/ec-shop-utils";
import {
  resolveBrowseReturnForCart,
  type ShopBrowseReturn,
} from "@/lib/shop-browse-return";
import type { QuoteDiscount } from "@/lib/staff-special-discounts";
import { createClient } from "@/lib/supabase/client";
import {
  saveUserPurchaseOrder,
  stagePendingPurchaseOrder,
} from "@/lib/purchase-orders";
import { tmeSymbolFromId } from "@/lib/tme-mapper";
import { registerTmeProducts } from "@/lib/tme-product-cache";
import type { ShippingAddress } from "@/types/user-management";

function formatAddressLines(addr: ShippingAddress) {
  const line1 = [
    addr.street,
    addr.exterior_number,
    addr.interior_number ? `Int. ${addr.interior_number}` : null,
  ]
    .filter(Boolean)
    .join(" ");
  const line2 = [addr.neighborhood, addr.city].filter(Boolean).join(", ");
  const line3 = `CP ${addr.postal_code} · ${addr.country}`;
  return { line1, line2, line3 };
}

export function CartPageClient() {
  const { locale } = useLanguage();
  const L: Locale = locale === "es" ? "es" : "en";
  const router = useRouter();
  const { user, loading: authLoading, configured } = useAuth();
  const { resolved, setQty, removeLine, clear, hydrated } = useEcQuote();
  const { ready: quoteReady, pending: quotePending } = useUserDiscounts();
  const [discountPickerOpen, setDiscountPickerOpen] = useState(false);
  const [composeOpen, setComposeOpen] = useState(false);
  const [detailProduct, setDetailProduct] = useState<EcShopProduct | null>(
    null,
  );
  const [detailLoading, setDetailLoading] = useState(false);
  const [address, setAddress] = useState<ShippingAddress | null>(null);
  const [addressLoading, setAddressLoading] = useState(false);
  const [tmeSearchQuery, setTmeSearchQuery] = useState("");
  const searchParams = useSearchParams();
  const [browseReturn, setBrowseReturn] = useState<ShopBrowseReturn | null>(
    null,
  );

  const goTmeSearch = useCallback(() => {
    const trimmed = tmeSearchQuery.trim();
    if (trimmed.length < 2) return;
    router.push(
      `${tmeLandingPaths.page}?q=${encodeURIComponent(trimmed)}#tme-busqueda-resultados`,
    );
  }, [router, tmeSearchQuery]);

  useEffect(() => {
    setBrowseReturn(resolveBrowseReturnForCart(searchParams.get("from")));
  }, [searchParams]);

  useEffect(() => {
    if (authLoading) return;
    if (!configured || !user) {
      setAddress(null);
      setAddressLoading(false);
      return;
    }
    let cancelled = false;
    setAddressLoading(true);
    void (async () => {
      try {
        const supabase = createClient();
        if (!supabase) return;
        const list = await fetchAddresses(supabase, user.id);
        if (!cancelled) setAddress(pickCartShippingAddress(list));
      } catch {
        if (!cancelled) setAddress(null);
      } finally {
        if (!cancelled) setAddressLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [authLoading, configured, user]);

  const uniqueLines = resolved.length;
  const unitTotal = useMemo(
    () => resolved.reduce((sum, l) => sum + l.qty, 0),
    [resolved],
  );
  const tmeLines = useMemo(
    () => resolved.filter((l) => l.product.tmeSource).length,
    [resolved],
  );
  const htlLines = uniqueLines - tmeLines;

  const openProduct = useCallback(
    async (product: EcShopProduct) => {
      if (!product.tmeSource) {
        setDetailProduct(getEcProductById(product.id) ?? product);
        return;
      }

      const symbol = tmeSymbolFromId(product.id);
      setDetailProduct(product);
      if (!symbol) return;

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
          setDetailProduct(
            getEcProductById(data.product.id) ?? data.product,
          );
        }
      } finally {
        setDetailLoading(false);
      }
    },
    [L],
  );

  const startMailtoFlow = (_discounts: QuoteDiscount[]) => {
    setDiscountPickerOpen(false);
    window.setTimeout(() => {
      setComposeOpen(true);
    }, 80);
  };

  const requestQuote = () => {
    if (resolved.length === 0) return;
    const lines = resolved.map(({ product, qty }) => ({ product, qty }));
    const next = "/cuenta/panel/cotizaciones";
    if (!user) {
      const staged = stagePendingPurchaseOrder(lines);
      if (!staged) return;
      clear();
      const params = new URLSearchParams({
        next,
        from: "quote",
      });
      router.push(`/cuenta/registro?${params.toString()}`);
      return;
    }
    const saved = saveUserPurchaseOrder(user.id, lines);
    if (!saved) return;
    clear();
    router.push(`${next}?guide=1`);
  };

  const copy = {
    title: { es: "Carrito", en: "Cart" },
    subtitle: {
      es: "Ajusta cantidades y genera tu cotización HTL.",
      en: "Adjust quantities and generate your HTL quote.",
    },
    empty: {
      es: "Tu carrito está vacío. Explora el marketplace o el catálogo TME.",
      en: "Your cart is empty. Browse the marketplace or TME catalog.",
    },
    shopHtl: { es: "Marketplace HTL", en: "HTL Marketplace" },
    shopTme: { es: "Catálogo TME", en: "TME Catalog" },
    clear: { es: "Vaciar", en: "Clear" },
    units: { es: "und", en: "pcs" },
    summary: { es: "Resumen", en: "Summary" },
    lines: { es: "Líneas", en: "Lines" },
    pieces: { es: "Piezas", en: "Pieces" },
    fromHtl: { es: "HTL", en: "HTL" },
    fromTme: { es: "TME", en: "TME" },
    shipTo: { es: "Envío", en: "Shipping" },
    defaultBadge: { es: "Predet.", en: "Default" },
    noAddress: {
      es: "Sin dirección visible para el carrito.",
      en: "No cart-visible address yet.",
    },
    guestAddress: {
      es: "Inicia sesión para ver tu dirección.",
      en: "Sign in to see your address.",
    },
    manageAddress: {
      es: "Administrar",
      en: "Manage",
    },
    addAddress: {
      es: "Agregar dirección",
      en: "Add address",
    },
    signIn: { es: "Iniciar sesión", en: "Sign in" },
    quoteHint: {
      es: "Para enviar la cotización necesitas tu cuenta HTL. La lista se guarda como orden de compra.",
      en: "Sending a quote needs your HTL account. The list is saved as a purchase order.",
    },
    continueExploring: {
      es: "Seguir explorando productos",
      en: "Continue exploring products",
    },
    tmeSearchLabel: {
      es: "¿Buscas algún otro producto?",
      en: "Are you looking for another product?",
    },
    tmeSearchPlaceholder: {
      es: "Escribe un MPN o símbolo (ej. 1N4148)",
      en: "Enter an MPN or symbol (e.g. 1N4148)",
    },
    tmeSearchButton: {
      es: "Buscar",
      en: "Search",
    },
    tmeSearchHint: {
    },
    minQty: { es: "Mín.", en: "Min." },
  };

  const continueExploringLink = browseReturn ? (
    <Link
      href={browseReturn.href}
      className="group inline-flex max-w-full items-center gap-2 rounded-full border border-onSurface/12 bg-onSurface/[0.04] px-3.5 py-2 text-sm font-semibold text-frost transition hover:border-accent/35 hover:bg-accent/10 hover:text-accent-glow"
    >
      <ArrowLeft
        className="h-4 w-4 shrink-0 text-steel transition group-hover:text-accent-glow"
        aria-hidden
      />
      <span className="min-w-0 truncate">
        {copy.continueExploring[L]}
        <span className="font-medium text-steel">
          {" "}
          · {L === "es" ? browseReturn.labelEs : browseReturn.labelEn}
        </span>
      </span>
    </Link>
  ) : null;

  const addressBlock = (
    <div className="rounded-2xl border border-onSurface/10 bg-graphite/70 p-3.5 shadow-glass backdrop-blur-xl sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <MapPin className="h-4 w-4 shrink-0 text-accent-glow" />
          <h2 className="font-display text-sm font-semibold text-heading">
            {copy.shipTo[L]}
          </h2>
        </div>
        {address?.is_default ? (
          <span className="shrink-0 rounded-full border border-accent/30 bg-accent/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-accent-glow">
            {copy.defaultBadge[L]}
          </span>
        ) : null}
      </div>

      {authLoading || addressLoading ? (
        <div className="mt-3 h-14 animate-pulse rounded-xl bg-onSurface/[0.04]" />
      ) : !user ? (
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <p className="min-w-0 flex-1 text-xs leading-relaxed text-steel sm:text-sm">
            {copy.guestAddress[L]}
          </p>
          <Link
            href="/cuenta/login"
            className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-accent-glow hover:text-accent"
          >
            {copy.signIn[L]}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : address ? (
        <div className="mt-2.5">
          <p className="truncate text-sm font-semibold text-frost">
            {address.full_name}
          </p>
          {(() => {
            const lines = formatAddressLines(address);
            return (
              <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-steel sm:text-sm">
                {[lines.line1, lines.line2, lines.line3]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            );
          })()}
          <Link
            href="/cuenta/panel/cuenta"
            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-accent-glow hover:text-accent"
          >
            {copy.manageAddress[L]}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : (
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-steel sm:text-sm">{copy.noAddress[L]}</p>
          <Link
            href="/cuenta/panel/cuenta"
            className="inline-flex items-center gap-1 text-xs font-semibold text-accent-glow hover:text-accent"
          >
            {copy.addAddress[L]}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}
    </div>
  );

  const desktopSummary = (
    <aside className="hidden w-72 shrink-0 space-y-4 md:block lg:sticky lg:top-24 lg:w-80 lg:self-start">
      <div className="rounded-2xl border border-onSurface/10 bg-graphite/70 p-5 shadow-glass backdrop-blur-xl">
        <h2 className="font-display text-lg font-semibold text-heading">
          {copy.summary[L]}
        </h2>
        <dl className="mt-4 space-y-2.5 text-sm">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-steel">{copy.lines[L]}</dt>
            <dd className="font-mono font-semibold text-frost">{uniqueLines}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-steel">{copy.pieces[L]}</dt>
            <dd className="font-mono font-semibold text-accent-glow">{unitTotal}</dd>
          </div>
          {htlLines > 0 ? (
            <div className="flex items-center justify-between gap-3">
              <dt className="text-steel">{copy.fromHtl[L]}</dt>
              <dd className="font-mono text-frost">{htlLines}</dd>
            </div>
          ) : null}
          {tmeLines > 0 ? (
            <div className="flex items-center justify-between gap-3">
              <dt className="text-steel">{copy.fromTme[L]}</dt>
              <dd className="font-mono text-frost">{tmeLines}</dd>
            </div>
          ) : null}
        </dl>
        <p className="mt-4 text-xs leading-relaxed text-steel">
          {copy.quoteHint[L]}
        </p>
        <button
          type="button"
          onClick={requestQuote}
          disabled={resolved.length === 0}
          className="mt-5 flex w-full min-h-11 items-center justify-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-bold text-void shadow-accent-glow transition hover:bg-accent-glow disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Mail className="h-4 w-4" />
          {ecShopCopy.requestQuote[L]}
        </button>
        <button
          type="button"
          onClick={clear}
          className="mt-2 w-full rounded-full border border-onSurface/12 py-2.5 text-xs font-semibold text-steel transition hover:border-ember/30 hover:text-ember"
        >
          {L === "es" ? "Vaciar carrito" : "Clear cart"}
        </button>
        <Link
          href="/contacto"
          className="mt-3 block text-center text-xs font-medium text-steel transition hover:text-accent-glow"
        >
          {L === "es" ? "O ir a contacto" : "Or go to contact"}
        </Link>
      </div>
      {addressBlock}
    </aside>
  );

  return (
    <main className="relative min-h-[calc(100dvh-4rem)] pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:pb-10">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgb(var(--accent-rgb)/0.12),transparent_55%)]"
        aria-hidden
      />
      <div className="relative mx-auto w-full max-w-6xl px-3 py-5 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        <header className="mb-4 sm:mb-7">
          {continueExploringLink ? (
            <div className="mb-3 sm:mb-4">{continueExploringLink}</div>
          ) : null}
          <div className="flex items-start gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent-glow sm:h-11 sm:w-11">
              <ShoppingCart className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <h1 className="font-display text-xl font-semibold tracking-tight text-heading sm:text-3xl">
                  {copy.title[L]}
                </h1>
                {hydrated && uniqueLines > 0 ? (
                  <span className="font-mono text-sm text-accent-glow sm:text-base">
                    ({uniqueLines})
                  </span>
                ) : null}
              </div>
              <p className="mt-0.5 text-xs leading-relaxed text-steel sm:mt-1 sm:text-sm">
                {copy.subtitle[L]}
              </p>
            </div>
          </div>

          <form
            className="mt-4 rounded-2xl border border-onSurface/10 bg-graphite/70 p-3.5 shadow-glass backdrop-blur-xl sm:mt-5 sm:p-4"
            onSubmit={(e) => {
              e.preventDefault();
              goTmeSearch();
            }}
          >
            <div className="flex flex-wrap items-end justify-between gap-2">
              <label
                htmlFor="cart-tme-mpn-search"
                className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-accent-glow sm:text-xs"
              >
                {copy.tmeSearchLabel[L]}
              </label>
              <p className="hidden text-[11px] text-steel sm:block">
              </p>
            </div>
            <div className="mt-2.5 flex gap-2">
              <div className="relative min-w-0 flex-1">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-steel"
                  aria-hidden
                />
                <input
                  id="cart-tme-mpn-search"
                  type="search"
                  value={tmeSearchQuery}
                  onChange={(e) => setTmeSearchQuery(e.target.value)}
                  placeholder={copy.tmeSearchPlaceholder[L]}
                  autoComplete="off"
                  className="w-full rounded-xl border border-onSurface/10 bg-void/55 py-3 pl-11 pr-4 text-sm text-frost placeholder:text-steel/70 focus:border-accent/40 focus:outline-none focus:ring-1 focus:ring-accent/25"
                />
              </div>
              <button
                type="submit"
                disabled={tmeSearchQuery.trim().length < 2}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3 text-sm font-bold text-void shadow-accent-glow transition hover:bg-accent-glow disabled:cursor-not-allowed disabled:opacity-45 sm:px-5"
              >
                <Search className="h-4 w-4" aria-hidden />
                <span className="hidden sm:inline">{copy.tmeSearchButton[L]}</span>
              </button>
            </div>
          </form>

          {hydrated && resolved.length > 0 ? (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-0.5 md:hidden [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <span className="shrink-0 rounded-full border border-onSurface/12 bg-onSurface/[0.04] px-2.5 py-1 font-mono text-[11px] text-frost">
                {uniqueLines} {copy.lines[L].toLowerCase()}
              </span>
              <span className="shrink-0 rounded-full border border-accent/25 bg-accent/10 px-2.5 py-1 font-mono text-[11px] text-accent-glow">
                {unitTotal} {copy.pieces[L].toLowerCase()}
              </span>
              {htlLines > 0 ? (
                <span className="shrink-0 rounded-full border border-onSurface/12 bg-onSurface/[0.04] px-2.5 py-1 font-mono text-[11px] text-steel">
                  {htlLines} HTL
                </span>
              ) : null}
              {tmeLines > 0 ? (
                <span className="shrink-0 rounded-full border border-onSurface/12 bg-onSurface/[0.04] px-2.5 py-1 font-mono text-[11px] text-steel">
                  {tmeLines} TME
                </span>
              ) : null}
            </div>
          ) : null}
        </header>

        {!hydrated ? (
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:gap-8">
            <div className="h-52 min-w-0 flex-1 animate-pulse rounded-2xl border border-onSurface/10 bg-onSurface/[0.03]" />
            <div className="hidden h-56 w-72 shrink-0 animate-pulse rounded-2xl border border-onSurface/10 bg-onSurface/[0.03] md:block lg:w-80" />
          </div>
        ) : resolved.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-onSurface/14 bg-graphite/40 px-5 py-12 text-center sm:px-6 sm:py-14">
            <ShoppingCart className="mx-auto h-8 w-8 text-steel/60" />
            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-steel">
              {copy.empty[L]}
            </p>
            <div className="mt-6 flex flex-col items-stretch justify-center gap-2 sm:flex-row sm:items-center">
              {continueExploringLink ? (
                <div className="w-full sm:max-w-md">{continueExploringLink}</div>
              ) : (
                <>
                  <Link
                    href="/electronic-components/tienda"
                    className="inline-flex min-h-11 items-center justify-center rounded-full bg-accent px-5 text-sm font-bold text-void shadow-accent-glow transition hover:bg-accent-glow"
                  >
                    {copy.shopHtl[L]}
                  </Link>
                  <Link
                    href="/electronic-components/catalogo-tme"
                    className="inline-flex min-h-11 items-center justify-center rounded-full border border-onSurface/12 bg-onSurface/[0.04] px-5 text-sm font-semibold text-frost transition hover:border-accent/35 hover:text-accent-glow"
                  >
                    {copy.shopTme[L]}
                  </Link>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:gap-8">
            <div className="min-w-0 flex-1 space-y-3">
              <div className="md:hidden">{addressBlock}</div>

              <ul className="space-y-2.5 sm:space-y-3">
                {resolved.map(({ product, qty }) => {
                  const img = product.imageSrc;
                  const imageIsRemote = Boolean(img?.startsWith("http"));
                  return (
                    <li
                      key={product.id}
                      className="rounded-2xl border border-onSurface/10 bg-graphite/60 p-2.5 shadow-glass backdrop-blur-xl sm:p-4"
                    >
                      <div className="flex gap-2.5 sm:gap-4">
                        <button
                          type="button"
                          onClick={() => void openProduct(product)}
                          className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-onSurface/10 bg-onSurface/[0.04] sm:h-24 sm:w-24"
                          aria-label={product.name[L]}
                        >
                          {img ? (
                            <Image
                              src={img}
                              alt=""
                              fill
                              unoptimized={imageIsRemote}
                              className="object-contain p-1"
                              sizes="96px"
                            />
                          ) : (
                            <span className="flex h-full items-center justify-center text-steel">
                              <Package
                                className="h-6 w-6"
                                strokeWidth={1.25}
                              />
                            </span>
                          )}
                        </button>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <p className="truncate font-mono text-[9px] uppercase tracking-wider text-accent-glow sm:text-[10px]">
                                  {product.brand}
                                </p>
                                <span className="rounded-full border border-onSurface/12 bg-onSurface/[0.04] px-1.5 py-px font-mono text-[9px] font-semibold uppercase tracking-wide text-steel">
                                  {product.tmeSource ? "TME" : "HTL"}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => void openProduct(product)}
                                className="mt-0.5 block max-w-full text-left font-display text-[13px] font-semibold leading-snug text-heading transition hover:text-accent-glow sm:text-base"
                              >
                                <span className="line-clamp-2">
                                  {product.name[L]}
                                </span>
                              </button>
                              <p className="mt-0.5 truncate font-mono text-[10px] text-steel">
                                {product.mpn || product.sku}
                              </p>
                              {product.tmeSource ? (
                                <TmeImportLeadNote
                                  className="mt-2 w-full"
                                  stockQuantity={product.stockQuantity}
                                />
                              ) : null}
                            </div>
                            <button
                              type="button"
                              onClick={() => removeLine(product.id)}
                              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-steel transition hover:bg-ember/10 hover:text-ember sm:h-9 sm:w-9"
                              aria-label={ecShopCopy.remove[L]}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          <div className="mt-2.5 flex items-center gap-2">
                            <div className="inline-flex items-center gap-0.5 rounded-full border border-onSurface/12 bg-void/50 p-0.5">
                              <button
                                type="button"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-steel transition hover:bg-onSurface/8 hover:text-frost"
                                onClick={() => {
                                  if (qty <= product.minQty) {
                                    removeLine(product.id);
                                  } else {
                                    setQty(product.id, qty - 1);
                                  }
                                }}
                                aria-label={L === "es" ? "Menos" : "Decrease"}
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <input
                                type="number"
                                min={product.minQty}
                                value={qty}
                                onChange={(e) =>
                                  setQty(product.id, Number(e.target.value))
                                }
                                className="w-10 border-0 bg-transparent text-center font-mono text-sm text-frost focus:outline-none sm:w-12"
                                aria-label={ecShopCopy.qty[L]}
                              />
                              <button
                                type="button"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-steel transition hover:bg-onSurface/8 hover:text-frost"
                                onClick={() => setQty(product.id, qty + 1)}
                                aria-label={L === "es" ? "Más" : "Increase"}
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <span className="text-xs text-steel">
                              {product.unit[L] || copy.units[L]}
                            </span>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <button
                type="button"
                onClick={clear}
                className="w-full rounded-full border border-onSurface/12 py-2.5 text-xs font-semibold text-steel transition hover:border-ember/30 hover:text-ember md:hidden"
              >
                {L === "es" ? "Vaciar carrito" : "Clear cart"}
              </button>
            </div>

            {desktopSummary}
          </div>
        )}
      </div>

      {hydrated && resolved.length > 0 ? (
        <div className="fixed inset-x-0 bottom-0 z-[60] border-t border-onSurface/10 bg-graphite/95 px-3 pt-2.5 shadow-[0_-12px_40px_rgba(0,0,0,0.35)] backdrop-blur-xl pb-[max(0.65rem,env(safe-area-inset-bottom))] md:hidden">
          <button
            type="button"
            onClick={requestQuote}
            disabled={resolved.length === 0}
            className="flex w-full min-h-12 items-center justify-center gap-2 rounded-full bg-accent px-5 text-sm font-bold text-void shadow-accent-glow transition hover:bg-accent-glow disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Mail className="h-4 w-4" />
            {ecShopCopy.requestQuote[L]}
            <span className="rounded-full bg-void/20 px-2 py-0.5 font-mono text-[11px]">
              {uniqueLines}
            </span>
          </button>
        </div>
      ) : null}

      <ShopProductSheet
        product={detailLoading && !detailProduct ? null : detailProduct}
        onClose={() => {
          setDetailProduct(null);
          setDetailLoading(false);
        }}
      />

      <TmeQuoteComposeModal
        open={composeOpen}
        onClose={() => setComposeOpen(false)}
        lines={resolved.map(({ product, qty }) => ({ product, qty }))}
      />

      <QuoteDiscountPickerModal
        open={discountPickerOpen}
        onClose={() => setDiscountPickerOpen(false)}
        onConfirm={(chosen) => {
          startMailtoFlow(chosen);
        }}
      />
    </main>
  );
}
