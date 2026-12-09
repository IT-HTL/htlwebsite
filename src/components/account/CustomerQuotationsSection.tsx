"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ChevronDown, Clock3, Loader2, Upload, Wallet } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { AccountWorkspace } from "@/components/account/AccountWorkspace";
import { CartQuoteRequests } from "@/components/account/CartQuoteRequests";
import { StatusFilterBar } from "@/components/account/StatusFilterBar";
import { accountBtnPrimaryClass } from "@/components/account/account-styles";
import { ProductThumb } from "@/components/commerce/ProductThumb";
import { useLanguage } from "@/contexts/language-context";
import type { QuotationRecord, QuoteStatus } from "@/lib/commerce-quotes";
import {
  availableTotal,
  formatMoney,
  formatQuoteDeadline,
  isQuoteExpired,
} from "@/lib/quote-validity";

type QuoteFilter = "all" | "pending" | "attended";

function statusName(status: QuoteStatus, es: boolean): string {
  if (status === "pending") return es ? "Pendiente" : "Pending";
  if (status === "attended") return es ? "Atendido" : "Answered";
  return es ? "Compra realizada" : "Purchased";
}

function PaymentHint({ es, amount }: { es: boolean; amount: string }) {
  const [pinned, setPinned] = useState(false);
  const [hover, setHover] = useState(false);
  const rootRef = useRef<HTMLSpanElement>(null);
  const open = pinned || hover;
  const text = es
    ? `Aquí sube la captura de tu pago realizado (“transferencia”) por ${amount}. Al recibirla te llevamos a Compras, en verificación. Cuando HTL confirme el pago, la confirmación de orden queda en Facturas.`
    : `Upload the screenshot of your completed payment (“transfer”) for ${amount}. We then take you to Purchases, under verification. Once HTL confirms the payment, the order confirmation is kept in Invoices.`;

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
        className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-onSurface/25 bg-white text-sm font-bold text-heading"
        aria-label={es ? "Qué archivo subir" : "Which file to upload"}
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
          className="absolute right-0 top-12 z-30 w-[min(18rem,calc(100vw-2.5rem))] rounded-xl border border-onSurface/15 bg-white p-3 text-left text-xs font-medium normal-case leading-relaxed tracking-normal text-[#141820] shadow-[0_12px_32px_rgba(15,21,32,0.12)]"
        >
          {text}
        </span>
      ) : null}
    </span>
  );
}

export function CustomerQuotationsSection() {
  const { locale } = useLanguage();
  const es = locale !== "en";
  const reduced = useReducedMotion();
  const router = useRouter();
  const [quotes, setQuotes] = useState<QuotationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [filter, setFilter] = useState<QuoteFilter>("all");

  const load = useCallback(async () => {
    const res = await fetch("/api/account/quotations", { cache: "no-store" });
    const data = (await res.json()) as { ok?: boolean; quotations?: QuotationRecord[] };
    if (res.ok && data.ok) setQuotes(data.quotations ?? []);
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
    return () => {
      alive = false;
    };
  }, [load]);

  async function uploadProof(id: string, file: File) {
    setBusyId(id);
    setError(null);
    try {
      const body = new FormData();
      body.set("file", file);
      const res = await fetch(`/api/account/quotations/${id}/payment-proof`, {
        method: "POST",
        body,
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(
          data.error === "expired"
            ? es
              ? "Esta cotización ya venció. Solicítala de nuevo desde tu lista del carrito."
              : "This quote has expired. Request it again from your cart list."
            : es
              ? "La captura debe ser JPG, PNG, WEBP o PDF, de hasta 5 MB."
              : "The screenshot must be JPG, PNG, WEBP, or PDF, up to 5 MB.",
        );
        return;
      }
      router.push("/cuenta/panel/compras?verificando=1");
    } finally {
      setBusyId(null);
    }
  }

  const activeQuotes = quotes.filter((quote) => quote.status !== "converted");
  const visible =
    filter === "all" ? activeQuotes : activeQuotes.filter((quote) => quote.status === filter);

  return (
    <AccountWorkspace
      title={es ? "Cotizaciones" : "Quotes"}
      subtitle={
        es
          ? "Las listas del carrito se envían desde aquí. Pendiente: HTL aún no responde. Atendido: la cotización vale 7 días."
          : "Cart lists are sent from here. Pending: HTL has not replied. Answered: the quote is valid for 7 days."
      }
    >
      <div className="space-y-6">
      <CartQuoteRequests onQuoted={() => void load()} />
      {loading ? (
        <div className="flex justify-center py-10">
          <Loader2 className="h-6 w-6 animate-spin text-accent" />
        </div>
      ) : activeQuotes.length === 0 ? (
        <p className="text-sm text-steel">
          {quotes.length > 0 ? (
            <>
              {es
                ? "Las cotizaciones que ya pasaron a compra están en Compras."
                : "Quotes that already became a purchase are in Purchases."}{" "}
              <Link href="/cuenta/panel/compras" className="font-semibold text-heading underline">
                {es ? "Ir a Compras" : "Go to Purchases"}
              </Link>
            </>
          ) : es ? (
            "Todavía no tienes cotizaciones enviadas."
          ) : (
            "You have no quotes yet."
          )}
        </p>
      ) : (
        <div className="space-y-3">
          <StatusFilterBar
            label={es ? "Filtrar por estado" : "Filter by status"}
            value={filter}
            onChange={setFilter}
            options={(["all", "pending", "attended"] as const).map((id) => ({
              id,
              label: id === "all" ? (es ? "Todas" : "All") : statusName(id, es),
              count:
                id === "all"
                  ? activeQuotes.length
                  : activeQuotes.filter((quote) => quote.status === id).length,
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
              {es
                ? "No hay cotizaciones con este estado."
                : "There are no quotes with this status."}
            </p>
          ) : (
            <ul className="space-y-3">
              {visible.map((quote) => {
                const open = openId === quote.id;
                const priced = availableTotal(quote.lines);
                const total = priced.amount;
                const amountLabel = formatMoney(priced.amount, priced.currency);
                const availableCount = quote.lines.filter(
                  (line) => line.availability === "available",
                ).length;
                const unavailableCount = quote.lines.length - availableCount;
                const allUnavailable = quote.lines.length > 0 && availableCount === 0;
                const deadline = formatQuoteDeadline(quote.respondedAt, es ? "es" : "en");
                const expired = quote.status === "attended" && isQuoteExpired(quote.respondedAt);
                return (
                  <li key={quote.id} className="rounded-2xl border border-onSurface/10 bg-white p-3 sm:p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-mono text-xs font-semibold text-heading">{quote.publicCode}</p>
                        <p className="mt-1 text-sm text-steel">
                          {quote.lines.length} {es ? "productos" : "products"}
                          {quote.status !== "pending" && !allUnavailable
                            ? ` · ${total.toFixed(2)} USD`
                            : ""}
                        </p>
                      </div>
                      <span className="rounded-full border border-onSurface/15 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-heading">
                        {statusName(quote.status, es)}
                      </span>
                    </div>
                    <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                      {quote.lines.map((line) => (
                        <ProductThumb key={line.id} src={line.imageUrl} alt={line.name} size="sm" />
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => setOpenId(open ? null : quote.id)}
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
                        {quote.lines.map((line) => (
                          <li
                            key={line.id}
                            className="flex items-start gap-3 rounded-xl border border-onSurface/10 p-2.5 sm:p-3"
                          >
                            <ProductThumb src={line.imageUrl} alt={line.name} />
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-heading">{line.name}</p>
                              <p className="mt-0.5 break-all font-mono text-[11px] text-steel">
                                {line.mpn} · {line.qty} {es ? "uds" : "pcs"}
                                {line.tmeSource ? " · TME" : ""}
                              </p>
                              {quote.status !== "pending" ? (
                                <p className="mt-1 text-sm text-steel">
                                  {line.availability === "available"
                                    ? `${es ? "Disponible" : "Available"} · ${line.unitPrice ?? "—"} ${line.currency}`
                                    : es
                                      ? "No disponible"
                                      : "Unavailable"}
                                  {line.adminNote ? ` · ${line.adminNote}` : ""}
                                </p>
                              ) : null}
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    {quote.status === "attended" ? (
                      <div className="mt-4 space-y-3">
                        {unavailableCount > 0 ? (
                          <p className="rounded-2xl border border-[#fed7aa] bg-[#fff7ed] px-3.5 py-3 text-sm leading-relaxed text-[#141820]">
                            {allUnavailable
                              ? unavailableCount === 1
                                ? es
                                  ? "Por el momento no contamos con este producto. Vamos a trabajar en cotizar su disponibilidad lo antes posible."
                                  : "We do not have this product available right now. We will work on quoting its availability as soon as possible."
                                : es
                                  ? "Por el momento no contamos con estos productos. Vamos a trabajar en cotizar su disponibilidad lo antes posible."
                                  : "We do not have these products available right now. We will work on quoting their availability as soon as possible."
                              : unavailableCount === 1
                                ? es
                                  ? "Por el momento no contamos con uno de los productos. Vamos a cotizar su disponibilidad lo antes posible. El monto de abajo es solo lo que sí está disponible."
                                  : "We do not have one product available right now. We will quote its availability as soon as possible. The amount below covers only what is available."
                                : es
                                  ? "Por el momento no contamos con algunos productos. Vamos a cotizar su disponibilidad lo antes posible. El monto de abajo es solo lo que sí está disponible."
                                  : "We do not have some products available right now. We will quote their availability as soon as possible. The amount below covers only what is available."}
                          </p>
                        ) : null}
                        {allUnavailable ? null : (
                        <div className="grid gap-2 sm:grid-cols-2">
                          <div className="rounded-2xl border border-accent/30 bg-accent/[0.07] px-3.5 py-3">
                            <div className="flex items-center gap-2 text-accent-glow">
                              <Wallet className="h-4 w-4 shrink-0" aria-hidden />
                              <p className="text-[10px] font-semibold uppercase tracking-[0.16em]">
                                {es ? "A transferir" : "To transfer"}
                              </p>
                            </div>
                            <p className="mt-1.5 font-mono text-xl font-semibold leading-none text-heading sm:text-2xl">
                              {amountLabel}
                            </p>
                            <p className="mt-1.5 text-[11px] leading-snug text-steel">
                              {es ? "Solo el total de lo disponible" : "Available lines only"}
                            </p>
                          </div>
                          <div
                            className={`rounded-2xl border px-3.5 py-3 ${
                              expired
                                ? "border-ember/35 bg-ember/10"
                                : "border-black/8 bg-[#f4f6f8]"
                            }`}
                          >
                            <div className={`flex items-center gap-2 ${expired ? "text-ember" : "text-[#3d4654]"}`}>
                              <Clock3 className="h-4 w-4 shrink-0" aria-hidden />
                              <p className="text-[10px] font-semibold uppercase tracking-[0.16em]">
                                {expired
                                  ? es
                                    ? "Vencida"
                                    : "Expired"
                                  : es
                                    ? "Paga antes de"
                                    : "Pay before"}
                              </p>
                            </div>
                            <p className="mt-1.5 text-sm font-semibold leading-snug text-heading sm:text-base">
                              {deadline ?? (es ? "Sin fecha" : "No date")}
                            </p>
                            <p className="mt-1.5 text-[11px] leading-snug text-steel">
                              {expired
                                ? es
                                  ? "Solicítala de nuevo desde el carrito"
                                  : "Request it again from the cart"
                                : es
                                  ? "7 días desde la respuesta de HTL"
                                  : "7 days from HTL's reply"}
                            </p>
                          </div>
                        </div>
                        )}
                        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                        <a
                          href={`/api/account/quotations/${quote.id}/document`}
                          className={`${accountBtnPrimaryClass} min-h-11 px-4 text-center text-sm`}
                        >
                          {es ? "Descargar cotización" : "Download quote"}
                        </a>
                        {expired || allUnavailable ? null : (
                        <div className="flex items-center gap-2">
                          <label
                            className={`inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border border-onSurface/15 px-4 text-sm font-semibold text-heading sm:flex-none ${
                              busyId === quote.id ? "pointer-events-none opacity-60" : ""
                            }`}
                          >
                            {busyId === quote.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Upload className="h-4 w-4" aria-hidden />
                            )}
                            {es ? "Subir captura de pago" : "Upload payment screenshot"}
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp,application/pdf"
                              className="sr-only"
                              onChange={(event) => {
                                const file = event.target.files?.[0];
                                if (file) void uploadProof(quote.id, file);
                                event.target.value = "";
                              }}
                            />
                          </label>
                          <PaymentHint es={es} amount={amountLabel} />
                        </div>
                        )}
                        </div>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
          </motion.div>
        </div>
      )}
      {error ? <p className="mt-3 text-sm font-medium text-red-700">{error}</p> : null}
      </div>
    </AccountWorkspace>
  );
}
