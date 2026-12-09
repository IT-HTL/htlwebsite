"use client";

import { Check, Loader2, MapPin, Package, Truck } from "lucide-react";
import type { ComponentType, ReactNode } from "react";

import { ProductThumb } from "@/components/commerce/ProductThumb";
import type { FulfillmentStage, PurchaseRecord } from "@/lib/commerce-quotes";
import { destinationDetail, formatEta, formatMoment, fulfillmentLabel } from "@/lib/purchase-journey";
import { availableTotal, formatMoney } from "@/lib/quote-validity";

const STAGES: FulfillmentStage[] = ["warehouse", "in_transit", "delivered"];

const STAGE_ICON: Record<FulfillmentStage, ComponentType<{ className?: string }>> = {
  warehouse: Package,
  in_transit: Truck,
  delivered: MapPin,
};

function shortStage(value: FulfillmentStage, es: boolean): string {
  if (value === "in_transit") return es ? "En camino" : "On the way";
  if (value === "delivered") return es ? "Entregada" : "Delivered";
  return es ? "Preparación" : "Preparing";
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-0.5 border-b border-[#eef2f0] py-3 last:border-b-0 min-[480px]:grid-cols-[8.5rem_minmax(0,1fr)] min-[480px]:items-start min-[480px]:gap-3">
      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#5c6b66]">{label}</p>
      <div className="min-w-0 text-sm leading-snug text-[#141820]">{children}</div>
    </div>
  );
}

export function StaffFulfillmentDesk({
  purchase,
  es,
  stage,
  carrier,
  tracking,
  eta,
  note,
  saving,
  notice,
  error,
  onStage,
  onCarrier,
  onTracking,
  onEta,
  onNote,
  onSave,
}: {
  purchase: PurchaseRecord;
  es: boolean;
  stage: FulfillmentStage;
  carrier: string;
  tracking: string;
  eta: string;
  note: string;
  saving: boolean;
  notice: string | null;
  error: string | null;
  onStage: (value: FulfillmentStage) => void;
  onCarrier: (value: string) => void;
  onTracking: (value: string) => void;
  onEta: (value: string) => void;
  onNote: (value: string) => void;
  onSave: () => void;
}) {
  const quote = purchase.quotation;
  const place = destinationDetail(quote?.shipping, es);
  const lines = quote?.lines ?? [];
  const priced = availableTotal(lines);
  const paid = formatMoment(purchase.paidAt, es);
  const receipt = formatMoment(purchase.receiptUploadedAt, es);
  const savedStage = purchase.fulfillmentStage;
  const savedCarrier = (purchase.fulfillmentCarrier ?? "").trim();
  const savedTracking = (purchase.fulfillmentTracking ?? "").trim();
  const savedEta = purchase.fulfillmentEta?.slice(0, 10) ?? "";
  const savedNote = (purchase.fulfillmentNote ?? "").trim();
  const draftCarrier = carrier.trim();
  const draftTracking = tracking.trim();
  const draftNote = note.trim();
  const dirty =
    stage !== savedStage ||
    draftCarrier !== savedCarrier ||
    draftTracking !== savedTracking ||
    eta !== savedEta ||
    draftNote !== savedNote;
  const changes: string[] = [];
  if (stage !== savedStage) {
    changes.push(
      es
        ? `Etapa: ${fulfillmentLabel(savedStage, true)} → ${fulfillmentLabel(stage, true)}`
        : `Stage: ${fulfillmentLabel(savedStage, false)} → ${fulfillmentLabel(stage, false)}`,
    );
  }
  if (draftCarrier !== savedCarrier) changes.push(es ? "Paquetería" : "Carrier");
  if (draftTracking !== savedTracking) changes.push(es ? "Guía" : "Tracking");
  if (eta !== savedEta) changes.push(es ? "Llegada estimada" : "Estimated arrival");
  if (draftNote !== savedNote) changes.push(es ? "Nota" : "Note");
  const etaLabel = formatEta(eta || null, es);
  const publishedIndex = STAGES.indexOf(savedStage);

  const stageCopy = (value: FulfillmentStage) =>
    value === "warehouse"
      ? es
        ? "El cliente ve que su pedido se está preparando."
        : "The customer sees the order being prepared."
      : value === "in_transit"
        ? es
          ? "Activa el recorrido del camión."
          : "Turns on the truck route."
        : es
          ? "El camión queda en la entrega."
          : "The truck stays at delivery.";

  const stageTitle = (value: FulfillmentStage) =>
    value === "in_transit"
      ? es
        ? "En proceso de entrega"
        : "Out for delivery"
      : value === "delivered"
        ? es
          ? "Entregada"
          : "Delivered"
        : es
          ? "En preparación"
          : "Being prepared";

  return (
    <section className="rounded-3xl border border-[#d7e3df] bg-white shadow-[0_16px_40px_rgba(15,21,32,0.05)]">
      <div className="border-b border-[#eef2f0] bg-[linear-gradient(180deg,#f4faf7,#ffffff)] px-3 py-4 sm:px-5">
        <div className="flex flex-col gap-3 min-[640px]:flex-row min-[640px]:items-end min-[640px]:justify-between">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#0f766e]">
              {es ? "Consola de compra" : "Purchase console"}
            </p>
            <h1 className="mt-1 break-all font-mono text-lg font-semibold tracking-tight text-[#141820] min-[420px]:text-xl">
              {purchase.publicCode}
            </h1>
            <p className="mt-1 text-sm text-[#3d4654]">
              {quote?.customerName?.trim() || (es ? "Cliente sin nombre" : "Customer without a name")}
              {quote?.publicCode ? ` · ${quote.publicCode}` : ""}
            </p>
          </div>
          <div className="rounded-2xl border border-[#c9dbd4] bg-white px-3 py-3 min-[640px]:min-w-[12.5rem] min-[640px]:text-right">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#0f766e]">{es ? "Total publicado" : "Published total"}</p>
            <p className="mt-1 font-mono text-xl font-semibold leading-none text-[#141820]">{formatMoney(priced.amount, priced.currency)}</p>
            <p className="mt-1 text-xs text-[#5c6b66]">{fulfillmentLabel(savedStage, es)}</p>
          </div>
        </div>

        <ol className="mt-4 grid grid-cols-3 gap-1.5">
          {STAGES.map((value, index) => {
            const published = index <= publishedIndex;
            const editing = value === stage && stage !== savedStage;
            const Icon = STAGE_ICON[value];
            return (
              <li
                key={value}
                className={`min-w-0 rounded-2xl border px-2 py-2 ${
                  editing ? "border-[#0f766e] bg-[#f0fdfa]" : published ? "border-[#c9dbd4] bg-[#f7fbf9]" : "border-[#e6ebf0] bg-[#f8faf9]"
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <Icon className={`h-3.5 w-3.5 shrink-0 ${published || editing ? "text-[#0f766e]" : "text-[#5c6b66]"}`} />
                  <span className="truncate text-[11px] font-semibold text-[#141820] min-[640px]:text-xs">{shortStage(value, es)}</span>
                </span>
                <span className="mt-1 block truncate text-[10px] font-bold uppercase tracking-[0.08em] text-[#0f766e]">
                  {editing ? (es ? "En edición" : "Editing") : value === savedStage ? (es ? "Publicada" : "Published") : published ? (es ? "Hecha" : "Done") : es ? "Después" : "Later"}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="grid items-start gap-4 px-3 py-4 sm:px-5 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
        <div className="order-2 min-w-0 rounded-2xl border border-[#e6ebf0] bg-[#f8fbf9] px-3 py-1 sm:px-4 lg:order-1">
          <Row label={es ? "Correo" : "Email"}>
            <p className="break-all font-semibold">{quote?.customerEmail || "—"}</p>
          </Row>
          <Row label={es ? "Pago" : "Payment"}>
            <p className="font-semibold">{paid || (es ? "Confirmado" : "Confirmed")}</p>
          </Row>
          <Row label={es ? "Comprobante" : "Receipt"}>
            <p className="font-semibold">{receipt || (es ? "Recibido" : "Received")}</p>
            {purchase.receiptFilename ? (
              <a
                href={`/api/staff/purchases/${purchase.id}/receipt`}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-[#0f766e]"
              >
                {es ? "Abrir comprobante" : "Open receipt"}
              </a>
            ) : null}
          </Row>
          <Row label={es ? "Entrega" : "Delivery"}>
            {place.recipient ? <p className="font-semibold">{place.recipient}</p> : null}
            {place.street ? <p>{place.street}</p> : null}
            {place.locality ? <p className="text-[#3d4654]">{place.locality}</p> : null}
            {!place.street && !place.locality ? <p>{place.summary}</p> : null}
          </Row>
          {quote?.respondedByName ? (
            <Row label={es ? "Atendió" : "Answered by"}>
              <p className="font-semibold">{quote.respondedByName}</p>
            </Row>
          ) : null}
          {quote?.customerMessage?.trim() ? (
            <Row label={es ? "Mensaje" : "Message"}>
              <p className="max-h-32 overflow-auto whitespace-pre-wrap text-[#3d4654]">{quote.customerMessage.trim()}</p>
            </Row>
          ) : null}
          <div className="py-3">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#5c6b66]">
              {lines.length} {es ? (lines.length === 1 ? "producto" : "productos") : lines.length === 1 ? "product" : "products"}
            </p>
            <ul className="mt-2 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {lines.map((line) => (
                <li key={line.id} className="w-[9.5rem] shrink-0 rounded-xl border border-[#e6ebf0] bg-white p-2">
                  <ProductThumb src={line.imageUrl} alt={line.name} size="sm" />
                  <p className="mt-2 line-clamp-2 text-xs font-semibold leading-snug text-[#141820]">{line.name}</p>
                  <p className="mt-1 text-[11px] text-[#5c6b66]">
                    × {line.qty}
                    {line.availability === "available" ? "" : es ? " · fuera" : " · out"}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="order-1 min-w-0 lg:order-2">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#5c6b66]">
            {es ? "Lo que vas a publicar" : "What you will publish"}
          </p>
          <div className="mt-2 space-y-2">
            {STAGES.map((value) => {
              const selected = stage === value;
              const Icon = STAGE_ICON[value];
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onStage(value)}
                  className={`flex w-full min-h-14 items-start gap-3 rounded-2xl border px-3 py-3 text-left ${
                    selected ? "border-[#0f766e] bg-[#f0fdfa]" : "border-[#d7e3df] bg-white"
                  }`}
                >
                  <span
                    className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                      selected ? "bg-[#0f766e] text-white text-keep-white" : "bg-[#e7eeeb] text-[#3d4654]"
                    }`}
                  >
                    {selected ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                  </span>
                  <span className="min-w-0">
                    <span className={`block text-sm font-semibold ${selected ? "text-[#0f766e]" : "text-[#141820]"}`}>
                      {stageTitle(value)}
                    </span>
                    <span className="mt-0.5 block text-xs leading-snug text-[#3d4654]">{stageCopy(value)}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-3 grid gap-3">
            <label className="text-xs font-semibold text-[#3d4654]">
              <span className="flex items-center justify-between gap-2">
                {es ? "Paquetería" : "Carrier"}
                <span className={carrier.length > 72 ? "font-normal text-[#9a3412]" : "font-normal text-[#5c6b66]"}>{carrier.length}/80</span>
              </span>
              <input
                value={carrier}
                onChange={(event) => onCarrier(event.target.value)}
                maxLength={80}
                autoComplete="off"
                className="mt-1 block w-full min-w-0 min-h-12 rounded-xl border border-[#d7e3df] bg-white px-3 text-base font-normal text-[#141820] outline-none focus:border-[#0f766e] sm:text-sm"
              />
            </label>
            <label className="text-xs font-semibold text-[#3d4654]">
              <span className="flex items-center justify-between gap-2">
                {es ? "Guía" : "Tracking"}
                <span className={tracking.length > 36 ? "font-normal text-[#9a3412]" : "font-normal text-[#5c6b66]"}>{tracking.length}/40</span>
              </span>
              <input
                value={tracking}
                onChange={(event) => onTracking(event.target.value)}
                maxLength={40}
                autoComplete="off"
                className="mt-1 block w-full min-w-0 min-h-12 rounded-xl border border-[#d7e3df] bg-white px-3 font-mono text-base font-normal text-[#141820] outline-none focus:border-[#0f766e] sm:text-sm"
              />
            </label>
            <label className="text-xs font-semibold text-[#3d4654]">
              <span className="flex items-center justify-between gap-2">
                {es ? "Llegada estimada" : "Estimated arrival"}
                {etaLabel ? <span className="truncate font-normal text-[#0f766e]">{etaLabel}</span> : null}
              </span>
              <input
                type="date"
                value={eta}
                min="2024-01-01"
                max="2035-12-31"
                onChange={(event) => onEta(event.target.value)}
                className="mt-1 block w-full min-w-0 max-w-full min-h-12 rounded-xl border border-[#d7e3df] bg-white px-3 text-base font-normal text-[#141820] outline-none focus:border-[#0f766e] sm:text-sm"
              />
            </label>
            <label className="text-xs font-semibold text-[#3d4654]">
              <span className="flex items-center justify-between gap-2">
                {es ? "Nota para el cliente" : "Note for the customer"}
                <span className={note.length > 216 ? "font-normal text-[#9a3412]" : "font-normal text-[#5c6b66]"}>{note.length}/240</span>
              </span>
              <textarea
                value={note}
                onChange={(event) => onNote(event.target.value)}
                maxLength={240}
                rows={4}
                className="mt-1 block w-full min-w-0 resize-y rounded-xl border border-[#d7e3df] bg-white px-3 py-3 text-base font-normal leading-relaxed text-[#141820] outline-none focus:border-[#0f766e] sm:text-sm"
              />
            </label>
          </div>

          {dirty ? (
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {changes.map((change) => (
                <li key={change} className="max-w-full rounded-full border border-[#99f6e4] bg-[#f0fdfa] px-2.5 py-1 text-[11px] font-semibold leading-snug text-[#0f766e]">
                  {change}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-xs leading-relaxed text-[#5c6b66]">
              {es ? "Lo guardado es lo que el cliente tiene en pantalla." : "What is saved is what the customer has on screen."}
            </p>
          )}

          <div className="mt-3 flex flex-col gap-2 border-t border-[#eef2f0] pt-3 min-[480px]:flex-row min-[480px]:flex-wrap min-[480px]:items-center">
            <button
              type="button"
              onClick={onSave}
              disabled={saving}
              className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-accent px-5 text-sm font-bold text-void disabled:opacity-60 min-[480px]:w-auto"
            >
              {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {es ? "Guardar recorrido" : "Save journey"}
            </button>
            {notice ? <p className="text-sm font-medium text-[#134e4a]">{notice}</p> : null}
            {error ? <p className="text-sm font-medium text-red-700">{error}</p> : null}
            {dirty && !notice && !error ? (
              <p className="min-w-0 text-sm leading-snug text-[#3d4654]">
                {es ? "Abajo ya se ve el borrador. El cliente lo recibe al guardar." : "The draft is already visible below. The customer receives it when you save."}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
