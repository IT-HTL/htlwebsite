/**
 * Flotante tipo semáforo: % de descuentos listos para cotizar.
 * Abajo-izquierda para no chocar con WhatsApp (abajo-derecha).
 */

"use client";

import Link from "next/link";
import { useState } from "react";

import { useLanguage } from "@/contexts/language-context";
import { useUserDiscounts } from "@/contexts/user-discounts-context";
import { cx } from "@/components/account/account-styles";
import { formatExpiryDateTime } from "@/lib/format-expiry";

export function ActiveDiscountFloat() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const { ready } = useUserDiscounts();
  const [open, setOpen] = useState(false);

  if (ready.length === 0) return null;

  const labels = ready.map((d) => `${d.percent}%`).join(" · ");
  const max = Math.max(...ready.map((d) => d.percent));

  return (
    <div
      className={cx(
        "pointer-events-none fixed z-[60]",
        // Móvil: sube un poco por barra/cart; desktop alineado al borde
        "bottom-[calc(5.25rem+env(safe-area-inset-bottom,0px))] left-[max(0.75rem,env(safe-area-inset-left,0px))]",
        "sm:bottom-6 sm:left-6",
      )}
    >
      <div className="pointer-events-auto relative">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className={cx(
            "inline-flex items-center gap-2 rounded-full border px-3.5 py-2.5 shadow-glass backdrop-blur-xl transition",
            "border-success/40 bg-success/15 text-success hover:bg-success/25",
          )}
          aria-expanded={open}
          aria-label={
            L === "es"
              ? "Descuentos activos para cotizar"
              : "Active quote discounts"
          }
        >
          <span className="relative flex h-2.5 w-2.5" aria-hidden>
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-success" />
          </span>
          <span className="font-mono text-xs font-bold sm:text-sm">
            {ready.length === 1 ? `${max}%` : labels}
          </span>
        </button>

        {open ? (
          <div className="absolute bottom-full left-0 mb-2 w-64 rounded-2xl border border-onSurface/12 bg-graphite/95 p-3 shadow-glass backdrop-blur-xl">
            <p className="text-xs font-semibold text-heading">
              {L === "es"
                ? "Descuentos listos para cotizar"
                : "Discounts ready for quote"}
            </p>
            <ul className="mt-2 space-y-1.5">
              {ready.map((d) => (
                <li
                  key={d.key}
                  className="flex items-start justify-between gap-2 text-xs"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-steel">{d.label}</span>
                    <span className="mt-0.5 block text-[10px] text-steel/80">
                      {formatExpiryDateTime(d.expires_at, L)}
                    </span>
                  </span>
                  <span className="shrink-0 font-mono font-semibold text-accent-glow">
                    {d.percent}%
                  </span>
                </li>
              ))}
            </ul>
            <Link
              href="/cuenta/panel/descuentos"
              className="mt-3 block text-center text-[11px] font-semibold text-accent-glow hover:text-accent"
              onClick={() => setOpen(false)}
            >
              {L === "es" ? "Administrar" : "Manage"}
            </Link>
          </div>
        ) : null}
      </div>
    </div>
  );
}
