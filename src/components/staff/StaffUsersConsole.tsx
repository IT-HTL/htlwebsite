/**
 * Consola admin: promover y revocar roles staff (ops/admin).
 */

"use client";

import {
  Loader2,
  Search,
  Shield,
  ShieldCheck,
  UserMinus,
  UserPlus,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import {
  accountBtnGhostClass,
  accountBtnPrimaryClass,
  accountInputClass,
  accountLabelClass,
  accountBadgeClass,
  cx,
} from "@/components/account/account-styles";
import { PanelEmpty } from "@/components/account/PanelUI";
import { useAuth } from "@/contexts/auth-context";
import { useLanguage } from "@/contexts/language-context";
import { useStaffNotify } from "@/contexts/staff-toast-context";
import type { StaffRole } from "@/lib/staff-role";
import type { StaffMemberRow, StaffUserRow } from "@/lib/staff-users";

type PendingAction = {
  user: StaffUserRow;
  role: StaffRole | null;
  labelEs: string;
  labelEn: string;
};

function roleBadge(role: StaffRole | null, L: "es" | "en") {
  if (role === "admin") {
    return (
      <span className={cx(accountBadgeClass, "border-accent/30 bg-accent/10 text-accent-glow")}>
        Admin
      </span>
    );
  }
  if (role === "ops") {
    return (
      <span className={cx(accountBadgeClass, "border-onSurface/15 bg-onSurface/[0.06] text-frost")}>
        Ops
      </span>
    );
  }
  return (
    <span className={cx(accountBadgeClass, "text-steel")}>
      {L === "es" ? "Sin rol staff" : "No staff role"}
    </span>
  );
}

function mapRoleError(code: string, L: "es" | "en"): string {
  const es: Record<string, string> = {
    mfa_invalid: "Código MFA inválido o expirado.",
    mfa_not_enrolled: "Tu cuenta admin no tiene MFA activo.",
    mfa_code_required: "Ingresa el código de 6 dígitos.",
    cannot_change_own_role: "No puedes quitarte tu propio rol staff.",
    last_admin_protected: "Debe quedar al menos un admin activo.",
    user_not_found: "Usuario no encontrado.",
    unauthorized: "No autorizado.",
    rate_limited: "Demasiados intentos. Espera un momento.",
  };
  const en: Record<string, string> = {
    mfa_invalid: "Invalid or expired MFA code.",
    mfa_not_enrolled: "Admin account has no MFA enrolled.",
    mfa_code_required: "Enter the 6-digit code.",
    cannot_change_own_role: "You cannot remove your own staff role.",
    last_admin_protected: "At least one admin must remain active.",
    user_not_found: "User not found.",
    unauthorized: "Unauthorized.",
    rate_limited: "Too many attempts. Wait a moment.",
  };
  return (L === "es" ? es : en)[code] ?? code;
}

export function StaffUsersConsole() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const { user: currentUser } = useAuth();
  const notify = useStaffNotify();

  const [q, setQ] = useState("");
  const [rows, setRows] = useState<StaffUserRow[]>([]);
  const [loading, setLoading] = useState(false);

  const [pending, setPending] = useState<PendingAction | null>(null);
  const [mfaCode, setMfaCode] = useState("");
  const [mfaError, setMfaError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [roster, setRoster] = useState<StaffMemberRow[]>([]);
  const [rosterLoading, setRosterLoading] = useState(true);

  const loadRoster = useCallback(async () => {
    setRosterLoading(true);
    try {
      const res = await fetch("/api/staff/users/list", { cache: "no-store" });
      const data = (await res.json()) as {
        ok?: boolean;
        rows?: StaffMemberRow[];
      };
      setRoster(data.rows ?? []);
    } catch {
      setRoster([]);
    } finally {
      setRosterLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRoster();
  }, [loadRoster]);

  const runSearch = useCallback(async (query: string) => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setRows([]);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(
        `/api/staff/users/search?q=${encodeURIComponent(trimmed)}`,
        { cache: "no-store" },
      );
      const data = (await res.json()) as {
        ok?: boolean;
        rows?: StaffUserRow[];
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setRows([]);
        notify.error(mapRoleError(data.error ?? "search_failed", L));
        return;
      }
      setRows(data.rows ?? []);
    } catch {
      setRows([]);
      notify.error(L === "es" ? "No se pudo buscar." : "Search failed.");
    } finally {
      setLoading(false);
    }
  }, [L, notify]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      void runSearch(q);
    }, 320);
    return () => window.clearTimeout(t);
  }, [q, runSearch]);

  function openAction(user: StaffUserRow, role: StaffRole | null, labelEs: string, labelEn: string) {
    setPending({ user, role, labelEs, labelEn });
    setMfaCode("");
    setMfaError(null);
  }

  async function confirmAction(e: React.FormEvent) {
    e.preventDefault();
    if (!pending || submitting) return;
    const code = mfaCode.trim().replace(/\s+/g, "");
    if (!/^\d{6}$/.test(code)) {
      setMfaError(mapRoleError("mfa_code_required", L));
      return;
    }

    setSubmitting(true);
    setMfaError(null);
    try {
      const res = await fetch("/api/staff/users/role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: pending.user.id,
          role: pending.role,
          code,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setMfaError(mapRoleError(data.error ?? "role_change_failed", L));
        return;
      }
      setPending(null);
      setMfaCode("");
      notify.success(
        L === "es"
          ? `Rol actualizado para ${pending.user.email}.`
          : `Role updated for ${pending.user.email}.`,
      );
      void runSearch(q);
      void loadRoster();
    } catch {
      setMfaError(L === "es" ? "No se pudo actualizar el rol." : "Could not update role.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-5">
      <header>
        <div className="flex items-start gap-3">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent-glow">
            <Shield className="h-5 w-5" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-semibold text-heading sm:text-3xl">
              {L === "es" ? "Equipo staff" : "Staff team"}
            </h1>
            <p className="mt-1 text-sm text-steel">
              {L === "es"
                ? "Busca por correo y asigna ops, admin o revoca acceso. Requiere MFA en cada cambio."
                : "Search by email and assign ops, admin, or revoke access. MFA required for each change."}
            </p>
          </div>
        </div>
      </header>

      <section className="rounded-2xl border border-onSurface/10 bg-graphite/60 p-4 shadow-glass backdrop-blur-xl">
        <h2 className="text-sm font-semibold text-heading">
          {L === "es" ? "Equipo actual" : "Current team"}
          {!rosterLoading ? ` · ${roster.length}` : ""}
        </h2>
        {rosterLoading ? (
          <div className="flex justify-center py-6">
            <Loader2 className="h-5 w-5 animate-spin text-accent-glow" />
          </div>
        ) : roster.length === 0 ? (
          <p className="mt-2 text-sm text-steel">
            {L === "es" ? "No hay staff registrado." : "No staff registered."}
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {roster.map((member) => (
              <li
                key={member.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-onSurface/10 bg-onSurface/[0.03] px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-heading">
                    {member.label}
                  </p>
                  <p className="truncate text-xs text-steel">{member.email}</p>
                </div>
                {roleBadge(member.role, L)}
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="rounded-2xl border border-onSurface/10 bg-graphite/60 p-4 shadow-glass backdrop-blur-xl">
        <label className={accountLabelClass} htmlFor="staff-user-search">
          {L === "es" ? "Buscar por correo" : "Search by email"}
        </label>
        <div className="relative mt-1.5">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-steel" />
          <input
            id="staff-user-search"
            className={cx(accountInputClass, "pl-9")}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={L === "es" ? "usuario@empresa.com" : "user@company.com"}
            autoComplete="off"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-10">
          <Loader2 className="h-6 w-6 animate-spin text-accent-glow" />
        </div>
      ) : q.trim().length < 2 ? (
        <PanelEmpty>
          {L === "es"
            ? "Escribe al menos 2 caracteres del correo para buscar."
            : "Type at least 2 characters of the email to search."}
        </PanelEmpty>
      ) : rows.length === 0 ? (
        <PanelEmpty>
          {L === "es"
            ? "No hay perfiles que coincidan con esa búsqueda."
            : "No profiles match that search."}
        </PanelEmpty>
      ) : (
        <ul className="space-y-2">
          {rows.map((row) => {
            const isSelf = row.id === currentUser?.id;
            return (
              <li
                key={row.id}
                className="rounded-2xl border border-onSurface/10 bg-graphite/60 p-4 shadow-glass backdrop-blur-xl"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-heading">{row.label}</p>
                    <p className="truncate text-sm text-steel">{row.email}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      {roleBadge(row.role, L)}
                      {isSelf ? (
                        <span className="text-[10px] uppercase tracking-wide text-steel">
                          {L === "es" ? "Tú" : "You"}
                        </span>
                      ) : null}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {row.role !== "ops" && row.role !== "admin" ? (
                      <button
                        type="button"
                        className={accountBtnGhostClass}
                        onClick={() =>
                          openAction(
                            row,
                            "ops",
                            "Promover a ops",
                            "Promote to ops",
                          )
                        }
                      >
                        <UserPlus className="h-3.5 w-3.5" />
                        Ops
                      </button>
                    ) : null}
                    {row.role !== "admin" ? (
                      <button
                        type="button"
                        className={accountBtnPrimaryClass}
                        onClick={() =>
                          openAction(
                            row,
                            "admin",
                            "Promover a admin",
                            "Promote to admin",
                          )
                        }
                      >
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Admin
                      </button>
                    ) : null}
                    {row.role && !isSelf ? (
                      <button
                        type="button"
                        className={cx(
                          accountBtnGhostClass,
                          "border-ember/30 text-ember hover:border-ember/50",
                        )}
                        onClick={() =>
                          openAction(
                            row,
                            null,
                            "Revocar acceso staff",
                            "Revoke staff access",
                          )
                        }
                      >
                        <UserMinus className="h-3.5 w-3.5" />
                        {L === "es" ? "Revocar" : "Revoke"}
                      </button>
                    ) : null}
                    {row.role === "admin" && !isSelf ? (
                      <button
                        type="button"
                        className={accountBtnGhostClass}
                        onClick={() =>
                          openAction(
                            row,
                            "ops",
                            "Degradar a ops",
                            "Demote to ops",
                          )
                        }
                      >
                        Ops
                      </button>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {pending ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-void/70 p-4 sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="staff-role-mfa-title"
        >
          <form
            className="w-full max-w-md rounded-2xl border border-onSurface/10 bg-graphite p-5 shadow-glass backdrop-blur-xl"
            onSubmit={(e) => void confirmAction(e)}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="staff-role-mfa-title"
                  className="font-display text-lg font-semibold text-heading"
                >
                  {L === "es" ? pending.labelEs : pending.labelEn}
                </h2>
                <p className="mt-1 text-sm text-steel">{pending.user.email}</p>
                <p className="mt-2 text-xs text-steel">
                  {L === "es"
                    ? "Confirma con un código MFA nuevo."
                    : "Confirm with a fresh MFA code."}
                </p>
              </div>
              <button
                type="button"
                className="rounded-full p-1 text-steel hover:text-frost"
                disabled={submitting}
                onClick={() => {
                  setPending(null);
                  setMfaCode("");
                  setMfaError(null);
                }}
                aria-label={L === "es" ? "Cerrar" : "Close"}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4">
              <label className={accountLabelClass} htmlFor="staff-role-mfa-code">
                {L === "es" ? "Código MFA" : "MFA code"}
              </label>
              <input
                id="staff-role-mfa-code"
                className={accountInputClass}
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={mfaCode}
                onChange={(e) =>
                  setMfaCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                disabled={submitting}
              />
              {mfaError ? (
                <p className="mt-2 text-xs text-ember">{mfaError}</p>
              ) : null}
            </div>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                className={`${accountBtnGhostClass} flex-1`}
                disabled={submitting}
                onClick={() => {
                  setPending(null);
                  setMfaCode("");
                  setMfaError(null);
                }}
              >
                {L === "es" ? "Cancelar" : "Cancel"}
              </button>
              <button
                type="submit"
                className={`${accountBtnPrimaryClass} flex-1`}
                disabled={submitting || mfaCode.length !== 6}
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : null}
                {L === "es" ? "Confirmar" : "Confirm"}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
