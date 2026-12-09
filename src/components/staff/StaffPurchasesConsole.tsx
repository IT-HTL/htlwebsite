"use client";

import { Loader2, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { ProductThumb } from "@/components/commerce/ProductThumb";
import { StaffTransferSettings } from "@/components/staff/StaffTransferSettings";
import { useLanguage } from "@/contexts/language-context";
import type { PurchaseRecord, PurchaseStatus } from "@/lib/commerce-quotes";
import { fulfillmentLabel } from "@/lib/purchase-journey";
import { availableTotal, formatMoney } from "@/lib/quote-validity";

function statusLabel(status: PurchaseStatus, es: boolean): string {
  if (status === "verifying") return es ? "Verificación en curso" : "Verification in progress";
  if (status === "in_delivery") return es ? "En proceso de entrega" : "In delivery";
  return es ? "Pendiente a pagar" : "Pending payment";
}

export function StaffPurchasesConsole() {
  const { locale } = useLanguage();
  const es = locale !== "en";
  const [purchases, setPurchases] = useState<PurchaseRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/staff/purchases", { cache: "no-store" });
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
    }, 12000);
    return () => {
      alive = false;
      window.clearInterval(timer);
    };
  }, [load]);

  async function release(id: string) {
    setBusyId(id);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/staff/purchases/${id}/release`, { method: "POST" });
      const data = (await res.json()) as { ok?: boolean; emailSent?: boolean };
      if (!res.ok || !data.ok) {
        setError(
          es
            ? "Solo se puede liberar una compra que ya tiene comprobante en verificación."
            : "Only a purchase with a receipt under verification can be released.",
        );
        return;
      }
      setNotice(
        es
          ? data.emailSent
            ? "Pago confirmado. El cliente recibió el correo y puede descargar la orden marcada como PAGADO."
            : "Pago confirmado. La orden queda marcada como PAGADO. No se pudo enviar el correo."
          : data.emailSent
            ? "Payment confirmed. The customer received the email and can download the order marked PAID."
            : "Payment confirmed. The order is marked PAID. The email could not be sent.",
      );
      await load();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold text-heading">
            {es ? "Compras" : "Purchases"}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-steel">
            {es
              ? "Cuando el cliente sube su comprobante, la compra queda en verificación. Revísalo y, si el pago es correcto, pásala a entrega."
              : "After the customer uploads a receipt, the purchase stays in verification. Review it and move it to delivery when the payment is correct."}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-onSurface/15 px-3 text-sm font-semibold"
        >
          <RefreshCw className="h-4 w-4" />
          {es ? "Actualizar" : "Refresh"}
        </button>
      </header>

      {notice ? <p className="text-sm font-medium text-heading">{notice}</p> : null}
      {error ? <p className="text-sm font-medium text-red-700">{error}</p> : null}

      <StaffTransferSettings />

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-7 w-7 animate-spin text-accent" />
        </div>
      ) : purchases.length === 0 ? (
        <p className="rounded-2xl border border-onSurface/10 p-4 text-sm text-steel">
          {es ? "Aún no hay compras." : "No purchases yet."}
        </p>
      ) : (
        <ul className="space-y-3">
          {[...purchases]
            .sort((a, b) => {
              const rank = { verifying: 0, pending_payment: 1, in_delivery: 2 };
              return rank[a.status] - rank[b.status] || b.createdAt.localeCompare(a.createdAt);
            })
            .map((purchase) => {
            const total = availableTotal(purchase.quotation?.lines ?? []);
            return (
            <li
              key={purchase.id}
              className="rounded-2xl border border-onSurface/10 bg-white p-4 shadow-[0_12px_32px_rgba(15,21,32,0.04)]"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-mono text-xs font-semibold text-[#141820]">
                    {purchase.publicCode}
                  </p>
                  <p className="mt-1 truncate text-sm text-steel">
                    {purchase.quotation?.customerName || purchase.quotation?.customerEmail || "—"}
                  </p>
                  <div className="mt-2 flex gap-1.5 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {(purchase.quotation?.lines ?? []).map((line) => (
                      <ProductThumb key={line.id} src={line.imageUrl} alt={line.name} size="sm" />
                    ))}
                  </div>
                </div>
                <span className="rounded-full border border-black/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#141820]">
                  {purchase.status === "in_delivery"
                    ? fulfillmentLabel(purchase.fulfillmentStage, es)
                    : statusLabel(purchase.status, es)}
                </span>
              </div>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                <div className="rounded-xl bg-[#f4f6f8] px-3 py-2 sm:mr-1">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#3d4654]">
                    {es ? "Debe coincidir" : "Must match"}
                  </p>
                  <p className="font-mono text-lg font-semibold leading-tight text-[#141820]">
                    {formatMoney(total.amount, total.currency)}
                  </p>
                </div>
                {purchase.receiptFilename ? (
                  <a
                    href={`/api/staff/purchases/${purchase.id}/receipt`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center justify-center rounded-xl border border-black/15 bg-white px-4 text-sm font-semibold text-[#141820]"
                  >
                    {es ? "Ver comprobante" : "View receipt"}
                  </a>
                ) : null}
                {purchase.status === "in_delivery" ? (
                  <Link
                    href={`/admin/htl/compras/${purchase.id}`}
                    className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#0f766e] px-4 text-sm font-bold text-white text-keep-white"
                  >
                    {es ? "Cargar datos de compra" : "Load purchase details"}
                  </Link>
                ) : null}
                {purchase.status === "verifying" ? (
                  <button
                    type="button"
                    onClick={() => void release(purchase.id)}
                    disabled={busyId === purchase.id}
                    className="inline-flex min-h-11 items-center justify-center rounded-xl bg-accent px-4 text-sm font-bold text-void disabled:opacity-60"
                  >
                    {busyId === purchase.id ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : null}
                    {es ? "Validar pago y pasar a entrega" : "Validate payment and start delivery"}
                  </button>
                ) : null}
              </div>
            </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
