/**
 * Acceso 4 — Descuentos: especiales (activar), códigos canjeados, canjear código.
 * Caducados visibles sin opción de activar.
 */

"use client";

import { Loader2 } from "lucide-react";
import { useState } from "react";

import {
  accountBadgeClass,
  accountBtnGhostClass,
  accountBtnPrimaryClass,
  accountInputClass,
  accountLabelClass,
  cx,
} from "@/components/account/account-styles";
import {
  PanelBanner,
  PanelEmpty,
  PanelList,
  PanelListRow,
  PanelSegment,
  PanelSoftBlock,
} from "@/components/account/PanelUI";
import { useAuth } from "@/contexts/auth-context";
import { useLanguage } from "@/contexts/language-context";
import { useUserDiscounts } from "@/contexts/user-discounts-context";
import { formatExpiryDateTime } from "@/lib/format-expiry";
import { createClient } from "@/lib/supabase/client";

type Tab = "mine" | "codes";

export function DiscountsSection() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const { user } = useAuth();
  const { ready, pending, expired, activate, refresh, loading: discLoading } =
    useUserDiscounts();
  const [tab, setTab] = useState<Tab>("mine");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [activatingId, setActivatingId] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function redeem(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setErr(null);
    const cleaned = code.trim().toUpperCase();
    if (
      cleaned.length < 3 ||
      cleaned.length > 40 ||
      !/^[A-Z0-9_-]+$/.test(cleaned)
    ) {
      setErr(
        L === "es"
          ? "Código inválido (3–40 caracteres: letras, números, _ o -)."
          : "Invalid code (3–40 chars: letters, numbers, _ or -).",
      );
      return;
    }
    const supabase = createClient();
    if (!supabase) return;
    setBusy(true);
    try {
      const { data, error } = await supabase.rpc("redeem_discount_code", {
        p_code: cleaned,
      });
      if (error) throw error;
      const result = data as {
        ok: boolean;
        error?: string;
        discount_percent?: number;
      };
      if (!result?.ok) {
        const map: Record<string, string> = {
          invalid_code: L === "es" ? "Código inválido." : "Invalid code.",
          expired: L === "es" ? "Código expirado." : "Code expired.",
          already_redeemed:
            L === "es" ? "Ya canjeaste este código." : "Already redeemed.",
          max_redemptions:
            L === "es"
              ? "Este código alcanzó el límite de usos."
              : "This code reached its redemption limit.",
        };
        setErr(map[result?.error ?? ""] ?? (result?.error || "Error"));
      } else {
        setMsg(
          L === "es"
            ? `Código canjeado: ${result.discount_percent}% listo para cotizar.`
            : `Code redeemed: ${result.discount_percent}% ready for quotes.`,
        );
        setCode("");
        await refresh();
      }
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Error");
    } finally {
      setBusy(false);
    }
  }

  async function onActivate(id: string) {
    setActivatingId(id);
    setErr(null);
    const result = await activate(id);
    setActivatingId(null);
    if (!result.ok) {
      const map: Record<string, string> = {
        expired:
          L === "es"
            ? "Este descuento ya caducó y no se puede activar."
            : "This discount has expired and cannot be activated.",
        inactive:
          L === "es" ? "Descuento no disponible." : "Discount unavailable.",
        not_found: L === "es" ? "No encontrado." : "Not found.",
      };
      setErr(map[result.error ?? ""] ?? (L === "es" ? "No se pudo activar." : "Could not activate."));
      return;
    }
    setMsg(
      L === "es"
        ? "Descuento activado. Aparecerá en el flotante y al cotizar."
        : "Discount activated. It will show in the float and when quoting.",
    );
  }

  const empty =
    pending.length === 0 && ready.length === 0 && expired.length === 0;

  return (
    <div className="space-y-4">
      <PanelSegment
        ariaLabel={L === "es" ? "Secciones de descuento" : "Discount sections"}
        value={tab}
        onChange={(id) => setTab(id as Tab)}
        options={[
          {
            id: "mine",
            label: L === "es" ? "Mis descuentos" : "My discounts",
          },
          {
            id: "codes",
            label: L === "es" ? "Canjear código" : "Redeem code",
          },
        ]}
      />

      {tab === "mine" &&
        (discLoading && empty && !user ? (
          <div className="flex justify-center py-10 text-steel">
            <Loader2 className="h-5 w-5 animate-spin" />
          </div>
        ) : discLoading && empty ? (
          <div className="flex justify-center py-10 text-steel">
            <Loader2 className="h-5 w-5 animate-spin" />
          </div>
        ) : empty ? (
          <PanelEmpty>
            {L === "es"
              ? "No tienes descuentos. Revisa notificaciones o canjea un código."
              : "You have no discounts. Check notifications or redeem a code."}
          </PanelEmpty>
        ) : (
          <div className="space-y-4">
            {msg ? <PanelBanner tone="ok">{msg}</PanelBanner> : null}
            {err ? <PanelBanner tone="error">{err}</PanelBanner> : null}

            {pending.length > 0 ? (
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-steel">
                  {L === "es" ? "Por activar" : "To activate"}
                </p>
                <PanelList>
                  {pending.map((s) => (
                    <PanelListRow key={s.id}>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-frost">
                          {s.title}
                        </p>
                        {s.description ? (
                          <p className="mt-0.5 text-xs text-steel">
                            {s.description}
                          </p>
                        ) : null}
                        <p className="mt-1 text-[11px] text-steel">
                          {formatExpiryDateTime(s.expires_at, L)}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-2">
                        <span className="font-mono text-sm font-semibold text-accent-glow">
                          {s.discount_percent}%
                        </span>
                        <button
                          type="button"
                          className={cx(
                            accountBtnGhostClass,
                            "min-h-8 px-3 text-xs",
                          )}
                          disabled={activatingId === s.id}
                          onClick={() => void onActivate(s.id)}
                        >
                          {activatingId === s.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : null}
                          {L === "es" ? "Activar" : "Activate"}
                        </button>
                      </div>
                    </PanelListRow>
                  ))}
                </PanelList>
              </div>
            ) : null}

            {ready.length > 0 ? (
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-steel">
                  {L === "es" ? "Activos para cotizar" : "Active for quotes"}
                </p>
                <PanelList>
                  {ready.map((d) => (
                    <PanelListRow key={d.key}>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-frost">
                          {d.label}
                        </p>
                        <p className="mt-0.5 text-[11px] text-success">
                          {L === "es" ? "Listo" : "Ready"}
                        </p>
                        <p className="mt-0.5 text-[11px] text-steel">
                          {formatExpiryDateTime(d.expires_at, L)}
                        </p>
                      </div>
                      <span className="shrink-0 font-mono text-sm font-semibold text-accent-glow">
                        {d.percent}%
                      </span>
                    </PanelListRow>
                  ))}
                </PanelList>
              </div>
            ) : null}

            {expired.length > 0 ? (
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-steel">
                  {L === "es" ? "Caducados" : "Expired"}
                </p>
                <PanelList>
                  {expired.map((d) => (
                    <PanelListRow
                      key={d.key}
                      className="opacity-70"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-frost">
                          {d.label}
                        </p>
                        <p className="mt-1 text-[11px] text-ember">
                          {formatExpiryDateTime(d.expires_at, L)}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1.5">
                        <span className="font-mono text-sm font-semibold text-steel">
                          {d.percent}%
                        </span>
                        <span
                          className={cx(
                            accountBadgeClass,
                            "border-ember/30 text-ember",
                          )}
                        >
                          {L === "es" ? "Caducado" : "Expired"}
                        </span>
                      </div>
                    </PanelListRow>
                  ))}
                </PanelList>
              </div>
            ) : null}
          </div>
        ))}

      {tab === "codes" && (
        <PanelSoftBlock>
          <p className="text-xs leading-relaxed text-steel sm:text-[13px]">
            {L === "es"
              ? "Ingresa un código promocional. Tras canjearlo queda activo para cotizar (si no está vencido)."
              : "Enter a promo code. After redeeming it is active for quoting (if not expired)."}
          </p>
          <form onSubmit={(e) => void redeem(e)} className="space-y-3">
            <div>
              <label className={accountLabelClass} htmlFor="discount-code">
                {L === "es" ? "Código" : "Code"}
              </label>
              <input
                id="discount-code"
                className={accountInputClass}
                required
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="HTL-PROMO-2026"
                autoComplete="off"
              />
            </div>
            <button
              type="submit"
              className={`${accountBtnPrimaryClass} w-full`}
              disabled={busy}
            >
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              {L === "es" ? "Validar e ingresar" : "Validate & redeem"}
            </button>
            {msg && tab === "codes" ? (
              <PanelBanner tone="ok">{msg}</PanelBanner>
            ) : null}
            {err && tab === "codes" ? (
              <PanelBanner tone="error">{err}</PanelBanner>
            ) : null}
          </form>
        </PanelSoftBlock>
      )}
    </div>
  );
}
