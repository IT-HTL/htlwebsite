/**
 * Solicitud de enlace para restablecer contraseña (anti-enumeración).
 */

"use client";

import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import {
  accountBtnPrimaryClass,
  accountCardClass,
  accountInputClass,
  accountLabelClass,
  accountMutedClass,
  accountSectionTitleClass,
} from "@/components/account/account-styles";
import {
  isTurnstileConfigured,
  TurnstileField,
} from "@/components/account/TurnstileField";
import { useLanguage } from "@/contexts/language-context";
import { getPasswordRecoveryRedirectUrl } from "@/lib/auth-urls";
import { reportSecurityAudit } from "@/lib/security-audit";
import { createClient, isSupabaseBrowserReady } from "@/lib/supabase/client";

export function ForgotPasswordForm() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const configured = isSupabaseBrowserReady();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const captchaRequired = isTurnstileConfigured();

  const t = {
    title: { es: "Recuperar contraseña", en: "Reset password" },
    subtitle: {
      es: "Te enviaremos un enlace para crear una nueva contraseña.",
      en: "We will email you a link to set a new password.",
    },
    email: { es: "Correo electrónico", en: "Email" },
    submit: { es: "Enviar enlace", en: "Send link" },
    sent: {
      es: "Si existe una cuenta con ese correo, enviamos un enlace de recuperación. Revisa bandeja y spam.",
      en: "If an account exists for that email, we sent a recovery link. Check inbox and spam.",
    },
    back: { es: "Volver a iniciar sesión", en: "Back to sign in" },
    captcha: {
      es: "Completa la verificación anti-bots antes de continuar.",
      en: "Complete the bot check before continuing.",
    },
    notConfigured: {
      es: "El sistema de cuentas aún no está configurado.",
      en: "Accounts are not configured yet.",
    },
  };

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (captchaRequired && !captchaToken) {
      setError(t.captcha[L]);
      return;
    }
    const supabase = createClient();
    if (!supabase) {
      setError(t.notConfigured[L]);
      return;
    }
    setBusy(true);
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        {
          redirectTo: getPasswordRecoveryRedirectUrl(),
          ...(captchaToken ? { captchaToken } : {}),
        },
      );
      if (resetError) throw resetError;
      reportSecurityAudit("password_recovery_requested", {
        email: email.trim(),
      });
      setSent(true);
    } catch {
      // Anti-enumeración: mismo resultado aparente (+ audit genérico)
      reportSecurityAudit("password_recovery_requested");
      setSent(true);
    } finally {
      setBusy(false);
    }
  }

  if (!configured) {
    return (
      <div className={accountCardClass}>
        <h1 className={accountSectionTitleClass}>{t.title[L]}</h1>
        <p className={`mt-2 ${accountMutedClass}`}>{t.notConfigured[L]}</p>
      </div>
    );
  }

  if (sent) {
    return (
      <div className={accountCardClass}>
        <h1 className={accountSectionTitleClass}>{t.title[L]}</h1>
        <p className="mt-4 rounded-xl border border-success/30 bg-success/10 px-3 py-2 text-sm text-success">
          {t.sent[L]}
        </p>
        <p className={`mt-6 text-center ${accountMutedClass}`}>
          <Link
            href="/cuenta/login"
            className="font-semibold text-accent-glow hover:text-accent"
          >
            {t.back[L]}
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div className={accountCardClass}>
      <h1 className={accountSectionTitleClass}>{t.title[L]}</h1>
      <p className={`mt-2 ${accountMutedClass}`}>{t.subtitle[L]}</p>
      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div>
          <label className={accountLabelClass} htmlFor="forgot-email">
            {t.email[L]}
          </label>
          <input
            id="forgot-email"
            type="email"
            required
            autoComplete="email"
            className={accountInputClass}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <TurnstileField className="flex justify-center" onToken={setCaptchaToken} />
        {error && (
          <p className="rounded-xl border border-ember/30 bg-ember/10 px-3 py-2 text-sm text-ember">
            {error}
          </p>
        )}
        <button type="submit" className={`${accountBtnPrimaryClass} w-full`} disabled={busy}>
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          {t.submit[L]}
        </button>
      </form>
      <p className={`mt-6 text-center ${accountMutedClass}`}>
        <Link
          href="/cuenta/login"
          className="font-semibold text-accent-glow hover:text-accent"
        >
          {t.back[L]}
        </Link>
      </p>
    </div>
  );
}
