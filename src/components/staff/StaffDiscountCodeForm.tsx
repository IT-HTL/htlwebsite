/**
 * Formulario crear / editar código de descuento (staff).
 */

"use client";

import { ArrowLeft, Loader2 } from "lucide-react";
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
import { PanelField, PanelFieldGrid, PanelSoftBlock } from "@/components/account/PanelUI";
import { useLanguage } from "@/contexts/language-context";
import { useAuth } from "@/contexts/auth-context";
import { useStaffNotify } from "@/contexts/staff-toast-context";
import { reportStaffActivity } from "@/lib/report-staff-activity";
import { canDeactivatePromotions } from "@/lib/staff-permissions";
import {
  countStaffDiscountRedemptions,
  createStaffDiscountCode,
  getStaffDiscountCode,
  normalizeDiscountCode,
  setStaffDiscountCodeActive,
  updateStaffDiscountCode,
  type DiscountCodeWriteInput,
} from "@/lib/staff-discount-codes";
import { createClient } from "@/lib/supabase/client";
import type { DiscountCode } from "@/types/user-management";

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
    code_length: {
      es: "El código debe tener entre 3 y 40 caracteres.",
      en: "Code must be 3–40 characters.",
    },
    code_format: {
      es: "Solo letras, números, guion bajo o guion medio.",
      en: "Only letters, numbers, underscore, or hyphen.",
    },
    discount_invalid: {
      es: "El descuento debe ser mayor que 0 y como máximo 100.",
      en: "Discount must be greater than 0 and at most 100.",
    },
    max_redemptions_invalid: {
      es: "El máximo de canjes debe ser un entero ≥ 1 o vacío.",
      en: "Max redemptions must be an integer ≥ 1 or empty.",
    },
    promotions_deactivate_forbidden: {
      es: "Solo un administrador puede desactivar códigos.",
      en: "Only an administrator can deactivate codes.",
    },
  };
  return map[code]?.[L] ?? code;
}

type FormState = {
  code: string;
  description: string;
  discount_percent: string;
  expires_at: string;
  active: boolean;
  max_redemptions: string;
};

const emptyForm: FormState = {
  code: "",
  description: "",
  discount_percent: "10",
  expires_at: "",
  active: true,
  max_redemptions: "",
};

function rowToForm(row: DiscountCode): FormState {
  return {
    code: row.code,
    description: row.description ?? "",
    discount_percent: String(row.discount_percent),
    expires_at: toDatetimeLocal(row.expires_at),
    active: row.active,
    max_redemptions:
      row.max_redemptions != null ? String(row.max_redemptions) : "",
  };
}

export function StaffDiscountCodeForm({ codeId }: { codeId?: string }) {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const router = useRouter();
  const notify = useStaffNotify();
  const { user } = useAuth();
  const mayDeactivate = canDeactivatePromotions(user);
  const isEdit = Boolean(codeId);

  const [form, setForm] = useState<FormState>(emptyForm);
  const [wasActive, setWasActive] = useState(false);
  const [redemptions, setRedemptions] = useState<number | null>(null);
  const [loading, setLoading] = useState(isEdit);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!codeId) return;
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
        const row = await getStaffDiscountCode(supabase, codeId);
        if (cancelled) return;
        if (!row) {
          notify.error(L === "es" ? "Código no encontrado." : "Code not found.");
          return;
        }
        setForm(rowToForm(row));
        setWasActive(row.active);
        const n = await countStaffDiscountRedemptions(supabase, codeId);
        if (!cancelled) setRedemptions(n);
      } catch (e) {
        if (!cancelled) {
          notify.error(
            e instanceof Error
              ? e.message
              : L === "es"
                ? "No se pudo cargar el código."
                : "Could not load the code.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [codeId, L]);

  function buildInput(): DiscountCodeWriteInput {
    const maxRaw = form.max_redemptions.trim();
    return {
      code: form.code,
      description: form.description || null,
      discount_percent: Number(form.discount_percent),
      expires_at: fromDatetimeLocal(form.expires_at),
      active: form.active,
      max_redemptions: maxRaw === "" ? null : Number(maxRaw),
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
      if (isEdit && codeId) {
        await updateStaffDiscountCode(supabase, codeId, input);
        setForm((f) => ({ ...f, code: normalizeDiscountCode(f.code) }));
        setWasActive(input.active);
        reportStaffActivity({
          actionType: "discount_code_updated",
          entityType: "discount_code",
          entityId: codeId,
          summary: normalizeDiscountCode(input.code),
        });
        notify.success(L === "es" ? "Código actualizado." : "Code updated.");
      } else {
        const created = await createStaffDiscountCode(supabase, input);
        reportStaffActivity({
          actionType: "discount_code_created",
          entityType: "discount_code",
          entityId: created.id,
          summary: created.code,
        });
        router.push(`/admin/htl/descuentos/${created.id}`);
        return;
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "error";
      const known = [
        "code_length",
        "code_format",
        "discount_invalid",
        "max_redemptions_invalid",
        "promotions_deactivate_forbidden",
      ];
      if (known.includes(msg)) {
        notify.error(errorMessage(msg, L));
      } else if (/duplicate|unique/i.test(msg)) {
        notify.error(
          L === "es"
            ? "Ese código ya existe."
            : "That code already exists.",
        );
      } else {
        notify.error(msg);
      }
    } finally {
      setBusy(false);
    }
  }

  async function toggleActive() {
    if (!codeId) return;
    setBusy(true);
    const supabase = createClient();
    if (!supabase) {
      setBusy(false);
      return;
    }
    try {
      const next = !form.active;
      await setStaffDiscountCodeActive(supabase, codeId, next);
      setForm((f) => ({ ...f, active: next }));
      setWasActive(next);
      if (!next) {
        reportStaffActivity({
          actionType: "discount_code_deactivated",
          entityType: "discount_code",
          entityId: codeId,
          summary: normalizeDiscountCode(form.code),
        });
      }
      notify.success(
        next
          ? L === "es"
            ? "Código activado."
            : "Code activated."
          : L === "es"
            ? "Código desactivado (ya no se puede canjear)."
            : "Code deactivated (no longer redeemable).",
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
          href="/admin/htl/descuentos"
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
              ? "Editar código"
              : "Edit code"
            : L === "es"
              ? "Nuevo código"
              : "New code"}
        </h1>
        <p className="mt-1 text-sm text-steel">
          {L === "es"
            ? "Formato: 3–40 caracteres (A–Z, 0–9, _ o -). Se guarda en mayúsculas."
            : "Format: 3–40 characters (A–Z, 0–9, _ or -). Stored uppercase."}
        </p>
      </header>

      {isEdit && redemptions != null ? (
        <PanelSoftBlock>
          <PanelFieldGrid>
            <PanelField
              label={L === "es" ? "Canjes realizados" : "Redemptions"}
              value={String(redemptions)}
            />
            <PanelField
              label={L === "es" ? "Tope de canjes" : "Redemption cap"}
              value={
                form.max_redemptions.trim()
                  ? form.max_redemptions
                  : L === "es"
                    ? "Sin límite"
                    : "Unlimited"
              }
            />
          </PanelFieldGrid>
        </PanelSoftBlock>
      ) : null}

      <form onSubmit={(e) => void onSubmit(e)} className="space-y-4">
        <PanelSoftBlock>
          <div className="space-y-3">
            <div>
              <label className={accountLabelClass} htmlFor="dc-code">
                {L === "es" ? "Código" : "Code"}
              </label>
              <input
                id="dc-code"
                className={cx(accountInputClass, "font-mono uppercase")}
                required
                minLength={3}
                maxLength={40}
                value={form.code}
                onChange={(e) =>
                  setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))
                }
                placeholder="HTL-VERANO25"
              />
            </div>
            <div>
              <label className={accountLabelClass} htmlFor="dc-desc">
                {L === "es" ? "Descripción" : "Description"}
              </label>
              <textarea
                id="dc-desc"
                className={cx(accountInputClass, "min-h-24 resize-y")}
                value={form.description}
                onChange={(e) =>
                  setForm((f) => ({ ...f, description: e.target.value }))
                }
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className={accountLabelClass} htmlFor="dc-pct">
                  {L === "es" ? "Descuento %" : "Discount %"}
                </label>
                <input
                  id="dc-pct"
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
                <label className={accountLabelClass} htmlFor="dc-max">
                  {L === "es"
                    ? "Máx. canjes (opcional)"
                    : "Max redemptions (optional)"}
                </label>
                <input
                  id="dc-max"
                  className={accountInputClass}
                  type="number"
                  min={1}
                  step={1}
                  value={form.max_redemptions}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      max_redemptions: e.target.value,
                    }))
                  }
                  placeholder={L === "es" ? "Sin límite" : "Unlimited"}
                />
              </div>
            </div>
            <div>
              <label className={accountLabelClass} htmlFor="dc-exp">
                {L === "es" ? "Vence (opcional)" : "Expires (optional)"}
              </label>
              <input
                id="dc-exp"
                type="datetime-local"
                className={accountInputClass}
                value={form.expires_at}
                onChange={(e) =>
                  setForm((f) => ({ ...f, expires_at: e.target.value }))
                }
              />
            </div>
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
              {L === "es" ? "Código activo" : "Code active"}
            </label>
            {isEdit && wasActive && !mayDeactivate ? (
              <p className="text-xs text-steel">
                {L === "es"
                  ? "Solo un administrador puede desactivar este código."
                  : "Only an administrator can deactivate this code."}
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
                ? "Crear código"
                : "Create code"}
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
