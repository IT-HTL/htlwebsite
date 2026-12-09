/**
 * Nueva contraseña tras clic en el enlace de recuperación (sesión recovery).
 */

"use client";

import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import {
  accountBtnPrimaryClass,
  accountCardClass,
  accountInputClass,
  accountLabelClass,
  accountMutedClass,
  accountSectionTitleClass,
} from "@/components/account/account-styles";
import { useAuth } from "@/contexts/auth-context";
import { useLanguage } from "@/contexts/language-context";
import {
  PASSWORD_MIN_LENGTH,
  passwordPolicyHint,
  validatePasswordPolicy,
} from "@/lib/password-policy";
import { reportSecurityAudit } from "@/lib/security-audit";
import { createClient, isSupabaseBrowserReady } from "@/lib/supabase/client";

export function ResetPasswordForm() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const router = useRouter();
  const { notifyPasswordChanged, signOut } = useAuth();
  const configured = isSupabaseBrowserReady();
  const [ready, setReady] = useState(false);
  const [noSession, setNoSession] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!configured) return;
    const supabase = createClient();
    if (!supabase) return;

    let mounted = true;

    void supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      if (data.session) {
        setReady(true);
      } else {
        setNoSession(true);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || session) {
        setReady(true);
        setNoSession(false);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [configured]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password !== confirm) {
      setError(
        L === "es"
          ? "Las contraseñas no coinciden."
          : "Passwords do not match.",
      );
      return;
    }
    const policy = validatePasswordPolicy(password);
    if (!policy.ok) {
      setError(L === "es" ? policy.messageEs : policy.messageEn);
      return;
    }
    const supabase = createClient();
    if (!supabase) return;
    setBusy(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({
        password,
      });
      if (updateError) throw updateError;
      notifyPasswordChanged();
      reportSecurityAudit("password_changed", { source: "recovery" });
      setDone(true);
      await signOut("local");
      setTimeout(() => router.push("/cuenta/login?reset=1"), 1200);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
    } finally {
      setBusy(false);
    }
  }

  if (!configured) {
    return (
      <div className={accountCardClass}>
        <p className={accountMutedClass}>
          {L === "es"
            ? "El sistema de cuentas aún no está configurado."
            : "Accounts are not configured yet."}
        </p>
      </div>
    );
  }

  if (noSession && !ready) {
    return (
      <div className={accountCardClass}>
        <h1 className={accountSectionTitleClass}>
          {L === "es" ? "Enlace no válido o expirado" : "Invalid or expired link"}
        </h1>
        <p className={`mt-2 ${accountMutedClass}`}>
          {L === "es"
            ? "Solicita un nuevo enlace de recuperación."
            : "Request a new recovery link."}
        </p>
        <p className={`mt-6 text-center ${accountMutedClass}`}>
          <Link
            href="/cuenta/recuperar"
            className="font-semibold text-accent-glow hover:text-accent"
          >
            {L === "es" ? "Recuperar contraseña" : "Reset password"}
          </Link>
        </p>
      </div>
    );
  }

  if (!ready) {
    return (
      <div className={accountCardClass}>
        <p className={`flex items-center gap-2 ${accountMutedClass}`}>
          <Loader2 className="h-4 w-4 animate-spin" />
          {L === "es" ? "Validando enlace…" : "Validating link…"}
        </p>
      </div>
    );
  }

  if (done) {
    return (
      <div className={accountCardClass}>
        <h1 className={accountSectionTitleClass}>
          {L === "es" ? "Contraseña actualizada" : "Password updated"}
        </h1>
        <p className="mt-3 text-sm text-success">
          {L === "es"
            ? "Ya puedes iniciar sesión con tu nueva contraseña."
            : "You can sign in with your new password."}
        </p>
      </div>
    );
  }

  return (
    <div className={accountCardClass}>
      <h1 className={accountSectionTitleClass}>
        {L === "es" ? "Nueva contraseña" : "New password"}
      </h1>
      <p className={`mt-2 ${accountMutedClass}`}>
        {L === "es"
          ? "Elige una contraseña segura para tu cuenta HTL."
          : "Choose a strong password for your HTL account."}
      </p>
      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div>
          <label className={accountLabelClass}>
            {L === "es" ? "Nueva contraseña" : "New password"}
          </label>
          <input
            type="password"
            required
            minLength={PASSWORD_MIN_LENGTH}
            autoComplete="new-password"
            className={accountInputClass}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <div>
          <label className={accountLabelClass}>
            {L === "es" ? "Confirmar contraseña" : "Confirm password"}
          </label>
          <input
            type="password"
            required
            minLength={PASSWORD_MIN_LENGTH}
            autoComplete="new-password"
            className={accountInputClass}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
        </div>
        <p className={`text-xs ${accountMutedClass}`}>{passwordPolicyHint(L)}</p>
        {error && (
          <p className="rounded-xl border border-ember/30 bg-ember/10 px-3 py-2 text-sm text-ember">
            {error}
          </p>
        )}
        <button type="submit" className={`${accountBtnPrimaryClass} w-full`} disabled={busy}>
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          {L === "es" ? "Guardar contraseña" : "Save password"}
        </button>
      </form>
    </div>
  );
}
