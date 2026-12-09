/**
 * Auditoría operativa staff (acciones de negocio).
 * Permite seleccionar y eliminar registros con verificación MFA.
 */

"use client";

import { Activity, Loader2, ShieldCheck, Trash2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  accountBadgeClass,
  accountBtnGhostClass,
  accountBtnPrimaryClass,
  accountInputClass,
  accountLabelClass,
  cx,
} from "@/components/account/account-styles";
import { PanelEmpty } from "@/components/account/PanelUI";
import { useAuth } from "@/contexts/auth-context";
import { useLanguage } from "@/contexts/language-context";
import { useStaffNotify } from "@/contexts/staff-toast-context";
import {
  ACTIVITY_TYPE_LABELS,
  STAFF_ACTIVITY_TYPES,
  type StaffActivityRow,
  type StaffActivityType,
} from "@/lib/staff-activity";
import { resolveAuditUserLabels } from "@/lib/staff-audit";
import { createClient } from "@/lib/supabase/client";

function formatWhen(iso: string, L: "es" | "en") {
  try {
    return new Date(iso).toLocaleString(L === "es" ? "es-MX" : "en-US", {
      dateStyle: "short",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
}

type DeleteMode = { kind: "closed" } | { kind: "selected" } | { kind: "all" };

export function StaffActivityList() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const { isAdmin } = useAuth();
  const notify = useStaffNotify();

  const [rows, setRows] = useState<StaffActivityRow[]>([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [actionFilter, setActionFilter] = useState<StaffActivityType | "all">("all");
  const [q, setQ] = useState("");
  const [labels, setLabels] = useState<Record<string, { label: string; email: string }>>(
    {},
  );

  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [deleteMode, setDeleteMode] = useState<DeleteMode>({ kind: "closed" });
  const [mfaCode, setMfaCode] = useState("");
  const [mfaError, setMfaError] = useState<string | null>(null);

  const allOnPageSelected =
    rows.length > 0 && rows.every((r) => selected.has(r.id));

  function toggleOne(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function togglePage() {
    if (allOnPageSelected) {
      setSelected((prev) => {
        const next = new Set(prev);
        for (const r of rows) next.delete(r.id);
        return next;
      });
    } else {
      setSelected((prev) => {
        const next = new Set(prev);
        for (const r of rows) next.add(r.id);
        return next;
      });
    }
  }

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), action: actionFilter });
      if (q.trim().length >= 2) params.set("q", q.trim());
      const res = await fetch(`/api/staff/activity?${params}`, { cache: "no-store" });
      const data = (await res.json()) as {
        ok?: boolean;
        rows?: StaffActivityRow[];
        count?: number;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        notify.error(data.error ?? (L === "es" ? "No se pudo cargar." : "Load failed."));
        setRows([]);
        return;
      }
      const list = data.rows ?? [];
      setRows(list);
      setCount(data.count ?? 0);

      const supabase = createClient();
      if (supabase) {
        const ids = list.map((r) => r.actor_id).filter(Boolean) as string[];
        const map = await resolveAuditUserLabels(supabase, ids);
        const next: Record<string, { label: string; email: string }> = {};
        for (const [id, v] of Object.entries(map)) {
          next[id] = { label: v.label, email: v.email };
        }
        setLabels(next);
      }
    } catch {
      notify.error(L === "es" ? "Error de red." : "Network error.");
    } finally {
      setLoading(false);
    }
  }, [L, actionFilter, notify, page, q]);

  useEffect(() => {
    void load();
  }, [load]);

  const totalPages = Math.max(1, Math.ceil(count / 40));

  function actionLabel(type: string) {
    if (type in ACTIVITY_TYPE_LABELS) {
      const t = ACTIVITY_TYPE_LABELS[type as StaffActivityType];
      return L === "es" ? t.es : t.en;
    }
    return type;
  }

  function openDeleteModal(mode: "selected" | "all") {
    setMfaCode("");
    setMfaError(null);
    setDeleteMode({ kind: mode });
  }

  async function executeDelete() {
    if (deleteMode.kind === "closed") return;
    setBusy(true);
    setMfaError(null);

    const payload: { ids?: string[]; all?: boolean; mfaCode: string } = {
      mfaCode,
    };

    if (deleteMode.kind === "all") {
      payload.all = true;
    } else {
      payload.ids = [...selected];
    }

    try {
      const res = await fetch("/api/staff/activity", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        deleted?: number;
      };

      if (!res.ok || !data.ok) {
        const errMap: Record<string, { es: string; en: string }> = {
          mfa_code_required: {
            es: "Ingresa tu código MFA de 6 dígitos.",
            en: "Enter your 6-digit MFA code.",
          },
          mfa_not_enrolled: {
            es: "No tienes MFA configurado. Actívalo en tu cuenta primero.",
            en: "MFA not configured. Enable it in your account first.",
          },
          mfa_invalid: {
            es: "Código MFA incorrecto. Intenta de nuevo.",
            en: "Incorrect MFA code. Try again.",
          },
          forbidden: {
            es: "Solo administradores pueden eliminar actividad.",
            en: "Only admins can delete activity.",
          },
        };
        const key = data.error ?? "";
        const msg = errMap[key]?.[L] ?? data.error ?? "Error";
        setMfaError(msg);
        return;
      }

      notify.success(
        L === "es"
          ? `${data.deleted ?? 0} registro(s) eliminado(s).`
          : `${data.deleted ?? 0} record(s) deleted.`,
      );
      setSelected(new Set());
      setDeleteMode({ kind: "closed" });
      void load();
    } catch {
      setMfaError(L === "es" ? "Error de red." : "Network error.");
    } finally {
      setBusy(false);
    }
  }

  const deleteLabel = useMemo(() => {
    if (deleteMode.kind === "all") {
      return L === "es"
        ? `Eliminar toda la actividad (${count})`
        : `Delete all activity (${count})`;
    }
    return L === "es"
      ? `Eliminar ${selected.size} registro(s)`
      : `Delete ${selected.size} record(s)`;
  }, [deleteMode, selected.size, count, L]);

  return (
    <div className="space-y-5">
      <header>
        <div className="flex items-start gap-3">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent-glow">
            <Activity className="h-5 w-5" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-semibold text-heading sm:text-3xl">
              {L === "es" ? "Actividad operativa" : "Operational activity"}
            </h1>
            <p className="mt-1 text-sm text-steel">
              {L === "es"
                ? "Ofertas, cotizaciones, pagos confirmados, correos, leads y blog. Separado de la auditoría de seguridad."
                : "Offers, quotes, confirmed payments, emails, leads, and blog. Separate from security audit."}
            </p>
          </div>
        </div>
      </header>

      <div className="flex flex-wrap gap-2">
        <select
          className={cx(accountInputClass, "w-auto min-w-[12rem]")}
          value={actionFilter}
          onChange={(e) => {
            setPage(0);
            setActionFilter(e.target.value as StaffActivityType | "all");
          }}
        >
          <option value="all">{L === "es" ? "Todas las acciones" : "All actions"}</option>
          {STAFF_ACTIVITY_TYPES.map((t) => (
            <option key={t} value={t}>
              {actionLabel(t)}
            </option>
          ))}
        </select>
        <input
          className={cx(accountInputClass, "min-w-[12rem] flex-1")}
          placeholder={L === "es" ? "Buscar…" : "Search…"}
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <button type="button" className={accountBtnPrimaryClass} onClick={() => void load()}>
          {L === "es" ? "Buscar" : "Search"}
        </button>
      </div>

      {isAdmin && (selected.size > 0 || rows.length > 0) && !loading ? (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-onSurface/10 bg-graphite/40 px-3 py-2">
          <label className="flex items-center gap-2 text-xs text-frost">
            <input
              type="checkbox"
              checked={allOnPageSelected}
              onChange={togglePage}
              className="accent-accent"
            />
            {L === "es"
              ? `Seleccionar página (${rows.length})`
              : `Select page (${rows.length})`}
          </label>
          <span className="text-xs text-steel">
            {selected.size > 0
              ? L === "es"
                ? `${selected.size} seleccionado(s)`
                : `${selected.size} selected`
              : ""}
          </span>
          <div className="ml-auto flex gap-2">
            {selected.size > 0 ? (
              <>
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 rounded-full border border-steel/25 px-2.5 py-1 text-[11px] font-semibold text-steel transition hover:text-frost"
                  onClick={() => setSelected(new Set())}
                >
                  {L === "es" ? "Limpiar selección" : "Clear selection"}
                </button>
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 rounded-full border border-ember/30 px-2.5 py-1 text-[11px] font-semibold text-ember transition hover:bg-ember/10"
                  onClick={() => openDeleteModal("selected")}
                >
                  <Trash2 className="h-3 w-3" />
                  {L === "es"
                    ? `Eliminar (${selected.size})`
                    : `Delete (${selected.size})`}
                </button>
              </>
            ) : null}
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-full border border-ember/30 px-2.5 py-1 text-[11px] font-semibold text-ember transition hover:bg-ember/10"
              onClick={() => openDeleteModal("all")}
            >
              <Trash2 className="h-3 w-3" />
              {L === "es" ? "Eliminar todo" : "Delete all"}
            </button>
          </div>
        </div>
      ) : null}

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-7 w-7 animate-spin text-accent-glow" />
        </div>
      ) : rows.length === 0 ? (
        <PanelEmpty>
          {L === "es" ? "Sin actividad registrada aún." : "No activity recorded yet."}
        </PanelEmpty>
      ) : (
        <ul className="divide-y divide-onSurface/10 overflow-hidden rounded-2xl border border-onSurface/10 bg-graphite/60 shadow-glass backdrop-blur-xl">
          {rows.map((row) => {
            const actor = row.actor_id ? labels[row.actor_id] : null;
            const isChecked = selected.has(row.id);
            return (
              <li
                key={row.id}
                className={cx(
                  "flex items-start gap-3 px-4 py-3 transition",
                  isChecked && "bg-accent/[0.04]",
                )}
              >
                {isAdmin ? (
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleOne(row.id)}
                    className="mt-1 shrink-0 accent-accent"
                  />
                ) : null}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={cx(accountBadgeClass, "text-accent-glow")}>
                      {actionLabel(row.action_type)}
                    </span>
                    <span className="text-xs text-steel">{formatWhen(row.created_at, L)}</span>
                  </div>
                  <p className="mt-1 text-sm text-heading">
                    {row.summary || row.entity_id || "—"}
                  </p>
                  <p className="mt-0.5 text-xs text-steel">
                    {actor
                      ? `${actor.label} · ${actor.email}`
                      : L === "es"
                        ? "Sistema / sin actor"
                        : "System / no actor"}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {count > 40 ? (
        <div className="flex items-center justify-between text-xs text-steel">
          <span>
            {L === "es" ? "Página" : "Page"} {page + 1} / {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              className={accountBtnGhostClass}
              disabled={page <= 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
            >
              {L === "es" ? "Anterior" : "Prev"}
            </button>
            <button
              type="button"
              className={accountBtnGhostClass}
              disabled={page + 1 >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              {L === "es" ? "Siguiente" : "Next"}
            </button>
          </div>
        </div>
      ) : null}

      {deleteMode.kind !== "closed" ? (
        <div
          className="fixed inset-0 z-[220] flex items-end justify-center bg-void/75 p-3 backdrop-blur-sm sm:items-center"
          role="dialog"
          aria-modal="true"
          onClick={() => {
            if (!busy) setDeleteMode({ kind: "closed" });
          }}
        >
          <form
            className="w-full max-w-md rounded-2xl border border-onSurface/12 bg-graphite p-5 shadow-glass"
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              void executeDelete();
            }}
          >
            <div className="flex items-start gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-ember/30 bg-ember/10 text-ember">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <h2 className="font-display text-lg font-semibold text-heading">
                  {L === "es"
                    ? "Verificación MFA requerida"
                    : "MFA verification required"}
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-steel">
                  {deleteMode.kind === "all"
                    ? L === "es"
                      ? `Estás a punto de eliminar TODOS los registros de actividad (${count}). Esta acción es irreversible. Ingresa tu código MFA para confirmar.`
                      : `You are about to delete ALL activity records (${count}). This action is irreversible. Enter your MFA code to confirm.`
                    : L === "es"
                      ? `Vas a eliminar ${selected.size} registro(s) de actividad. Ingresa tu código MFA para confirmar.`
                      : `You are about to delete ${selected.size} activity record(s). Enter your MFA code to confirm.`}
                </p>
              </div>
            </div>

            <div className="mt-4">
              <label className={accountLabelClass} htmlFor="activity-mfa-code">
                {L === "es" ? "Código MFA (6 dígitos)" : "MFA code (6 digits)"}
              </label>
              <input
                id="activity-mfa-code"
                className={accountInputClass}
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={mfaCode}
                onChange={(e) =>
                  setMfaCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                disabled={busy}
                autoFocus
              />
              {mfaError ? (
                <p className="mt-2 text-xs text-ember">{mfaError}</p>
              ) : null}
            </div>

            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={busy}
                onClick={() => setDeleteMode({ kind: "closed" })}
                className={cx(accountBtnGhostClass, "justify-center sm:min-w-[7rem]")}
              >
                {L === "es" ? "Cancelar" : "Cancel"}
              </button>
              <button
                type="submit"
                disabled={busy || mfaCode.length !== 6}
                className={cx(
                  accountBtnPrimaryClass,
                  "justify-center border-ember/40 bg-ember/90 hover:bg-ember sm:min-w-[7rem]",
                )}
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {deleteLabel}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
