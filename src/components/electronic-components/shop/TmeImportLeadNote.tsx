"use client";

import { Truck } from "lucide-react";

import { useLanguage } from "@/contexts/language-context";
import type { Locale } from "@/data/navigation";
import { tmeShopCopy } from "@/data/tme-shop-content";

type Props = {
  className?: string;
  /** Unidades en almacén TME. Cero cambia el plazo por una cotización. */
  stockQuantity?: number | null;
  /**
   * Tarjeta de listado: el ancho es el de la columna, no el de la pantalla.
   * El texto queda en dos líneas bajo el icono para no partirse a media frase.
   */
  compact?: boolean;
};

/** Plazo de importación en fichas y tarjetas TME. */
export function TmeImportLeadNote({
  className = "",
  stockQuantity = null,
  compact = false,
}: Props) {
  const { locale } = useLanguage();
  const L: Locale = locale === "es" ? "es" : "en";
  const inStock = (stockQuantity ?? 0) > 0;
  const title = inStock
    ? tmeShopCopy.importedLeadTitle[L]
    : tmeShopCopy.importedLeadQuoteTitle[L];
  const detail = inStock
    ? tmeShopCopy.importedLeadDetail[L]
    : tmeShopCopy.importedLeadQuoteDetail[L];
  const full = inStock
    ? tmeShopCopy.importedLeadTime[L]
    : tmeShopCopy.importedLeadTimeQuote[L];

  return (
    <p
      className={
        compact
          ? `flex min-h-[8.25rem] w-full flex-col items-center justify-center gap-1.5 rounded-xl border border-onSurface/12 bg-graphite px-3 py-3 text-center shadow-[0_8px_24px_rgba(15,21,32,0.05)] ${className}`
          : `flex w-full items-center gap-3 rounded-xl border border-onSurface/12 bg-graphite px-3 py-3 shadow-[0_8px_24px_rgba(15,21,32,0.05)] sm:px-3.5 sm:py-3.5 ${className}`
      }
      role="note"
    >
      <span className="sr-only">{full}</span>
      <span
        className={
          compact
            ? "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent text-void"
            : "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-void"
        }
        aria-hidden
      >
        <Truck className={compact ? "h-4 w-4" : "h-5 w-5"} />
      </span>
      <span
        className={compact ? "min-w-0" : "min-w-0 flex-1 text-left"}
        aria-hidden
      >
        <span className="block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-accent-glow">
          {title}
        </span>
        <span className="mt-0.5 block text-pretty text-sm font-semibold leading-snug text-heading">
          {detail}
        </span>
      </span>
    </p>
  );
}
