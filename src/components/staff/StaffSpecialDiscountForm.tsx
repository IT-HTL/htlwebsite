/**
 * Crear / editar descuento especial + notificar/email al crear o activar.
 */

"use client";

import { ArrowLeft, Loader2, Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import {
  accountBtnGhostClass,
  accountBtnPrimaryClass,
  accountInputClass,
  accountLabelClass,
  cx,
} from "@/components/account/account-styles";
import { PanelSoftBlock } from "@/components/account/PanelUI";
import { useLanguage } from "@/contexts/language-context";
import { useAuth } from "@/contexts/auth-context";
import { useStaffNotify } from "@/contexts/staff-toast-context";
import { reportStaffActivity } from "@/lib/report-staff-activity";
import { canDeactivatePromotions } from "@/lib/staff-permissions";
import { listStaffCustomers } from "@/lib/staff-customers";
import {
  createStaffSpecialDiscount,
  getStaffSpecialDiscount,
  setStaffSpecialActive,
  updateStaffSpecialDiscount,
} from "@/lib/staff-special-discounts";
import { createClient } from "@/lib/supabase/client";
import { displayName, type Profile } from "@/types/user-management";

function toDatetimeLocal(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function fromDatetimeLocal(value: string): string | null {
  if (!value.trim()) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString();
}

async function notifySpecial(
  id: string,
  locale: string,
): Promise<{
  ok: boolean;
  notified?: boolean;
  emailed?: boolean;
  emailReason?: string | null;
  error?: string;
}> {
  const res = await fetch("/api/staff/special-discount-notify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, locale }),
  });
  const data = (await res.json().catch(() => ({}))) as {
    ok?: boolean;
    notified?: boolean;
    emailed?: boolean;
    emailReason?: string | null;
    error?: string;
  };
  if (!res.ok) {
    return { ok: false, error: data.error ?? `http_${res.status}` };
  }
  return {
    ok: true,
    notified: data.notified,
    emailed: data.emailed,
    emailReason: data.emailReason ?? null,
  };
}

function notifySummary(
  result: Awaited<ReturnType<typeof notifySpecial>>,
  L: "es" | "en",
): { okMsg?: string; warnMsg?: string } {
  if (!result.ok) {
    return {
      warnMsg:
        L === "es"
          ? `Guardado, pero falló el aviso: ${result.error ?? "error"}`
          : `Saved, but notify failed: ${result.error ?? "error"}`,
    };
  }
  if (result.emailed) {
    return {
      okMsg:
        L === "es"
          ? "Listo: notificación in-app y correo enviados."
          : "Done: in-app notification and email sent.",
    };
  }
  const reason = result.emailReason ?? "unknown";
  const map: Record<string, { es: string; en: string }> = {
    missing_resend_key: {
      es: "Falta RESEND_API_KEY en el servidor (.env.local / Vercel).",
      en: "RESEND_API_KEY is missing on the server (.env.local / Vercel).",
    },
    no_recipient_email: {
      es: "El perfil del cliente no tiene email.",
      en: "Customer profile has no email.",
    },
  };
  const friendly = map[reason]?.[L] ?? reason;
  return {
    warnMsg:
      L === "es"
        ? `Notificación in-app: ${result.notified ? "sí" : "no"}. Correo NO enviado: ${friendly}`
        : `In-app notification: ${result.notified ? "yes" : "no"}. Email NOT sent: ${friendly}`,
  };
}

export function StaffSpecialDiscountForm({ specialId }: { specialId?: string }) {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const router = useRouter();
  const notify = useStaffNotify();
  const { user } = useAuth();
  const mayDeactivate = canDeactivatePromotions(user);
  const isEdit = Boolean(specialId);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [percent, setPercent] = useState("10");
  const [expiresAt, setExpiresAt] = useState("");
  const [active, setActive] = useState(true);
  const [wasActive, setWasActive] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [customer, setCustomer] = useState<Profile | null>(null);
  const [customerQ, setCustomerQ] = useState("");
  const [hits, setHits] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(isEdit);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!specialId) return;
    let cancelled = false;
    void (async () => {
      const supabase = createClient();
      if (!supabase) return;
      try {
        const row = await getStaffSpecialDiscount(supabase, specialId);
        if (cancelled || !row) {
          if (!cancelled) notify.error(L === "es" ? "No encontrado." : "Not found.");
          return;
        }
        setTitle(row.title);
        setDescription(row.description ?? "");
        setPercent(String(row.discount_percent));
        setExpiresAt(toDatetimeLocal(row.expires_at));
        setActive(row.active);
        setWasActive(row.active);
        setUserId(row.user_id);
        const { data } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", row.user_id)
          .maybeSingle();
        if (!cancelled && data) setCustomer(data as Profile);
        try {
          const raw = sessionStorage.getItem(`htl-special-notify-${specialId}`);
          if (raw) {
            sessionStorage.removeItem(`htl-special-notify-${specialId}`);
            const s = JSON.parse(raw) as { okMsg?: string; warnMsg?: string };
            if (s.okMsg) notify.success(s.okMsg);
            if (s.warnMsg) notify.warning(s.warnMsg);
          }
        } catch {
          /* ignore */
        }
      } catch (e) {
        if (!cancelled) notify.error(e instanceof Error ? e.message : "Error");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [specialId, L]);

  useEffect(() => {
    const q = customerQ.trim();
    if (q.length < 2) {
      setHits([]);
      return;
    }
    let cancelled = false;
    const t = window.setTimeout(() => {
      void (async () => {
        const supabase = createClient();
        if (!supabase) return;
        try {
          const result = await listStaffCustomers(supabase, { q, page: 0 });
          if (!cancelled) setHits(result.rows);
        } catch {
          if (!cancelled) setHits([]);
        }
      })();
    }, 280);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
    };
  }, [customerQ]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!userId) {
      notify.error(L === "es" ? "Selecciona un cliente." : "Select a customer.");
      return;
    }
    setBusy(true);
    const supabase = createClient();
    if (!supabase) {
      setBusy(false);
      return;
    }
    const input = {
      user_id: userId,
      title,
      description: description || null,
      discount_percent: Number(percent),
      expires_at: fromDatetimeLocal(expiresAt),
      active,
    };
    try {
      if (isEdit && specialId) {
        await updateStaffSpecialDiscount(supabase, specialId, input);
        reportStaffActivity({
          actionType: "special_discount_updated",
          entityType: "special_discount",
          entityId: specialId,
          summary: title.trim(),
        });
        if (active && !wasActive) {
          const n = await notifySpecial(specialId, L);
          const s = notifySummary(n, L);
          if (s.okMsg) notify.success(s.okMsg);
          if (s.warnMsg) notify.warning(s.warnMsg);
        } else {
          notify.success(L === "es" ? "Actualizado." : "Updated.");
        }
        setWasActive(active);
      } else {
        const created = await createStaffSpecialDiscount(supabase, input);
        reportStaffActivity({
          actionType: "special_discount_created",
          entityType: "special_discount",
          entityId: created.id,
          summary: title.trim(),
        });
        if (active) {
          const n = await notifySpecial(created.id, L);
          const s = notifySummary(n, L);
          if (typeof sessionStorage !== "undefined") {
            sessionStorage.setItem(
              `htl-special-notify-${created.id}`,
              JSON.stringify(s),
            );
          }
        }
        router.push(`/admin/htl/especiales/${created.id}`);
        return;
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Error";
      if (msg === "promotions_deactivate_forbidden") {
        notify.error(
          L === "es"
            ? "Solo un administrador puede ocultar descuentos especiales."
            : "Only an administrator can hide special discounts.",
        );
      } else {
        notify.error(msg);
      }
    } finally {
      setBusy(false);
    }
  }

  async function toggleActive() {
    if (!specialId) return;
    setBusy(true);
    const supabase = createClient();
    if (!supabase) {
      setBusy(false);
      return;
    }
    try {
      const next = !active;
      await setStaffSpecialActive(supabase, specialId, next);
      setActive(next);
      if (next) {
        const n = await notifySpecial(specialId, L);
        const s = notifySummary(n, L);
        if (s.okMsg) notify.success(s.okMsg);
        if (s.warnMsg) notify.warning(s.warnMsg);
      } else {
        notify.success(
          L === "es" ? "Oculto al cliente." : "Hidden from customer.",
        );
        reportStaffActivity({
          actionType: "special_discount_deactivated",
          entityType: "special_discount",
          entityId: specialId,
          summary: title.trim(),
        });
      }
      setWasActive(next);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Error";
      if (msg === "promotions_deactivate_forbidden") {
        notify.error(
          L === "es"
            ? "Solo un administrador puede ocultar descuentos especiales."
            : "Only an administrator can hide special discounts.",
        );
      } else {
        notify.error(msg);
      }
    } finally {
      setBusy(false);
    }
  }

  async function resendEmail() {
    if (!specialId) return;
    setBusy(true);
    try {
      const n = await notifySpecial(specialId, L);
      const s = notifySummary(n, L);
      if (s.okMsg) notify.success(s.okMsg);
      if (s.warnMsg) notify.warning(s.warnMsg);
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-7 w-7 animate-spin text-accent" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <Link
        href="/admin/htl/especiales"
        className={cx(accountBtnGhostClass, "min-h-9 px-3 text-xs")}
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {L === "es" ? "Volver" : "Back"}
      </Link>

      <h1 className="font-display text-2xl font-semibold text-heading sm:text-3xl">
        {isEdit
          ? L === "es"
            ? "Editar especial"
            : "Edit special"
          : L === "es"
            ? "Nuevo descuento especial"
            : "New special discount"}
      </h1>

      <form onSubmit={(e) => void onSubmit(e)} className="space-y-4">
        <PanelSoftBlock>
          <div className="space-y-3">
            <div className="space-y-2">
              <label className={accountLabelClass}>
                {L === "es" ? "Cliente" : "Customer"}
              </label>
              {customer ? (
                <div className="flex items-center justify-between gap-2 rounded-xl border border-accent/25 bg-accent/[0.07] px-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm text-frost">
                      {displayName(customer)}
                    </p>
                    <p className="truncate text-xs text-steel">{customer.email}</p>
                  </div>
                  <button
                    type="button"
                    className={cx(accountBtnGhostClass, "min-h-9 px-3 text-xs")}
                    onClick={() => {
                      setCustomer(null);
                      setUserId(null);
                    }}
                  >
                    {L === "es" ? "Cambiar" : "Change"}
                  </button>
                </div>
              ) : (
                <>
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-steel" />
                    <input
                      className={cx(accountInputClass, "pl-9")}
                      value={customerQ}
                      onChange={(e) => setCustomerQ(e.target.value)}
                      placeholder={
                        L === "es" ? "Buscar cliente…" : "Search customer…"
                      }
                    />
                  </div>
                  {hits.length > 0 ? (
                    <ul className="max-h-48 overflow-y-auto rounded-xl border border-onSurface/10 divide-y divide-onSurface/10">
                      {hits.map((p) => (
                        <li key={p.id}>
                          <button
                            type="button"
                            className="w-full px-3 py-2.5 text-left hover:bg-onSurface/[0.04]"
                            onClick={() => {
                              setCustomer(p);
                              setUserId(p.id);
                              setCustomerQ("");
                              setHits([]);
                            }}
                          >
                            <p className="text-sm text-frost">{displayName(p)}</p>
                            <p className="text-xs text-steel">{p.email}</p>
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </>
              )}
            </div>

            <div>
              <label className={accountLabelClass}>{L === "es" ? "Título" : "Title"}</label>
              <input
                className={accountInputClass}
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div>
              <label className={accountLabelClass}>
                {L === "es" ? "Descripción" : "Description"}
              </label>
              <textarea
                className={cx(accountInputClass, "min-h-20 resize-y")}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className={accountLabelClass}>%</label>
                <input
                  className={accountInputClass}
                  type="number"
                  min={0.01}
                  max={100}
                  step="0.01"
                  required
                  value={percent}
                  onChange={(e) => setPercent(e.target.value)}
                />
              </div>
              <div>
                <label className={accountLabelClass}>
                  {L === "es" ? "Vence" : "Expires"}
                </label>
                <input
                  type="datetime-local"
                  className={accountInputClass}
                  value={expiresAt}
                  onChange={(e) => setExpiresAt(e.target.value)}
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm text-frost">
              <input
                type="checkbox"
                checked={active}
                disabled={isEdit && wasActive && active && !mayDeactivate}
                onChange={(e) => {
                  if (
                    isEdit &&
                    wasActive &&
                    active &&
                    !mayDeactivate &&
                    !e.target.checked
                  ) {
                    return;
                  }
                  setActive(e.target.checked);
                }}
              />
              {L === "es" ? "Visible para el cliente" : "Visible to customer"}
            </label>
            {isEdit && wasActive && !mayDeactivate ? (
              <p className="text-xs text-steel">
                {L === "es"
                  ? "Solo un administrador puede ocultar este especial."
                  : "Only an administrator can hide this special."}
              </p>
            ) : null}
          </div>
        </PanelSoftBlock>

        <div className="flex flex-wrap gap-2">
          <button type="submit" className={accountBtnPrimaryClass} disabled={busy}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {isEdit
              ? L === "es"
                ? "Guardar"
                : "Save"
              : L === "es"
                ? "Crear y notificar"
                : "Create & notify"}
          </button>
          {isEdit ? (
            <button
              type="button"
              className={accountBtnGhostClass}
              disabled={busy || (active && !mayDeactivate)}
              onClick={() => void toggleActive()}
            >
              {active
                ? L === "es"
                  ? "Ocultar"
                  : "Hide"
                : L === "es"
                  ? "Mostrar y notificar"
                  : "Show & notify"}
            </button>
          ) : null}
          {isEdit && active ? (
            <button
              type="button"
              className={accountBtnGhostClass}
              disabled={busy}
              onClick={() => void resendEmail()}
            >
              {L === "es" ? "Reenviar correo" : "Resend email"}
            </button>
          ) : null}
        </div>
      </form>
    </div>
  );
}
