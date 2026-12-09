"use client";

import { ListPlus, Mail } from "lucide-react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/contexts/auth-context";
import { useEcQuote } from "@/contexts/ec-quote-context";
import { useLanguage } from "@/contexts/language-context";
import { useProductActionToast } from "@/contexts/product-action-toast-context";
import { ecShopCopy } from "@/data/ec-shop-content";
import type { EcShopProduct } from "@/data/ec-shop-types";
import type { Locale } from "@/data/navigation";
import {
  saveUserPurchaseOrder,
  stagePendingPurchaseOrder,
} from "@/lib/purchase-orders";

type Props = {
  product: EcShopProduct;
  /** Nota opcional (p. ej. variante ESD en la ficha). */
  variantNote?: string;
  className?: string;
  size?: "card" | "sheet";
  /** Cantidad al añadir a la lista (p. ej. ficha landing TME). */
  qty?: number;
  /** En landing TME: cotización DDP como acción principal. */
  preferQuote?: boolean;
  /** Oculta el botón de cotizar (landing TME: solo agregar a lista). */
  hideQuote?: boolean;
  addLabel?: string;
  quoteLabel?: string;
};

export function ShopProductActions({
  product,
  variantNote: _variantNote,
  className = "",
  size = "card",
  qty,
  preferQuote = false,
  hideQuote = false,
  addLabel,
  quoteLabel,
}: Props) {
  const { locale } = useLanguage();
  const L: Locale = locale === "es" ? "es" : "en";
  const { user } = useAuth();
  const router = useRouter();
  const { addLine, hasProduct, getQty } = useEcQuote();
  const { pushToast } = useProductActionToast();
  const inList = hasProduct(product.id);
  const compact = size === "card";

  const addQty = Math.max(1, qty ?? product.minQty ?? 1);

  const onQuoteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const lines = [{ product, qty: addQty }];
    const next = "/cuenta/panel/cotizaciones";
    if (!user) {
      if (!stagePendingPurchaseOrder(lines)) return;
      const params = new URLSearchParams({ next, from: "quote" });
      router.push(`/cuenta/registro?${params.toString()}`);
      return;
    }
    if (!saveUserPurchaseOrder(user.id, lines)) return;
    router.push(`${next}?guide=1`);
  };

  const primaryAdd = hideQuote || preferQuote;
  const addBtnClass = primaryAdd
    ? `inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent font-bold text-void shadow-accent-glow transition hover:bg-accent-glow ${
        compact ? "px-3 py-2.5 text-sm" : "px-5 py-3.5 text-sm"
      } ${inList ? "border border-accent/40 bg-accent/15 text-accent-glow shadow-none" : ""}`
    : `inline-flex items-center justify-center gap-2 rounded-full font-bold transition ${
        compact ? "px-4 py-2.5 text-sm" : "px-6 py-3.5 text-sm"
      } ${
        inList
          ? "border border-accent/40 bg-accent/15 text-accent-glow"
          : "bg-accent text-void shadow-accent-glow hover:bg-accent-glow"
      }`;

  const quoteBtnClass = preferQuote
    ? `inline-flex items-center justify-center gap-1.5 rounded-xl bg-accent font-bold text-void shadow-accent-glow transition hover:bg-accent-glow ${
        compact ? "px-3 py-2.5 text-sm" : "px-5 py-3.5 text-sm"
      }`
    : `inline-flex items-center justify-center gap-1.5 rounded-full border border-onSurface/14 bg-onSurface/4 font-bold text-frost transition hover:border-accent/35 hover:bg-onSurface/8 hover:text-accent-glow ${
        compact ? "px-3 py-2.5 text-sm" : "px-5 py-3.5 text-sm"
      }`;

  const addText = inList
    ? compact
      ? ecShopCopy.added[L]
      : `${ecShopCopy.added[L]} (${getQty(product.id)} ${product.unit[L]})`
    : (addLabel ?? ecShopCopy.add[L]);
  const quoteText = quoteLabel ?? ecShopCopy.quoteItem[L];

  const addButton = (
    <button
      type="button"
      onClick={() => {
        addLine(product.id, addQty);
        pushToast({
          kind: "cart",
          productName: product.name[L],
          imageSrc: product.imageSrc,
          qty: addQty,
          unit: product.unit[L],
        });
      }}
      className={addBtnClass}
    >
      <ListPlus className="h-4 w-4 shrink-0" aria-hidden />
      {addText}
    </button>
  );

  const quoteButton = (
    <button type="button" onClick={onQuoteClick} className={quoteBtnClass}>
      <Mail className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} aria-hidden />
      {quoteText}
    </button>
  );

  return (
    <>
      <div
        className={`${
          hideQuote
            ? "flex flex-col"
            : preferQuote
              ? "flex flex-col gap-2"
              : "grid grid-cols-2 gap-2"
        } ${className}`}
      >
        {hideQuote ? (
          addButton
        ) : preferQuote ? (
          <>
            {quoteButton}
            {addButton}
          </>
        ) : (
          <>
            {addButton}
            {quoteButton}
          </>
        )}
      </div>
    </>
  );
}
