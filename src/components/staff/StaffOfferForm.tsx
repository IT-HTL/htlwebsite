/**
 * Formulario crear / editar oferta (staff). Soft-deactivate con active.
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
  createStaffOffer,
  getStaffOffer,
  setStaffOfferActive,
  updateStaffOffer,
  type OfferWriteInput,
} from "@/lib/staff-offers";
import { notifyOfferCreatedOrActivated } from "@/lib/staff-offer-notify";
import { createClient } from "@/lib/supabase/client";
import {
  displayName,
  type Offer,
  type OfferScope,
  type Profile,
} from "@/types/user-management";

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

function errorMessage(code: string, L: "es" | "en"): string {
  const map: Record<string, { es: string; en: string }> = {
    title_required: {
      es: "El título es obligatorio.",
      en: "Title is required.",
    },
    title_too_long: {
      es: "El título es demasiado largo.",
      en: "Title is too long.",
    },
    discount_invalid: {
      es: "El descuento debe ser mayor que 0 y como máximo 100.",
      en: "Discount must be greater than 0 and at most 100.",
    },
    global_no_user: {
      es: "Una oferta global no puede tener cliente asignado.",
      en: "A global offer cannot have an assigned customer.",
    },
    personal_needs_user: {
      es: "Una oferta personal requiere un cliente.",
      en: "A personal offer requires a customer.",
    },
    promotions_deactivate_forbidden: {
      es: "Solo un administrador puede desactivar ofertas.",
      en: "Only an administrator can deactivate offers.",
    },
  };
  return map[code]?.[L] ?? code;
}

type FormState = {
  title: string;
  description: string;
  discount_percent: string;
  scope: OfferScope;
  user_id: string | null;
  product_ref: string;
  expires_at: string;
  active: boolean;
};

const emptyForm: FormState = {
  title: "",
  description: "",
  discount_percent: "10",
  scope: "global",
  user_id: null,
  product_ref: "",
  expires_at: "",
  active: true,
};

function offerToForm(o: Offer): FormState {
  return {
    title: o.title,
    description: o.description ?? "",
    discount_percent: String(o.discount_percent),
    scope: o.scope,
    user_id: o.user_id,
    product_ref: o.product_ref ?? "",
    expires_at: toDatetimeLocal(o.expires_at),
    active: o.active,
  };
}

export function StaffOfferForm({ offerId }: { offerId?: string }) {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const router = useRouter();
  const notify = useStaffNotify();
  const { user } = useAuth();
  const mayDeactivate = canDeactivatePromotions(user);
  const isEdit = Boolean(offerId);

  const [form, setForm] = useState<FormState>(emptyForm);
  const [wasActive, setWasActive] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Profile | null>(
    null,
  );
  const [customerQ, setCustomerQ] = useState("");
  const [customerHits, setCustomerHits] = useState<Profile[]>([]);
  const [customerSearching, setCustomerSearching] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!offerId) return;
    let cancelled = false;
    void (async () => {
      setLoading(true);
      const supabase = createClient();
      if (!supabase) {
        if (!cancelled) {
          notify.error(
            L === "es"
              ? "Supabase no configurado."
              : "Supabase is not configured.",
          );
          setLoading(false);
        }
        return;
      }
      try {
        const offer = await getStaffOffer(supabase, offerId);
        if (cancelled) return;
        if (!offer) {
          notify.error(L === "es" ? "Oferta no encontrada." : "Offer not found.");
          return;
        }
        setForm(offerToForm(offer));
        setWasActive(offer.active);
        if (offer.user_id) {
          const { data } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", offer.user_id)
            .maybeSingle();
          if (!cancelled && data) {
            setSelectedCustomer(data as Profile);
          }
        }
      } catch (e) {
        if (!cancelled) {
          notify.error(
            e instanceof Error
              ? e.message
              : L === "es"
                ? "No se pudo cargar la oferta."
                : "Could not load the offer.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [offerId, L]);

  useEffect(() => {
    if (form.scope !== "personal") return;
    const q = customerQ.trim();
    if (q.length < 2) {
      setCustomerHits([]);
      return;
    }
    let cancelled = false;
    const t = window.setTimeout(() => {
      void (async () => {
        setCustomerSearching(true);
        const supabase = createClient();
        if (!supabase) return;
        try {
          const result = await listStaffCustomers(supabase, {
            q,
            page: 0,
          });
          if (!cancelled) setCustomerHits(result.rows);
        } catch {
          if (!cancelled) setCustomerHits([]);
        } finally {
          if (!cancelled) setCustomerSearching(false);
        }
      })();
    }, 280);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
    };
  }, [customerQ, form.scope]);

  function buildInput(): OfferWriteInput {
    return {
      title: form.title,
      description: form.description || null,
      discount_percent: Number(form.discount_percent),
      scope: form.scope,
      user_id: form.scope === "personal" ? form.user_id : null,
      product_ref: form.product_ref || null,
      expires_at: fromDatetimeLocal(form.expires_at),
      active: form.active,
    };
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const supabase = createClient();
    if (!supabase) {
      notify.error(
        L === "es"
          ? "Supabase no configurado."
          : "Supabase is not configured.",
      );
      setBusy(false);
      return;
    }
    try {
      const input = buildInput();
      if (isEdit && offerId) {
        await updateStaffOffer(supabase, offerId, input);
        if (input.active && !wasActive) {
          try {
            await notifyOfferCreatedOrActivated(supabase, offerId);
          } catch {
            /* notify best-effort */
          }
        }
        setWasActive(input.active);
        reportStaffActivity({
          actionType: "offer_updated",
          entityType: "offer",
          entityId: offerId,
          summary: input.title.trim(),
        });
        if (input.active && !wasActive) {
          reportStaffActivity({
            actionType: "offer_activated",
            entityType: "offer",
            entityId: offerId,
            summary: input.title.trim(),
          });
        }
        notify.success(L === "es" ? "Oferta actualizada." : "Offer updated.");
      } else {
        const created = await createStaffOffer(supabase, input);
        reportStaffActivity({
          actionType: "offer_created",
          entityType: "offer",
          entityId: created.id,
          summary: input.title.trim(),
        });
        if (input.active) {
          try {
            await notifyOfferCreatedOrActivated(supabase, created.id);
          } catch {
            /* notify best-effort */
          }
          reportStaffActivity({
            actionType: "offer_activated",
            entityType: "offer",
            entityId: created.id,
            summary: input.title.trim(),
          });
        }
        router.push(`/admin/htl/ofertas/${created.id}`);
        return;
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "error";
      const known = [
        "title_required",
        "title_too_long",
        "discount_invalid",
        "global_no_user",
        "personal_needs_user",
        "promotions_deactivate_forbidden",
      ];
      notify.error(known.includes(msg) ? errorMessage(msg, L) : msg);
    } finally {
      setBusy(false);
    }
  }

  async function toggleActive() {
    if (!offerId) return;
    setBusy(true);
    const supabase = createClient();
    if (!supabase) {
      setBusy(false);
      return;
    }
    try {
      const next = !form.active;
      await setStaffOfferActive(supabase, offerId, next);
      setForm((f) => ({ ...f, active: next }));
      if (next) {
        try {
          await notifyOfferCreatedOrActivated(supabase, offerId);
        } catch {
          /* notify best-effort */
        }
      }
      setWasActive(next);
      reportStaffActivity({
        actionType: next ? "offer_activated" : "offer_deactivated",
        entityType: "offer",
        entityId: offerId,
        summary: form.title.trim() || offerId,
      });
      notify.success(
        next
          ? L === "es"
            ? "Oferta activada."
            : "Offer activated."
          : L === "es"
            ? "Oferta desactivada (ya no la ven los clientes)."
            : "Offer deactivated (hidden from customers).",
      );
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Error");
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
      <div>
        <Link
          href="/admin/htl/ofertas"
          className={cx(accountBtnGhostClass, "min-h-9 px-3 text-xs")}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {L === "es" ? "Volver al listado" : "Back to list"}
        </Link>
      </div>

      <header>
        <h1 className="font-display text-2xl font-semibold text-heading sm:text-3xl">
          {isEdit
            ? L === "es"
              ? "Editar oferta"
              : "Edit offer"
            : L === "es"
              ? "Nueva oferta"
              : "New offer"}
        </h1>
        <p className="mt-1 text-sm text-steel">
          {L === "es"
            ? "Las ofertas inactivas no aparecen en el panel del cliente."
            : "Inactive offers do not appear in the customer panel."}
        </p>
      </header>

      <form onSubmit={(e) => void onSubmit(e)} className="space-y-4">
        <PanelSoftBlock>
          <div className="space-y-3">
            <div>
              <label className={accountLabelClass} htmlFor="offer-title">
                {L === "es" ? "Título" : "Title"}
              </label>
              <input
                id="offer-title"
                className={accountInputClass}
                required
                maxLength={200}
                value={form.title}
                onChange={(e) =>
                  setForm((f) => ({ ...f, title: e.target.value }))
                }
              />
            </div>
            <div>
              <label className={accountLabelClass} htmlFor="offer-desc">
                {L === "es" ? "Descripción" : "Description"}
              </label>
              <textarea
                id="offer-desc"
                className={cx(accountInputClass, "min-h-24 resize-y")}
                value={form.description}
                onChange={(e) =>
                  setForm((f) => ({ ...f, description: e.target.value }))
                }
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className={accountLabelClass} htmlFor="offer-pct">
                  {L === "es" ? "Descuento %" : "Discount %"}
                </label>
                <input
                  id="offer-pct"
                  className={accountInputClass}
                  required
                  type="number"
                  min={0.01}
                  max={100}
                  step="0.01"
                  value={form.discount_percent}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      discount_percent: e.target.value,
                    }))
                  }
                />
              </div>
              <div>
                <label className={accountLabelClass} htmlFor="offer-scope">
                  {L === "es" ? "Alcance" : "Scope"}
                </label>
                <select
                  id="offer-scope"
                  className={accountInputClass}
                  value={form.scope}
                  onChange={(e) => {
                    const scope = e.target.value as OfferScope;
                    setForm((f) => ({
                      ...f,
                      scope,
                      user_id: scope === "global" ? null : f.user_id,
                    }));
                    if (scope === "global") setSelectedCustomer(null);
                  }}
                >
                  <option value="global">
                    {L === "es" ? "Global" : "Global"}
                  </option>
                  <option value="personal">
                    {L === "es" ? "Personal" : "Personal"}
                  </option>
                </select>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className={accountLabelClass} htmlFor="offer-ref">
                  {L === "es" ? "Ref. producto (opcional)" : "Product ref (optional)"}
                </label>
                <input
                  id="offer-ref"
                  className={accountInputClass}
                  value={form.product_ref}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, product_ref: e.target.value }))
                  }
                />
              </div>
              <div>
                <label className={accountLabelClass} htmlFor="offer-exp">
                  {L === "es" ? "Vence (opcional)" : "Expires (optional)"}
                </label>
                <input
                  id="offer-exp"
                  type="datetime-local"
                  className={accountInputClass}
                  value={form.expires_at}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, expires_at: e.target.value }))
                  }
                />
              </div>
            </div>

            {form.scope === "personal" ? (
              <div className="space-y-2">
                <label className={accountLabelClass} htmlFor="offer-customer-q">
                  {L === "es" ? "Cliente asignado" : "Assigned customer"}
                </label>
                {selectedCustomer ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-accent/25 bg-accent/[0.07] px-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm text-frost">
                        {displayName(selectedCustomer)}
                      </p>
                      <p className="truncate text-xs text-steel">
                        {selectedCustomer.email}
                        {selectedCustomer.public_client_id
                          ? ` · ${selectedCustomer.public_client_id}`
                          : ""}
                      </p>
                    </div>
                    <button
                      type="button"
                      className={cx(accountBtnGhostClass, "min-h-9 px-3 text-xs")}
                      onClick={() => {
                        setSelectedCustomer(null);
                        setForm((f) => ({ ...f, user_id: null }));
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
                        id="offer-customer-q"
                        className={cx(accountInputClass, "pl-9")}
                        value={customerQ}
                        onChange={(e) => setCustomerQ(e.target.value)}
                        placeholder={
                          L === "es"
                            ? "Buscar por email, ID, nombre…"
                            : "Search by email, ID, name…"
                        }
                      />
                    </div>
                    {customerSearching ? (
                      <p className="text-xs text-steel">
                        {L === "es" ? "Buscando…" : "Searching…"}
                      </p>
                    ) : null}
                    {customerHits.length > 0 ? (
                      <ul className="max-h-48 overflow-y-auto rounded-xl border border-onSurface/10 divide-y divide-onSurface/10">
                        {customerHits.map((p) => (
                          <li key={p.id}>
                            <button
                              type="button"
                              className="w-full px-3 py-2.5 text-left transition hover:bg-onSurface/[0.04]"
                              onClick={() => {
                                setSelectedCustomer(p);
                                setForm((f) => ({ ...f, user_id: p.id }));
                                setCustomerQ("");
                                setCustomerHits([]);
                              }}
                            >
                              <p className="text-sm text-frost">
                                {displayName(p)}
                              </p>
                              <p className="text-xs text-steel">{p.email}</p>
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </>
                )}
              </div>
            ) : null}

            <label className="flex items-center gap-2 pt-1 text-sm text-frost">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-onSurface/30"
                checked={form.active}
                disabled={isEdit && wasActive && form.active && !mayDeactivate}
                onChange={(e) => {
                  if (
                    isEdit &&
                    wasActive &&
                    form.active &&
                    !mayDeactivate &&
                    !e.target.checked
                  ) {
                    return;
                  }
                  setForm((f) => ({ ...f, active: e.target.checked }));
                }}
              />
              {L === "es" ? "Oferta activa" : "Offer active"}
            </label>
            {isEdit && wasActive && !mayDeactivate ? (
              <p className="text-xs text-steel">
                {L === "es"
                  ? "Solo un administrador puede desactivar esta oferta."
                  : "Only an administrator can deactivate this offer."}
              </p>
            ) : null}
          </div>
        </PanelSoftBlock>

        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          <button
            type="submit"
            className={accountBtnPrimaryClass}
            disabled={busy}
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {isEdit
              ? L === "es"
                ? "Guardar cambios"
                : "Save changes"
              : L === "es"
                ? "Crear oferta"
                : "Create offer"}
          </button>
          {isEdit ? (
            <button
              type="button"
              className={accountBtnGhostClass}
              disabled={busy || (form.active && !mayDeactivate)}
              onClick={() => void toggleActive()}
            >
              {form.active
                ? L === "es"
                  ? "Desactivar"
                  : "Deactivate"
                : L === "es"
                  ? "Activar"
                  : "Activate"}
            </button>
          ) : null}
        </div>
      </form>
    </div>
  );
}
