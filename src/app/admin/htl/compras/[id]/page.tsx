"use client";

import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import { PurchaseJourney } from "@/components/commerce/PurchaseJourney";
import { StaffFulfillmentDesk } from "@/components/staff/StaffFulfillmentDesk";
import { useLanguage } from "@/contexts/language-context";
import type { FulfillmentStage, PurchaseRecord } from "@/lib/commerce-quotes";

export default function StaffPurchaseDetailPage() {
  const params = useParams<{ id: string }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const { locale } = useLanguage();
  const es = locale !== "en";
  const [purchase, setPurchase] = useState<PurchaseRecord | null>(null);
  const [missing, setMissing] = useState(false);
  const [stage, setStage] = useState<FulfillmentStage>("warehouse");
  const [carrier, setCarrier] = useState("");
  const [tracking, setTracking] = useState("");
  const [eta, setEta] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let alive = true;
    void (async () => {
      const res = await fetch(`/api/staff/purchases/${id}`, { cache: "no-store" });
      const data = (await res.json()) as { ok?: boolean; purchase?: PurchaseRecord };
      if (!alive) return;
      if (!res.ok || !data.purchase) {
        setMissing(true);
        return;
      }
      setPurchase(data.purchase);
      setStage(data.purchase.fulfillmentStage);
      setCarrier(data.purchase.fulfillmentCarrier ?? "");
      setTracking(data.purchase.fulfillmentTracking ?? "");
      setEta(data.purchase.fulfillmentEta?.slice(0, 10) ?? "");
      setNote(data.purchase.fulfillmentNote ?? "");
    })();
    return () => {
      alive = false;
    };
  }, [id]);

  async function save() {
    if (!id) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/staff/purchases/${id}/fulfillment`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stage,
          carrier,
          tracking,
          eta: eta || null,
          note,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; purchase?: PurchaseRecord };
      if (!res.ok || !data.purchase) {
        setError(
          es
            ? "No se guardó. La compra tiene que estar verificada."
            : "It was not saved. The purchase has to be verified.",
        );
        return;
      }
      setPurchase(data.purchase);
      setNotice(es ? "El cliente ya ve este recorrido." : "The customer now sees this journey.");
    } finally {
      setSaving(false);
    }
  }

  const ready = purchase?.status === "in_delivery";
  const dirty =
    !!purchase &&
    (stage !== purchase.fulfillmentStage ||
      carrier.trim() !== (purchase.fulfillmentCarrier ?? "").trim() ||
      tracking.trim() !== (purchase.fulfillmentTracking ?? "").trim() ||
      (eta || "") !== (purchase.fulfillmentEta?.slice(0, 10) ?? "") ||
      note.trim() !== (purchase.fulfillmentNote ?? "").trim());

  return (
    <div className="space-y-4">
      <Link href="/admin/htl/compras" className="inline-flex min-h-11 items-center text-sm font-semibold text-heading">
        {es ? "← Volver a Compras" : "← Back to Purchases"}
      </Link>
      {!purchase && !missing ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-accent" />
        </div>
      ) : missing || !ready || !purchase ? (
        <p className="text-sm text-steel">
          {es
            ? "Primero hay que verificar el pago de esta compra."
            : "Verify this purchase's payment first."}
        </p>
      ) : (
        <>
          <StaffFulfillmentDesk
            purchase={purchase}
            es={es}
            stage={stage}
            carrier={carrier}
            tracking={tracking}
            eta={eta}
            note={note}
            saving={saving}
            notice={notice}
            error={error}
            onStage={setStage}
            onCarrier={setCarrier}
            onTracking={setTracking}
            onEta={setEta}
            onNote={setNote}
            onSave={() => void save()}
          />
          <section className="overflow-hidden rounded-3xl border border-onSurface/10">
            <div className="flex flex-col gap-2 px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-steel">
                  {es ? "Vista del cliente" : "Customer view"}
                </p>
                <p className="mt-1 text-sm leading-snug text-heading">
                  {dirty
                    ? es
                      ? "Este recuadro ya enseña el borrador."
                      : "This frame already shows the draft."
                    : es
                      ? "Esto es lo que el cliente tiene publicado."
                      : "This is what the customer has published."}
                </p>
              </div>
              <span
                className={`inline-flex w-fit rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.08em] ${
                  dirty ? "bg-[#f0fdfa] text-[#0f766e]" : "bg-onSurface/5 text-steel"
                }`}
              >
                {dirty ? (es ? "Borrador" : "Draft") : es ? "Publicado" : "Published"}
              </span>
            </div>
            <div className="border-t border-onSurface/10 bg-[#f7fbf9] p-2 sm:p-4">
              <PurchaseJourney
                purchase={purchase}
                es={es}
                stage={stage}
                audience="staff"
                preview={{
                  carrier: carrier.trim() || null,
                  tracking: tracking.trim() || null,
                  eta: eta || null,
                  note: note.trim() || null,
                }}
              />
            </div>
          </section>
        </>
      )}
    </div>
  );
}
