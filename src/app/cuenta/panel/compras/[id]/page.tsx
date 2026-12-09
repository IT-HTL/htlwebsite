"use client";

import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import { AccountWorkspace } from "@/components/account/AccountWorkspace";
import { PurchaseJourney } from "@/components/commerce/PurchaseJourney";
import { useLanguage } from "@/contexts/language-context";
import type { PurchaseRecord } from "@/lib/commerce-quotes";

export default function CustomerPurchaseDetailPage() {
  const params = useParams<{ id: string }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const { locale } = useLanguage();
  const es = locale !== "en";
  const [purchase, setPurchase] = useState<PurchaseRecord | null>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    if (!id) return;
    let alive = true;
    async function load() {
      const res = await fetch(`/api/account/purchases/${id}`, { cache: "no-store" });
      const data = (await res.json()) as { ok?: boolean; purchase?: PurchaseRecord };
      if (!alive) return;
      if (!res.ok || !data.purchase) {
        setMissing(true);
        return;
      }
      setPurchase(data.purchase);
      setMissing(false);
    }
    void load();
    const timer = window.setInterval(() => void load(), 20000);
    return () => {
      alive = false;
      window.clearInterval(timer);
    };
  }, [id]);

  const ready = purchase?.status === "in_delivery";

  return (
    <AccountWorkspace
      title={es ? "Mi compra" : "My purchase"}
      subtitle={
        es
          ? "Etapa, envío y productos de una compra cuyo pago HTL ya verificó."
          : "Stage, shipment, and products of a purchase whose payment HTL has already verified."
      }
    >
      <Link href="/cuenta/panel/compras" className="text-sm font-semibold text-heading">
        {es ? "← Volver a Compras" : "← Back to Purchases"}
      </Link>
      {!purchase && !missing ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-accent" />
        </div>
      ) : missing || !ready || !purchase ? (
        <p className="mt-4 text-sm text-steel">
          {es
            ? "Esta compra todavía no está verificada."
            : "This purchase is not verified yet."}
        </p>
      ) : (
        <div className="mt-4">
          <PurchaseJourney purchase={purchase} es={es} />
        </div>
      )}
    </AccountWorkspace>
  );
}
