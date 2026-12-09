/**
 * Modal: activar pendientes y/o elegir descuentos para el mailto de cotización.
 */

"use client";

import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

import {
  accountBtnGhostClass,
  accountBtnPrimaryClass,
  cx,
} from "@/components/account/account-styles";
import { useLanguage } from "@/contexts/language-context";
import { useUserDiscounts } from "@/contexts/user-discounts-context";
import { formatExpiryDateTime } from "@/lib/format-expiry";
import type { QuoteDiscount } from "@/lib/staff-special-discounts";

type Props = {
  open: boolean;
  onClose: () => void;
  onConfirm: (selected: QuoteDiscount[]) => void;
};

export function QuoteDiscountPickerModal({ open, onClose, onConfirm }: Props) {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const { ready, pending, activate, refresh } = useUserDiscounts();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    void refresh();
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps -- refresh on open

  useEffect(() => {
    if (!open) return;
    // Incluye nuevos descuentos recién activados en la selección
    setSelected((prev) => {
      const next = new Set(prev);
      for (const d of ready) next.add(d.key);
      if (next.size === 0 && ready.length > 0) {
        return new Set(ready.map((d) => d.key));
      }
      return next;
    });
  }, [ready, open]);

  if (!open) return null;

  function toggle(key: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  async function onActivate(id: string) {
    setBusyId(id);
    await activate(id);
    setBusyId(null);
  }

  const chosen = ready.filter((d) => selected.has(d.key));

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-void/70 p-3 backdrop-blur-sm sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quote-discount-title"
    >
      <div className="max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-onSurface/12 bg-graphite p-4 shadow-glass sm:p-5">
        <h2
          id="quote-discount-title"
          className="font-display text-lg font-semibold text-heading"
        >
          {L === "es" ? "Descuentos en esta cotización" : "Discounts for this quote"}
        </h2>
        <p className="mt-1 text-sm text-steel">
          {L === "es"
            ? "Elige cuáles incluir en el correo. Si no seleccionas ninguno, no se mencionará ningún descuento."
            : "Choose which to include in the email. If none are selected, no discount mention is added."}
        </p>

        {pending.length > 0 ? (
          <div className="mt-4 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-steel">
              {L === "es" ? "Disponibles por activar" : "Available to activate"}
            </p>
            {pending.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-accent/25 bg-accent/[0.06] px-3 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm text-frost">{p.title}</p>
                  <p className="font-mono text-xs text-accent-glow">
                    {p.discount_percent}%
                  </p>
                  <p className="mt-0.5 text-[11px] text-steel">
                    {formatExpiryDateTime(p.expires_at, L)}
                  </p>
                </div>
                <button
                  type="button"
                  className={cx(accountBtnGhostClass, "min-h-9 shrink-0 px-3 text-xs")}
                  disabled={busyId === p.id}
                  onClick={() => void onActivate(p.id)}
                >
                  {busyId === p.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : null}
                  {L === "es" ? "Activar" : "Activate"}
                </button>
              </div>
            ))}
          </div>
        ) : null}

        {ready.length > 0 ? (
          <div className="mt-4 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-steel">
              {L === "es" ? "Activos" : "Active"}
            </p>
            {ready.map((d) => {
              const checked = selected.has(d.key);
              return (
                <label
                  key={d.key}
                  className={cx(
                    "flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 transition",
                    checked
                      ? "border-success/35 bg-success/10"
                      : "border-onSurface/12 bg-onSurface/[0.02]",
                  )}
                >
                  <input
                    type="checkbox"
                    className="h-4 w-4"
                    checked={checked}
                    onChange={() => toggle(d.key)}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm text-frost">
                      {d.label}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-steel">
                      {formatExpiryDateTime(d.expires_at, L)}
                    </span>
                  </span>
                  <span className="font-mono text-sm font-semibold text-accent-glow">
                    {d.percent}%
                  </span>
                </label>
              );
            })}
          </div>
        ) : (
          <p className="mt-4 text-sm text-steel">
            {L === "es"
              ? "No tienes descuentos activados. Puedes cotizar sin mención de descuento."
              : "You have no activated discounts. You can quote with no discount mention."}
          </p>
        )}

        <div className="mt-5 flex flex-col gap-2 sm:flex-row-reverse">
          <button
            type="button"
            className={accountBtnPrimaryClass}
            onClick={() => onConfirm(chosen)}
          >
            {L === "es" ? "Continuar a cotizar" : "Continue to quote"}
          </button>
          <button type="button" className={accountBtnGhostClass} onClick={onClose}>
            {L === "es" ? "Cancelar" : "Cancel"}
          </button>
        </div>
      </div>
    </div>
  );
}
