/**
 * Facturas del cliente: pedidos ya pagados y en proceso de entrega.
 */

"use client";

import { Download, Eye, Loader2, X } from "lucide-react";
import { useEffect, useId, useState } from "react";

import { AccountWorkspace } from "@/components/account/AccountWorkspace";
import { ProductThumb } from "@/components/commerce/ProductThumb";
import type { PurchaseRecord, QuotationLine } from "@/lib/commerce-quotes";
import {
  accountBtnGhostClass,
  accountBtnPrimaryClass,
  accountMutedClass,
  cx,
} from "@/components/account/account-styles";
import { useAuth } from "@/contexts/auth-context";
import { useLanguage } from "@/contexts/language-context";

function invoiceTotal(lines: QuotationLine[]) {
  return lines.reduce((sum, line) => {
    if (line.availability === "available" && line.unitPrice != null) {
      return sum + line.unitPrice * line.qty;
    }
    return sum;
  }, 0);
}

function InvoiceSheet({
  purchase,
  locale,
  onOpen,
}: {
  purchase: PurchaseRecord;
  locale: "es" | "en";
  onOpen: () => void;
}) {
  const es = locale === "es";
  const lines = purchase.quotation?.lines ?? [];
  const total = invoiceTotal(lines);
  const preview = lines.slice(0, 4);
  const extra = lines.length - preview.length;
  const quoteCode = purchase.quotation?.publicCode;

  return (
    <li className="min-w-0">
      <button
        type="button"
        onClick={onOpen}
        aria-haspopup="dialog"
        className="group flex w-full flex-col text-left focus-visible:outline-none"
      >
        <span className="relative block aspect-[8.5/11] overflow-hidden rounded-xl border border-[#d7dde6] bg-white shadow-[0_10px_28px_rgba(15,21,32,0.08)] transition duration-200 group-hover:-translate-y-0.5 group-hover:border-accent/45 group-hover:shadow-[0_16px_36px_rgba(15,21,32,0.14)] group-focus-visible:ring-2 group-focus-visible:ring-accent">
          <span className="absolute inset-x-0 top-0 h-1 bg-[#e11d48]" aria-hidden />
          <span className="flex items-center justify-between gap-2 px-2.5 pb-1.5 pt-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/htl-logo.png" alt="" className="h-5 w-auto object-contain" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/tme-logo-rosa.png"
              alt=""
              className="h-3.5 w-auto max-w-[46%] object-contain"
            />
          </span>
          <span className="block px-2.5 text-[9px] font-bold tracking-[0.14em] text-[#141820]">
            {es ? "CONFIRMACIÓN" : "CONFIRMATION"}
          </span>
          <span className="mt-0.5 block truncate px-2.5 font-mono text-[8px] leading-tight text-[#5c6570]">
            {purchase.publicCode}
          </span>
          <span className="mt-2.5 block space-y-1.5 px-2.5 pb-9">
            {preview.map((line) => (
              <span
                key={line.id}
                className="flex items-baseline justify-between gap-2 border-b border-[#eef1f4] pb-1"
              >
                <span className="min-w-0 truncate text-[8px] leading-none text-[#3d4654]">
                  {line.name}
                </span>
                <span className="shrink-0 font-mono text-[8px] leading-none text-[#5c6570]">
                  ×{line.qty}
                </span>
              </span>
            ))}
            {extra > 0 ? (
              <span className="block text-[8px] leading-none text-[#5c6570]">
                +{extra} {es ? "más" : "more"}
              </span>
            ) : null}
          </span>
          <span className="absolute inset-x-2.5 bottom-2.5 flex items-end justify-between gap-2 border-t border-[#e7ebf0] pt-1.5">
            <span className="text-[8px] font-semibold uppercase tracking-[0.12em] text-[#15803d]">
              {es ? "Pagado" : "Paid"}
            </span>
            <span className="font-mono text-[9px] font-semibold text-[#141820]">
              {total.toFixed(2)} USD
            </span>
          </span>
          <span
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2 -rotate-[36deg] select-none whitespace-nowrap text-[clamp(0.85rem,2.2vw,1.25rem)] font-black tracking-[0.16em] text-[#15803d]/30"
          >
            PAGADO
          </span>
        </span>
        <span className="mt-2 block truncate font-mono text-[11px] font-semibold text-heading">
          {purchase.publicCode}
        </span>
        <span className="mt-0.5 block text-[11px] leading-snug text-steel">
          {lines.length}{" "}
          {lines.length === 1
            ? es
              ? "producto"
              : "product"
            : es
              ? "productos"
              : "products"}
          {quoteCode ? ` · ${quoteCode}` : ""}
        </span>
      </button>
    </li>
  );
}

function InvoiceDocument({
  purchaseId,
  title,
  locale,
}: {
  purchaseId: string;
  title: string;
  locale: "es" | "en";
}) {
  const es = locale === "es";
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | null = null;
    setStatus("loading");
    setUrl(null);
    void (async () => {
      try {
        const res = await fetch(`/api/account/purchases/${purchaseId}/order?view=1`, {
          cache: "no-store",
          credentials: "same-origin",
        });
        if (!res.ok) throw new Error("pdf");
        const blob = await res.blob();
        const pdf =
          blob.type === "application/pdf"
            ? blob
            : new Blob([await blob.arrayBuffer()], { type: "application/pdf" });
        objectUrl = URL.createObjectURL(pdf);
        if (cancelled) {
          URL.revokeObjectURL(objectUrl);
          return;
        }
        setUrl(objectUrl);
        setStatus("ready");
      } catch {
        if (!cancelled) setStatus("error");
      }
    })();
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [purchaseId, attempt]);

  if (status === "error") {
    return (
      <div className="flex h-full min-h-[16rem] flex-col items-center justify-center gap-3 px-6 text-center">
        <p className="text-sm text-steel">
          {es ? "No pudimos abrir la factura." : "We could not open the invoice."}
        </p>
        <button
          type="button"
          onClick={() => setAttempt((value) => value + 1)}
          className={accountBtnGhostClass}
        >
          {es ? "Reintentar" : "Try again"}
        </button>
      </div>
    );
  }

  if (status !== "ready" || !url) {
    return (
      <div className="flex h-full min-h-[16rem] flex-col items-center justify-center gap-2 text-steel">
        <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
        <p className="text-sm">{es ? "Abriendo tu factura…" : "Opening your invoice…"}</p>
      </div>
    );
  }

  return (
    <iframe
      src={url}
      title={title}
      className="absolute inset-0 h-full w-full border-0 bg-white"
    />
  );
}


export function PurchaseOrdersSection() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const { user, loading } = useAuth();
  const [ready, setReady] = useState(false);
  const [issued, setIssued] = useState<PurchaseRecord[]>([]);
  const [invoice, setInvoice] = useState<PurchaseRecord | null>(null);
  const [invoicePane, setInvoicePane] = useState<"document" | "products">("document");
  const invoiceTitleId = useId();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      setReady(true);
      return;
    }
    let alive = true;
    void (async () => {
      try {
        const res = await fetch("/api/account/purchases", { cache: "no-store" });
        const data = (await res.json()) as { ok?: boolean; purchases?: PurchaseRecord[] };
        if (alive && res.ok && data.ok) setIssued(data.purchases ?? []);
      } catch {
        if (alive) setIssued([]);
      } finally {
        if (alive) setReady(true);
      }
    })();
    return () => {
      alive = false;
    };
  }, [loading, user]);

  useEffect(() => {
    if (!invoice) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setInvoice(null);
    }
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [invoice]);

  const invoices = issued.filter((purchase) => purchase.status === "in_delivery");

  return (
    <AccountWorkspace
      title={L === "es" ? "Facturas" : "Invoices"}
      subtitle={
        L === "es"
          ? "Pedidos cuyo pago HTL ya verificó. Aquí está la confirmación de orden de cada uno."
          : "Orders whose payment HTL has already verified. The order confirmation for each one is here."
      }
    >
      <div className="space-y-4">
        {!ready || loading ? (
          <div className="flex justify-center py-10 text-steel">
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
          </div>
        ) : invoices.length === 0 ? (
          <div className="flex flex-col items-center px-3 py-10 text-center">
            <p className={`mt-3 max-w-md text-sm ${accountMutedClass}`}>
              {L === "es"
                ? "Aún no tienes confirmaciones. Cuando HTL verifique un pago, la confirmación de orden aparecerá aquí."
                : "You do not have confirmations yet. When HTL verifies a payment, the order confirmation will appear here."}
            </p>
          </div>
        ) : (
          <section className="space-y-3">
            <div className="flex flex-wrap items-end justify-between gap-x-3 gap-y-1">
              <div>
                <h2 className="font-display text-base font-semibold text-heading">
                  {L === "es" ? "Tus confirmaciones" : "Your confirmations"}
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-steel">
                  {L === "es"
                    ? "Abre una confirmación de orden para verla aquí, sin descargarla."
                    : "Open an order confirmation to view it here, without downloading it."}
                </p>
              </div>
              <p className="text-xs font-semibold text-steel">
                {invoices.length}{" "}
                {L === "es" ? "en proceso de entrega" : "in delivery"}
              </p>
            </div>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
              {invoices.map((purchase) => (
                <InvoiceSheet
                  key={purchase.id}
                  purchase={purchase}
                  locale={L}
                  onOpen={() => {
                    setInvoicePane("document");
                    setInvoice(purchase);
                  }}
                />
              ))}
            </ul>
          </section>
        )}
      </div>
      {invoice ? (
        <div
          className="fixed inset-0 z-[140] flex items-end justify-center bg-void/70 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => setInvoice(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={invoiceTitleId}
            className="flex h-[min(94dvh,52rem)] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl border border-onSurface/12 bg-graphite shadow-glass sm:rounded-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-onSurface/10 px-4 py-3.5 sm:px-5">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-steel">
                  {L === "es" ? "Confirmación de orden" : "Order confirmation"}
                </p>
                <h2
                  id={invoiceTitleId}
                  className="mt-1 truncate font-mono text-sm font-semibold text-heading"
                >
                  {invoice.publicCode}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-steel">
                  {invoice.quotation?.publicCode
                    ? `${L === "es" ? "Cotización" : "Quote"} ${invoice.quotation.publicCode} · `
                    : null}
                  {L === "es" ? "En proceso de entrega" : "In delivery"}
                </p>
              </div>
              <button
                type="button"
                autoFocus
                onClick={() => setInvoice(null)}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-steel transition hover:bg-onSurface/8 hover:text-heading"
                aria-label={L === "es" ? "Cerrar" : "Close"}
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            </div>
            <div className="px-4 pb-3 pt-3 sm:px-5" role="tablist" aria-label={L === "es" ? "Vista de la confirmación" : "Confirmation view"}>
              <div className="flex rounded-full bg-onSurface/[0.06] p-1">
                <button
                  type="button"
                  role="tab"
                  aria-selected={invoicePane === "document"}
                  onClick={() => setInvoicePane("document")}
                  className={cx(
                    "inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-full px-3 text-xs font-semibold transition",
                    invoicePane === "document"
                      ? "bg-white text-[#141820] shadow-sm"
                      : "text-steel hover:text-heading",
                  )}
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden />
                  {L === "es" ? "Ver confirmación" : "View confirmation"}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={invoicePane === "products"}
                  onClick={() => setInvoicePane("products")}
                  className={cx(
                    "inline-flex min-h-9 flex-1 items-center justify-center rounded-full px-3 text-xs font-semibold transition",
                    invoicePane === "products"
                      ? "bg-white text-[#141820] shadow-sm"
                      : "text-steel hover:text-heading",
                  )}
                >
                  {L === "es" ? "Productos" : "Products"}
                </button>
              </div>
            </div>
            <div
              className={
                invoicePane === "document"
                  ? "relative min-h-0 flex-1 bg-[#dfe3e8]"
                  : "hidden"
              }
            >
              <InvoiceDocument
                purchaseId={invoice.id}
                title={
                  L === "es"
                    ? `Confirmación de orden ${invoice.publicCode}`
                    : `Order confirmation ${invoice.publicCode}`
                }
                locale={L}
              />
            </div>
            <ul
              className={
                invoicePane === "products"
                  ? "min-h-0 flex-1 space-y-2 overflow-y-auto px-4 py-3 sm:px-5"
                  : "hidden"
              }
            >
              {(invoice.quotation?.lines ?? []).length === 0 ? (
                <li className="py-6 text-center text-sm text-steel">
                  {L === "es"
                    ? "Esta confirmación no tiene productos."
                    : "This confirmation has no products."}
                </li>
              ) : (
                (invoice.quotation?.lines ?? []).map((line) => {
                  const price = line.availability === "available" ? line.unitPrice : null;
                  const lineSum = price != null ? price * line.qty : 0;
                  return (
                    <li
                      key={line.id}
                      className="flex items-start gap-3 rounded-xl border border-onSurface/10 bg-white p-2.5"
                    >
                      <ProductThumb src={line.imageUrl} alt={line.name} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold leading-snug text-heading">{line.name}</p>
                        <p className="mt-0.5 break-all font-mono text-[11px] text-steel">
                          {line.brand ? `${line.brand} · ` : ""}
                          {line.mpn || line.sku}
                        </p>
                        <p className="mt-1 text-xs text-steel">
                          {price != null
                            ? `${line.qty} × ${price.toFixed(2)} ${line.currency || "USD"}`
                            : L === "es"
                              ? "No disponible · fuera del total"
                              : "Unavailable · excluded from the total"}
                        </p>
                      </div>
                      <p className="shrink-0 pt-0.5 font-mono text-xs font-semibold text-heading">
                        {price != null ? lineSum.toFixed(2) : "—"}
                      </p>
                    </li>
                  );
                })
              )}
            </ul>
            <div className="border-t border-onSurface/10 px-4 py-3.5 sm:px-5">
              {invoicePane === "products" ? (
                <div className="mb-3 flex items-baseline justify-between gap-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-steel">
                    {L === "es" ? "Total" : "Total"}
                  </p>
                  <p className="font-mono text-sm font-semibold text-heading">
                    {invoiceTotal(invoice.quotation?.lines ?? []).toFixed(2)} USD
                  </p>
                </div>
              ) : null}
              <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-row-reverse sm:flex-wrap sm:justify-start">
                <a
                  href={`/api/account/purchases/${invoice.id}/order`}
                  className={cx(accountBtnPrimaryClass, "min-h-11 px-3 text-sm sm:w-auto sm:px-4")}
                >
                  <Download className="h-4 w-4" aria-hidden />
                  {L === "es" ? "Descargar confirmación" : "Download confirmation"}
                </a>
                <a
                  href={`/api/account/purchases/${invoice.id}/order?view=1`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cx(accountBtnGhostClass, "min-h-11 px-3 text-sm sm:w-auto sm:px-4")}
                >
                  <Eye className="h-4 w-4" aria-hidden />
                  {L === "es" ? "Pantalla completa" : "Full screen"}
                </a>
                <button
                  type="button"
                  onClick={() => setInvoice(null)}
                  className={cx(accountBtnGhostClass, "col-span-2 sm:w-auto")}
                >
                  {L === "es" ? "Cerrar" : "Close"}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </AccountWorkspace>
  );
}
