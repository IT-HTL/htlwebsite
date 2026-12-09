/**
 * Acciones rápidas en detalle de cliente.
 */

"use client";

import {
  Bell,
  Loader2,
  Mail,
  Sparkles,
  UserCheck,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import {
  accountBtnGhostClass,
  accountBtnPrimaryClass,
  accountInputClass,
  accountLabelClass,
  cx,
} from "@/components/account/account-styles";
import { useLanguage } from "@/contexts/language-context";
import { useStaffNotify } from "@/contexts/staff-toast-context";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/types/user-management";

type NotificationRow = {
  id: string;
  title: string;
  body: string | null;
  created_at: string;
  unread?: boolean;
};

export function StaffCustomerActions({ profile }: { profile: Profile }) {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const notify = useStaffNotify();
  const [notifications, setNotifications] = useState<NotificationRow[]>([]);
  const [loadingNotifs, setLoadingNotifs] = useState(true);
  const [busy, setBusy] = useState<"welcome" | "activate" | null>(null);
  const [mfaOpen, setMfaOpen] = useState(false);
  const [mfaCode, setMfaCode] = useState("");
  const [mfaError, setMfaError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      setLoadingNotifs(true);
      try {
        const res = await fetch(
          `/api/staff/customers/${profile.id}/notifications`,
          { cache: "no-store" },
        );
        const data = (await res.json()) as {
          ok?: boolean;
          rows?: NotificationRow[];
        };
        if (!cancelled) {
          setNotifications(data.rows ?? []);
          setLoadingNotifs(false);
        }
      } catch {
        if (!cancelled) setLoadingNotifs(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [profile.id]);

  async function resendWelcome() {
    setBusy("welcome");
    try {
      const res = await fetch(
        `/api/staff/customers/${profile.id}/resend-welcome`,
        { method: "POST" },
      );
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        notify.error(data.error ?? "welcome_failed");
        return;
      }
      notify.success(
        L === "es"
          ? "Correo de bienvenida reenviado."
          : "Welcome email resent.",
      );
    } catch {
      notify.error(L === "es" ? "Error de red." : "Network error.");
    } finally {
      setBusy(null);
    }
  }

  async function confirmActivate(e: React.FormEvent) {
    e.preventDefault();
    setBusy("activate");
    setMfaError(null);
    const code = mfaCode.trim().replace(/\s+/g, "");
    if (!/^\d{6}$/.test(code)) {
      setMfaError(L === "es" ? "Código MFA inválido." : "Invalid MFA code.");
      setBusy(null);
      return;
    }
    try {
      const res = await fetch(
        `/api/staff/customers/${profile.id}/activate`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code }),
        },
      );
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        const msg =
          data.error === "mfa_invalid"
            ? L === "es"
              ? "Código MFA inválido."
              : "Invalid MFA code."
            : data.error === "already_active"
              ? L === "es"
                ? "La cuenta ya está activa."
                : "Account is already active."
              : (data.error ?? "activate_failed");
        setMfaError(msg);
        return;
      }
      setMfaOpen(false);
      setMfaCode("");
      notify.success(
        L === "es" ? "Cuenta activada manualmente." : "Account activated manually.",
      );
      window.location.reload();
    } catch {
      setMfaError(L === "es" ? "Error de red." : "Network error.");
    } finally {
      setBusy(null);
    }
  }

  function formatWhen(iso: string) {
    try {
      return new Date(iso).toLocaleString(L === "es" ? "es-MX" : "en-US", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return iso;
    }
  }

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-accent/25 bg-accent/[0.06] p-4 shadow-glass backdrop-blur-xl">
        <h2 className="font-display text-base font-semibold text-heading">
          {L === "es" ? "Acciones rápidas" : "Quick actions"}
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link
            href={`/admin/htl/especiales?userId=${profile.id}`}
            className={accountBtnGhostClass}
          >
            <Sparkles className="h-3.5 w-3.5" />
            {L === "es" ? "Especiales" : "Specials"}
          </Link>
          {profile.account_status === "pending" ? (
            <button
              type="button"
              className={accountBtnPrimaryClass}
              onClick={() => {
                setMfaOpen(true);
                setMfaCode("");
                setMfaError(null);
              }}
            >
              <UserCheck className="h-3.5 w-3.5" />
              {L === "es" ? "Activar cuenta" : "Activate account"}
            </button>
          ) : null}
          <button
            type="button"
            disabled={busy === "welcome"}
            className={accountBtnGhostClass}
            onClick={() => void resendWelcome()}
          >
            {busy === "welcome" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Mail className="h-3.5 w-3.5" />
            )}
            {L === "es" ? "Reenviar bienvenida" : "Resend welcome"}
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-onSurface/10 bg-graphite/60 p-4 shadow-glass backdrop-blur-xl">
        <div className="mb-3 flex items-center gap-2">
          <Bell className="h-4 w-4 text-accent-glow" />
          <h2 className="font-display text-base font-semibold text-heading">
            {L === "es" ? "Notificaciones recientes" : "Recent notifications"}
          </h2>
        </div>
        {loadingNotifs ? (
          <Loader2 className="h-5 w-5 animate-spin text-steel" />
        ) : notifications.length === 0 ? (
          <p className="text-sm text-steel">
            {L === "es" ? "Sin notificaciones." : "No notifications."}
          </p>
        ) : (
          <ul className="space-y-2">
            {notifications.map((n) => (
              <li
                key={n.id}
                className="rounded-xl border border-onSurface/10 bg-onSurface/[0.03] px-3 py-2"
              >
                <p className="text-sm font-medium text-heading">{n.title}</p>
                {n.body ? (
                  <p className="mt-0.5 line-clamp-2 text-xs text-steel">
                    {n.body}
                  </p>
                ) : null}
                <p className="mt-1 text-[10px] text-steel">
                  {formatWhen(n.created_at)}
                  {n.unread ? ` · ${L === "es" ? "No leída" : "Unread"}` : null}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      {mfaOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-void/70 p-4 sm:items-center"
          role="dialog"
          aria-modal="true"
        >
          <form
            className="w-full max-w-md rounded-2xl border border-onSurface/10 bg-graphite p-5 shadow-glass backdrop-blur-xl"
            onSubmit={(e) => void confirmActivate(e)}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-semibold text-heading">
                  {L === "es" ? "Activar cuenta" : "Activate account"}
                </h3>
                <p className="mt-1 text-sm text-steel">{profile.email}</p>
              </div>
              <button
                type="button"
                className="rounded-full p-1 text-steel"
                onClick={() => setMfaOpen(false)}
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4">
              <label className={accountLabelClass} htmlFor="activate-mfa">
                {L === "es" ? "Código MFA" : "MFA code"}
              </label>
              <input
                id="activate-mfa"
                className={accountInputClass}
                inputMode="numeric"
                maxLength={6}
                value={mfaCode}
                onChange={(e) =>
                  setMfaCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
              />
              {mfaError ? (
                <p className="mt-2 text-xs text-ember">{mfaError}</p>
              ) : null}
            </div>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                className={cx(accountBtnGhostClass, "flex-1")}
                onClick={() => setMfaOpen(false)}
              >
                {L === "es" ? "Cancelar" : "Cancel"}
              </button>
              <button
                type="submit"
                disabled={busy === "activate" || mfaCode.length !== 6}
                className={cx(accountBtnPrimaryClass, "flex-1")}
              >
                {busy === "activate" ? (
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
