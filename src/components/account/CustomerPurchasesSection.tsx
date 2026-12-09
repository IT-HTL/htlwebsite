"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ChevronDown, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { AccountWorkspace } from "@/components/account/AccountWorkspace";
import { StatusFilterBar } from "@/components/account/StatusFilterBar";
import { ProductThumb } from "@/components/commerce/ProductThumb";
import { accountBtnPrimaryClass } from "@/components/account/account-styles";
import { useLanguage } from "@/contexts/language-context";
import type { PurchaseRecord, PurchaseStatus } from "@/lib/commerce-quotes";
import { fulfillmentLabel } from "@/lib/purchase-journey";
import {
  availableTotal,
  formatMoney,
  formatQuoteDeadline,
  isQuoteExpired,
} from "@/lib/quote-validity";

type PurchaseFilter = "all" | PurchaseStatus;

function statusLabel(status: PurchaseStatus, es: boolean): string {
  if (status === "verifying") return es ? "Verificación en curso" : "Verification in progress";
  if (status === "in_delivery") return es ? "Confirmadas" : "Confirmed";
  return es ? "Pendiente a pagar" : "Pending payment";
}

function VerificationHint({ es }: { es: boolean }) {
  const [pinned, setPinned] = useState(false);
  const [hover, setHover] = useState(false);
  const rootRef = useRef<HTMLSpanElement>(null);
  const open = pinned || hover;
  const text = es
    ? "Un vendedor validará tu pago antes de proceder con el envío, asegúrate de revisar constantemente este apartado hasta ver el estado de tu compra como 'En proceso de entrega'."
    : "A seller will validate your payment before shipping. Keep checking this section until your purchase shows as 'In delivery'.";

  useEffect(() => {
    if (!pinned) return;
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setPinned(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [pinned]);

  return (
    <span
      ref={rootRef}
      className="relative inline-flex"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <button
        type="button"
        className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-onSurface/25 bg-white text-[11px] font-bold leading-none text-heading"
        aria-label={es ? "Qué significa este estado" : "What this status means"}
        aria-expanded={open}
        onClick={() => setPinned((value) => !value)}
        onFocus={() => setHover(true)}
        onBlur={() => setHover(false)}
      >
        ?
      </button>
      {open ? (
        <span
          role="tooltip"
          className="absolute right-0 top-7 z-30 w-[min(18rem,calc(100vw-2.5rem))] rounded-xl border border-onSurface/15 bg-white p-3 text-left text-xs font-medium normal-case leading-relaxed tracking-normal text-[#141820] shadow-[0_12px_32px_rgba(15,21,32,0.12)]"
        >
          {text}
        </span>
      ) : null}
    </span>
  );
}

export function CustomerPurchasesSection() {
  const { locale } = useLanguage();
  const es = locale !== "en";
  const reduced = useReducedMotion();
  const router = useRouter();
  const params = useSearchParams();
  const welcomed = useRef(false);
  const [purchases, setPurchases] = useState<PurchaseRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [filter, setFilter] = useState<PurchaseFilter>("all");
  const [justReceived, setJustReceived] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/account/purchases", { cache: "no-store" });
    const data = (await res.json()) as { ok?: boolean; purchases?: PurchaseRecord[] };
    if (res.ok && data.ok) setPurchases(data.purchases ?? []);
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        await load();
      } finally {
        if (alive) setLoading(false);
      }
    })();
    const timer = window.setInterval(() => {
      void load();
    }, 15000);
    return () => {
      alive = false;
      window.clearInterval(timer);
    };
  }, [load]);

  useEffect(() => {
    if (welcomed.current) return;
    if (params.get("verificando") !== "1") return;
    welcomed.current = true;
    setJustReceived(true);
    setFilter("verifying");
    router.replace("/cuenta/panel/compras");
  }, [params, router]);

  async function upload(id: string, file: File) {
    setBusyId(id);
    setError(null);
    try {
      const body = new FormData();
      body.set("file", file);
      const res = await fetch(`/api/account/purchases/${id}/receipt`, {
        method: "POST",
        body,
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; emailSent?: boolean };
      if (!res.ok || !data.ok) {
        setError(
          data.error === "expired"
            ? es
              ? "Esta cotización ya venció. Solicítala de nuevo desde tu lista del carrito."
              : "This quote has expired. Request it again from your cart list."
            : es
              ? "El comprobante debe ser JPG, PNG, WEBP o PDF, de hasta 5 MB."
              : "The receipt must be JPG, PNG, WEBP, or PDF, up to 5 MB.",
        );
        return;
      }
      await load();
    } finally {
      setBusyId(null);
    }
  }

  const visible =
    filter === "all" ? purchases : purchases.filter((purchase) => purchase.status === filter);

  return (
    <AccountWorkspace
      title={es ? "Compras" : "Purchases"}
      subtitle={
        es
          ? "Tu comprobante de transferencia es tu seguro de compra. Al subirlo, un vendedor valida el pago antes de proceder con el envío."
          : "Your transfer receipt is your purchase guarantee. After you upload it, a seller validates the payment before shipping."
      }
    >
      {justReceived ? (
        <p className="mb-4 rounded-2xl border border-[#99f6e4] bg-[#f0fdfa] px-4 py-3 text-sm leading-relaxed text-[#134e4a]">
          {es
            ? "Captura recibida. Tu compra está en este panel, marcada como Verificación en curso."
            : "Receipt received. Your purchase is on this panel, marked as verification in progress."}
        </p>
      ) : null}
      {loading ? (
        <div className="flex justify-center py-10">
          <Loader2 className="h-6 w-6 animate-spin text-accent" />
        </div>
      ) : purchases.length === 0 ? (
        <p className="text-sm text-steel">
          {es ? "Aún no hay compras." : "No purchases yet."}
        </p>
      ) : (
        <div className="space-y-3">
          <StatusFilterBar
            label={es ? "Filtrar por estado" : "Filter by status"}
            value={filter}
            onChange={setFilter}
            options={(["all", "pending_payment", "verifying", "in_delivery"] as const).map((id) => ({
              id,
              label: id === "all" ? (es ? "Todas" : "All") : statusLabel(id, es),
              count:
                id === "all"
                  ? purchases.length
                  : purchases.filter((purchase) => purchase.status === id).length,
            }))}
          />
          <motion.div
            key={filter}
            initial={reduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
          >
          {visible.length === 0 ? (
            <p className="rounded-2xl border border-onSurface/10 bg-white px-4 py-6 text-sm text-steel">
              {es ? "No hay compras con este estado." : "There are no purchases with this status."}
            </p>
          ) : (
        <ul className="space-y-3">
          {visible.map((purchase) => {
            const lines = purchase.quotation?.lines ?? [];
            const open = openId === purchase.id;
            const priced = availableTotal(lines);
            const amountLabel = formatMoney(priced.amount, priced.currency);
            const expired =
              purchase.status === "pending_payment" &&
              isQuoteExpired(purchase.quotation?.respondedAt);
            const deadline = formatQuoteDeadline(purchase.quotation?.respondedAt, es ? "es" : "en");
            return (
            <li key={purchase.id} className="rounded-2xl border border-onSurface/10 bg-white p-3 sm:p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-xs font-semibold text-heading">
                    {purchase.publicCode}
                  </p>
                  <p className="mt-1 text-sm text-steel">
                    {lines.length} {es ? "productos" : "products"} · {amountLabel}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5">
                  <span className="rounded-full border border-onSurface/15 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-heading">
                    {purchase.status === "in_delivery"
                      ? fulfillmentLabel(purchase.fulfillmentStage, es)
                      : statusLabel(purchase.status, es)}
                  </span>
                  {purchase.status === "verifying" ? <VerificationHint es={es} /> : null}
                </span>
              </div>
              {purchase.status === "in_delivery" ? (
                <div className="mt-3 overflow-hidden rounded-xl border border-[#115e59] bg-[#042f2e]">
                  <div className="flex flex-col gap-3 px-3.5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#5eead4]">
                        {es ? "Facturas" : "Invoices"}
                      </p>
                      <p className="mt-1 text-sm font-semibold leading-snug text-white text-keep-white">
                        {es ? "Pago verificado" : "Payment verified"}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#ccfbf1]">
                        {es
                          ? "Esta compra ya está confirmada. Su confirmación de orden está en Facturas: ahí se guardan las mismas compras de este panel, solo cuando HTL ya verificó el pago."
                          : "This purchase is confirmed. Its order confirmation is in Invoices: that section keeps the same purchases from this panel, only after HTL has verified the payment."}
                      </p>
                    </div>
                    <Link
                      href="/cuenta/panel/ordenes"
                      className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-full bg-[#2dd4bf] px-4 text-sm font-bold text-[#042f2e]"
                    >
                      {es ? "Ir a Facturas" : "Go to Invoices"}
                    </Link>
                  </div>
                </div>
              ) : null}
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {lines.map((line) => (
                  <ProductThumb key={line.id} src={line.imageUrl} alt={line.name} size="sm" />
                ))}
              </div>
              <button
                type="button"
                onClick={() => setOpenId(open ? null : purchase.id)}
                className="mt-2 inline-flex min-h-10 items-center gap-1 text-sm font-semibold text-heading"
                aria-expanded={open}
              >
                <ChevronDown className={`h-4 w-4 transition ${open ? "rotate-180" : ""}`} />
                {open
                  ? es
                    ? "Ocultar productos"
                    : "Hide products"
                  : es
                    ? "Ver productos"
                    : "View products"}
              </button>
              {open ? (
                <ul className="mt-3 space-y-2">
                  {lines.map((line) => (
                    <li
                      key={line.id}
                      className="flex items-start gap-3 rounded-xl border border-onSurface/10 p-2.5 sm:p-3"
                    >
                      <ProductThumb src={line.imageUrl} alt={line.name} />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-heading">{line.name}</p>
                        <p className="mt-0.5 break-all font-mono text-[11px] text-steel">
                          {line.mpn} · {line.qty} {es ? "uds" : "pcs"}
                        </p>
                        <p className="mt-1 text-sm text-steel">
                          {line.availability === "unavailable"
                            ? es
                              ? "No disponible"
                              : "Unavailable"
                            : line.unitPrice != null
                              ? `${line.unitPrice} ${line.currency}`
                              : "—"}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : null}
              <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                {purchase.status === "in_delivery" ? (
                  <Link
                    href={`/cuenta/panel/compras/${purchase.id}`}
                    className={`${accountBtnPrimaryClass} min-h-11 px-4 text-center text-sm`}
                  >
                    {es ? "Ver mi compra" : "View my purchase"}
                  </Link>
                ) : null}
                <a
                  href={`/api/account/purchases/${purchase.id}/order`}
                  className={`${accountBtnPrimaryClass} min-h-11 px-4 text-center text-sm`}
                >
                  {es
                    ? purchase.status === "in_delivery"
                      ? "Descargar confirmación"
                      : "Descargar orden"
                    : purchase.status === "in_delivery"
                      ? "Download confirmation"
                      : "Download order"}
                </a>
                {purchase.status === "pending_payment" ? (
                  expired ? (
                    <p className="self-center text-sm text-steel">
                      {es
                        ? `Esta cotización venció${deadline ? ` el ${deadline}` : ""}. Solicítala de nuevo.`
                        : `This quote expired${deadline ? ` on ${deadline}` : ""}. Request it again.`}
                    </p>
                  ) : (
                  <label className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl border border-onSurface/15 px-4 text-sm font-semibold text-heading">
                    {busyId === purchase.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : es ? (
                      `Subir comprobante · ${amountLabel}`
                    ) : (
                      `Upload receipt · ${amountLabel}`
                    )}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,application/pdf"
                      className="sr-only"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file) void upload(purchase.id, file);
                        event.target.value = "";
                      }}
                    />
                  </label>
                  )
                ) : (
                  <p className="self-center text-sm text-steel">
                    {purchase.status === "in_delivery"
                      ? es
                        ? "Pago confirmado."
                        : "Payment confirmed."
                      : es
                        ? "Comprobante recibido."
                        : "Receipt received."}{" "}
                    {purchase.status === "in_delivery" ? "" : purchase.receiptFilename}
                  </p>
                )}
              </div>
            </li>
            );
          })}
        </ul>
          )}
          </motion.div>
        </div>
      )}
      {error ? <p className="mt-3 text-sm font-medium text-red-700">{error}</p> : null}
    </AccountWorkspace>
  );
}
