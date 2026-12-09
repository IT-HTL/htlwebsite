/**
 * Listas que el cliente arma en el carrito y envía como cotización.
 * Viven en Cotizaciones, no en Facturas.
 */

"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Loader2, Mail, Minus, Package, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

import {
  accountBtnGhostClass,
  accountBtnPrimaryClass,
  accountMutedClass,
  cx,
} from "@/components/account/account-styles";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { TmeQuoteComposeModal } from "@/components/electronic-components/shop/TmeQuoteComposeModal";
import { useAuth } from "@/contexts/auth-context";
import { useLanguage } from "@/contexts/language-context";
import type { PurchaseOrder } from "@/lib/purchase-orders";
import {
  claimPendingPurchaseOrder,
  hasSeenOrderGuide,
  listPurchaseOrders,
  markOrderGuideSeen,
  markPurchaseOrderQuoted,
  rememberFiscalAwait,
  removePurchaseOrder,
  removePurchaseOrderLine,
  setPurchaseOrderLineQty,
} from "@/lib/purchase-orders";

const EMPTY_LINES: PurchaseOrder["lines"] = [];
const QUOTES_PATH = "/cuenta/panel/cotizaciones";

type CancelPrompt =
  | { mode: "line"; orderId: string; productId: string; name: string; last: boolean }
  | { mode: "order"; orderId: string; count: number };

function formatWhen(iso: string, locale: "es" | "en") {
  try {
    return new Date(iso).toLocaleString(locale === "es" ? "es-MX" : "en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
}

export function CartQuoteRequests({ onQuoted }: { onQuoted?: () => void }) {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const { user, loading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const reduceMotion = useReducedMotion();
  const celebrated = useRef(false);
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [ready, setReady] = useState(false);
  const [guide, setGuide] = useState(false);
  const [checkingId, setCheckingId] = useState<string | null>(null);
  const [active, setActive] = useState<PurchaseOrder | null>(null);
  const [unlockSeconds, setUnlockSeconds] = useState(0);
  const [celebrate, setCelebrate] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cancelPrompt, setCancelPrompt] = useState<CancelPrompt | null>(null);
  const [qtyDraft, setQtyDraft] = useState<Record<string, string>>({});
  const cancelTitleId = useId();

  function reload(userId: string) {
    claimPendingPurchaseOrder(userId);
    setOrders(listPurchaseOrders(userId));
    setReady(true);
  }

  useEffect(() => {
    if (loading) return;
    if (!user) {
      setReady(true);
      return;
    }
    reload(user.id);
  }, [loading, user]);

  useEffect(() => {
    if (!user || !ready || celebrated.current) return;
    if (!hasSeenOrderGuide(user.id) && orders.length > 0) setGuide(true);
    if (searchParams.get("celebrate") !== "1") return;
    const orderId = searchParams.get("order");
    const order = orders.find((item) => item.id === orderId);
    celebrated.current = true;
    router.replace(QUOTES_PATH);
    if (!order) return;
    setCelebrate(true);
    setUnlockSeconds(5);
    setActive(order);
  }, [user, ready, orders, searchParams, router]);

  function dismissGuide() {
    if (user) markOrderGuideSeen(user.id);
    setGuide(false);
    if (searchParams.get("guide") === "1") {
      router.replace(QUOTES_PATH);
    }
  }

  useEffect(() => {
    if (!cancelPrompt) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setCancelPrompt(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cancelPrompt]);

  function applyQty(orderId: string, productId: string, qty: number) {
    if (!user) return;
    setPurchaseOrderLineQty(user.id, orderId, productId, qty);
    const next = listPurchaseOrders(user.id);
    setOrders(next);
    if (active?.id === orderId) {
      setActive(next.find((order) => order.id === orderId) ?? null);
    }
    const key = `${orderId}:${productId}`;
    setQtyDraft((prev) => {
      if (!(key in prev)) return prev;
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  }

  function confirmCancel() {
    if (!user || !cancelPrompt) return;
    if (cancelPrompt.mode === "order") {
      removePurchaseOrder(user.id, cancelPrompt.orderId);
    } else {
      removePurchaseOrderLine(user.id, cancelPrompt.orderId, cancelPrompt.productId);
    }
    const next = listPurchaseOrders(user.id);
    if (active?.id === cancelPrompt.orderId) {
      const still = next.find((order) => order.id === cancelPrompt.orderId) ?? null;
      setActive(still);
      if (!still) {
        setCelebrate(false);
        setUnlockSeconds(0);
      }
    }
    setOrders(next);
    setCancelPrompt(null);
  }

  async function requestQuote(order: PurchaseOrder) {
    setError(null);
    setCheckingId(order.id);
    try {
      const res = await fetch("/api/account/fiscal-constancia", {
        method: "GET",
        credentials: "same-origin",
        cache: "no-store",
      });
      const data = (await res.json()) as {
        ok?: boolean;
        document?: { id?: string } | null;
      };
      if (!res.ok || !data.ok || !data.document?.id) {
        rememberFiscalAwait(order.id);
        router.push("/cuenta/panel/cuenta?fiscal=required");
        return;
      }
      setCelebrate(false);
      setUnlockSeconds(0);
      setActive(order);
    } catch {
      setError(
        L === "es"
          ? "No pudimos revisar tu constancia. Intenta de nuevo."
          : "We could not check your certificate. Please try again.",
      );
    } finally {
      setCheckingId(null);
    }
  }

  if (!ready || loading || !user) return null;

  const drafts = orders.filter((order) => order.status !== "quoted");

  return (
    <>
      <div className="space-y-4">
        <AnimatePresence>
          {guide && drafts.length > 0 ? (
            <motion.div
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="rounded-2xl border border-accent/35 bg-accent/[0.08] p-4 sm:p-5"
            >
              <div className="flex items-start gap-3">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-onSurface/10 bg-void/50 p-1">
                  <BrandLogo className="h-8 w-auto max-h-full object-contain" />
                </span>
                <div className="min-w-0">
                  <p className="font-display text-base font-semibold text-heading">
                    {L === "es" ? "Tu cotización te espera aquí" : "Your quote continues here"}
                  </p>
                  <p className={`mt-1 text-sm leading-relaxed ${accountMutedClass}`}>
                    {L === "es"
                      ? "Revisa la lista que trajiste del carrito. Cuando tu constancia de situación fiscal esté en tu perfil, usa Solicitar cotización para enviarla al equipo HTL."
                      : "Review the list you brought from the cart. Once your tax status certificate is on your profile, use Request quote to send it to the HTL team."}
                  </p>
                  <button
                    type="button"
                    onClick={dismissGuide}
                    className={cx(accountBtnPrimaryClass, "mt-3 min-h-10 px-4 text-sm")}
                  >
                    {L === "es" ? "Continuar con mi cotización" : "Continue my quote"}
                  </button>
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {error ? (
          <p className="rounded-xl border border-ember/30 bg-ember/10 px-3 py-2 text-sm text-ember">
            {error}
          </p>
        ) : null}

        {drafts.length > 0 ? (
          <div className="space-y-3">
            <h2 className="font-display text-base font-semibold text-heading">
              {L === "es" ? "Solicitud en curso" : "Request in progress"}
            </h2>
            <ul className="space-y-3">
              {drafts.map((order, index) => (
                <li
                  key={order.id}
                  className="rounded-2xl border border-onSurface/10 bg-onSurface/[0.02] p-3.5 sm:p-5"
                >
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-steel">
                        {L === "es" ? "Lista" : "List"} · {formatWhen(order.createdAt, L)}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-heading">
                        {order.lines.length}{" "}
                        {order.lines.length === 1
                          ? L === "es"
                            ? "producto"
                            : "product"
                          : L === "es"
                            ? "productos"
                            : "products"}
                      </p>
                    </div>
                    <span
                      className={cx(
                        "inline-flex w-fit items-center rounded-full px-2.5 py-1 text-[11px] font-semibold",
                        order.status === "quoted"
                          ? "bg-success/15 text-success"
                          : "bg-accent/12 text-accent-glow",
                      )}
                    >
                      {order.status === "quoted"
                        ? L === "es"
                          ? "Cotización enviada"
                          : "Quote sent"
                        : L === "es"
                          ? "Lista para cotizar"
                          : "Ready to quote"}
                    </span>
                  </div>
                  {order.status === "draft" ? (
                    <p className="mt-3 text-xs leading-relaxed text-steel">
                      {L === "es"
                        ? "Ajusta las unidades aquí. Son las que se enviarán en la cotización."
                        : "Adjust the units here. These are the ones sent in the quote."}
                    </p>
                  ) : null}
                  <ul className="mt-3 divide-y divide-onSurface/8 rounded-xl border border-onSurface/8">
                    {order.lines.map((line) => {
                      const step = Math.max(1, Math.floor(Number(line.product.minQty) || 1));
                      const qtyKey = `${order.id}:${line.product.id}`;
                      const draftQty = qtyDraft[qtyKey];
                      const atMin = line.qty <= step;
                      const atMax = line.qty >= 99999;
                      return (
                        <li
                          key={`${order.id}-${line.product.id}`}
                          className="flex flex-wrap items-center gap-x-3 gap-y-2.5 px-3 py-3"
                        >
                          <div className="flex min-w-0 basis-full items-center gap-3 sm:basis-auto sm:flex-1">
                            <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-onSurface/10 bg-white sm:h-14 sm:w-14">
                              {line.product.imageSrc ? (
                                <Image
                                  src={line.product.imageSrc}
                                  alt=""
                                  fill
                                  unoptimized={line.product.imageSrc.startsWith("http")}
                                  className="object-contain p-1"
                                  sizes="56px"
                                />
                              ) : (
                                <span className="flex h-full items-center justify-center text-steel">
                                  <Package className="h-5 w-5" strokeWidth={1.25} />
                                </span>
                              )}
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="line-clamp-2 text-sm leading-snug text-frost">
                                {line.product.name[L]}
                              </p>
                              <p className="truncate font-mono text-[11px] text-steel">
                                {line.product.brand} · {line.product.mpn}
                              </p>
                            </div>
                            {order.status !== "draft" ? (
                              <span className="shrink-0 text-sm font-semibold text-heading sm:hidden">
                                ×{line.qty}
                              </span>
                            ) : null}
                          </div>
                          {order.status === "draft" ? (
                            <div className="flex w-full items-center gap-2 pl-[3.75rem] sm:w-auto sm:pl-0">
                              <div className="inline-flex items-center gap-0.5 rounded-full border border-onSurface/12 bg-void/50 p-0.5">
                                <button
                                  type="button"
                                  disabled={atMin}
                                  onClick={() =>
                                    applyQty(order.id, line.product.id, line.qty - step)
                                  }
                                  className="inline-flex h-11 w-11 items-center justify-center rounded-full text-steel transition hover:bg-onSurface/8 hover:text-frost disabled:cursor-not-allowed disabled:opacity-35"
                                  aria-label={L === "es" ? "Menos unidades" : "Fewer units"}
                                >
                                  <Minus className="h-4 w-4" aria-hidden />
                                </button>
                                <input
                                  type="text"
                                  inputMode="numeric"
                                  pattern="[0-9]*"
                                  value={draftQty ?? String(line.qty)}
                                  onChange={(event) => {
                                    const raw = event.target.value.replace(/\D/g, "").slice(0, 5);
                                    setQtyDraft((prev) => ({ ...prev, [qtyKey]: raw }));
                                  }}
                                  onBlur={(event) => {
                                    applyQty(
                                      order.id,
                                      line.product.id,
                                      Number(event.currentTarget.value),
                                    );
                                  }}
                                  onKeyDown={(event) => {
                                    if (event.key === "Enter") event.currentTarget.blur();
                                  }}
                                  className="w-12 border-0 bg-transparent text-center font-mono text-base font-semibold text-heading focus:outline-none sm:w-14"
                                  aria-label={
                                    L === "es"
                                      ? `Unidades de ${line.product.name.es}`
                                      : `Units of ${line.product.name.en}`
                                  }
                                />
                                <button
                                  type="button"
                                  disabled={atMax}
                                  onClick={() =>
                                    applyQty(order.id, line.product.id, line.qty + step)
                                  }
                                  className="inline-flex h-11 w-11 items-center justify-center rounded-full text-steel transition hover:bg-onSurface/8 hover:text-frost disabled:cursor-not-allowed disabled:opacity-35"
                                  aria-label={L === "es" ? "Más unidades" : "More units"}
                                >
                                  <Plus className="h-4 w-4" aria-hidden />
                                </button>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  setCancelPrompt({
                                    mode: "line",
                                    orderId: order.id,
                                    productId: line.product.id,
                                    name: line.product.name[L],
                                    last: order.lines.length === 1,
                                  })
                                }
                                className="ml-auto inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-steel transition hover:bg-ember/10 hover:text-ember sm:ml-0"
                                aria-label={
                                  L === "es"
                                    ? `Eliminar ${line.product.name.es} de la lista`
                                    : `Remove ${line.product.name.en} from the list`
                                }
                              >
                                <Trash2 className="h-4 w-4" aria-hidden />
                              </button>
                            </div>
                          ) : (
                            <span className="hidden shrink-0 text-sm font-semibold text-heading sm:inline">
                              ×{line.qty}
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                    <button
                      type="button"
                      onClick={() => void requestQuote(order)}
                      disabled={checkingId === order.id}
                      className={cx(
                        accountBtnPrimaryClass,
                        "w-full min-h-11 sm:w-auto",
                        guide && index === 0 && order.status === "draft"
                          ? "ring-2 ring-accent ring-offset-2 ring-offset-graphite"
                          : "",
                      )}
                    >
                      {checkingId === order.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                      ) : (
                        <Mail className="h-4 w-4" aria-hidden />
                      )}
                      {L === "es" ? "Solicitar cotización" : "Request quote"}
                    </button>
                    {order.status === "draft" ? (
                      <button
                        type="button"
                        onClick={() =>
                          setCancelPrompt({
                            mode: "order",
                            orderId: order.id,
                            count: order.lines.length,
                          })
                        }
                        className="inline-flex min-h-11 w-full items-center justify-center rounded-full border border-ember/35 bg-ember/10 px-4 text-sm font-semibold text-ember transition hover:bg-ember/15 sm:w-auto"
                      >
                        {L === "es" ? "Cancelar solicitud" : "Cancel request"}
                      </button>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>

      {cancelPrompt ? (
        <div
          className="fixed inset-0 z-[130] flex items-end justify-center bg-void/70 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => setCancelPrompt(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={cancelTitleId}
            className="w-full max-w-md rounded-2xl border border-onSurface/12 bg-graphite p-4 shadow-glass sm:p-5"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id={cancelTitleId} className="font-display text-lg font-semibold text-heading">
              {cancelPrompt.mode === "order"
                ? L === "es"
                  ? "Cancelar solicitud"
                  : "Cancel request"
                : L === "es"
                  ? "Eliminar producto"
                  : "Remove product"}
            </h2>
            <p className={`mt-2 ${accountMutedClass}`}>
              {cancelPrompt.mode === "order"
                ? cancelPrompt.count === 1
                  ? L === "es"
                    ? "Se cancelará esta solicitud. Como solo tiene un producto, la lista se eliminará por completo."
                    : "This request will be cancelled. It only has one product, so the list will be removed."
                  : L === "es"
                    ? `Se cancelará esta solicitud completa y se quitarán los ${cancelPrompt.count} productos de la lista.`
                    : `This whole request will be cancelled and all ${cancelPrompt.count} products will leave the list.`
                : cancelPrompt.last
                  ? L === "es"
                    ? `«${cancelPrompt.name}» es el único producto de esta solicitud. Si lo eliminas, la solicitud se cancelará en automático.`
                    : `“${cancelPrompt.name}” is the only product in this request. Removing it will cancel the request automatically.`
                  : L === "es"
                    ? `¿Quieres eliminar «${cancelPrompt.name}» de esta lista? El resto de la solicitud se mantiene.`
                    : `Remove “${cancelPrompt.name}” from this list? The rest of the request stays.`}
            </p>
            <div className="mt-5 flex flex-col gap-2 sm:flex-row-reverse">
              <button
                type="button"
                onClick={confirmCancel}
                className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-ember px-5 text-sm font-bold text-[#1c1917] transition hover:brightness-110 sm:w-auto"
              >
                {cancelPrompt.mode === "order"
                  ? L === "es"
                    ? "Cancelar solicitud"
                    : "Cancel request"
                  : cancelPrompt.last
                    ? L === "es"
                      ? "Eliminar y cancelar"
                      : "Remove and cancel"
                    : L === "es"
                      ? "Eliminar producto"
                      : "Remove product"}
              </button>
              <button
                type="button"
                autoFocus
                onClick={() => setCancelPrompt(null)}
                className={cx(accountBtnGhostClass, "w-full sm:w-auto")}
              >
                {L === "es" ? "Volver" : "Go back"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <TmeQuoteComposeModal
        open={Boolean(active)}
        celebrate={celebrate}
        unlockSeconds={unlockSeconds}
        lines={active?.lines ?? EMPTY_LINES}
        onClose={() => {
          setActive(null);
          setCelebrate(false);
          setUnlockSeconds(0);
        }}
        onSent={() => {
          if (user && active) {
            markPurchaseOrderQuoted(user.id, active.id);
            setOrders(listPurchaseOrders(user.id));
          }
          if (user) markOrderGuideSeen(user.id);
          setGuide(false);
          onQuoted?.();
        }}
      />
    </>
  );
}
