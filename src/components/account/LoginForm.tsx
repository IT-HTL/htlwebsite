/**
 * Formulario de inicio de sesión (email/contraseña + OAuth Google/Outlook + MFA).
 */

"use client";

import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import {
  accountBtnGhostClass,
  accountBtnPrimaryClass,
  accountCardClass,
  accountInputClass,
  accountLabelClass,
  accountMutedClass,
  accountSectionTitleClass,
} from "@/components/account/account-styles";
import { OAuthProviderButtons } from "@/components/account/OAuthProviderButtons";
import {
  isTurnstileConfigured,
  TurnstileField,
} from "@/components/account/TurnstileField";
import {
  clearAuthEnterPending,
  useAuth,
} from "@/contexts/auth-context";
import { useLanguage } from "@/contexts/language-context";
import { mapLoginError } from "@/lib/auth-errors";
import { authEnterCopy } from "@/lib/auth-transition-copy";
import { reportSecurityAudit } from "@/lib/security-audit";
import {
  readAuthNextCookie,
  rememberAuthNext,
  safeInternalNext,
} from "@/lib/safe-next-path";
import { getAuthCallbackUrl } from "@/lib/auth-urls";
import { fetchProfile } from "@/lib/account-service";
import { isStaffUser } from "@/lib/staff-role";
import { createClient } from "@/lib/supabase/client";
import { isProfileComplete } from "@/types/user-management";

export function LoginForm() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const {
    configured,
    signIn,
    verifyMfa,
    beginAuthEnter,
    endAuthTransition,
    cancelAuthTransition,
  } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mfaCode, setMfaCode] = useState("");
  const [mfaStep, setMfaStep] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [resendBusy, setResendBusy] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const captchaRequired = isTurnstileConfigured();

  useEffect(() => {
    const err = searchParams.get("error");
    if (err === "oauth" || err === "confirm") {
      clearAuthEnterPending();
      cancelAuthTransition();
      const detail = searchParams.get("detail");
      setError(
        detail ||
          (L === "es"
            ? "No se pudo completar el acceso con Google/Outlook. Intenta de nuevo o usa email y contraseña."
            : "Could not complete Google/Outlook sign-in. Try again or use email and password."),
      );
      return;
    }
    if (searchParams.get("reset") === "1") {
      setInfo(
        L === "es"
          ? "Contraseña actualizada. Ya puedes iniciar sesión."
          : "Password updated. You can sign in now.",
      );
    }
  }, [searchParams, L, cancelAuthTransition]);

  const t = {
    title: { es: "Iniciar sesión", en: "Sign in" },
    subtitle: {
      es: "Accede a tu panel de cliente HTL.",
      en: "Access your HTL customer panel.",
    },
    email: { es: "Correo electrónico", en: "Email" },
    password: { es: "Contraseña", en: "Password" },
    submit: { es: "Entrar", en: "Sign in" },
    or: { es: "o con tu correo HTL", en: "or with your HTL email" },
    oauthLabel: {
      es: "Continuar con Google u Outlook",
      en: "Continue with Google or Outlook",
    },
    noAccount: { es: "¿No tienes cuenta?", en: "No account yet?" },
    register: { es: "Regístrate", en: "Register" },
    resend: {
      es: "Reenviar correo de confirmación",
      en: "Resend confirmation email",
    },
    resendOk: {
      es: "Si el correo existe y aún no está confirmado, te enviamos un nuevo enlace. Revisa bandeja y spam.",
      en: "If the account exists and is unconfirmed, we sent a new link. Check inbox and spam.",
    },
    resendNeedEmail: {
      es: "Escribe tu correo arriba para reenviar la confirmación.",
      en: "Enter your email above to resend confirmation.",
    },
    notConfigured: {
      es: "El sistema de cuentas aún no está configurado. Contacta a HTL.",
      en: "Accounts are not configured yet. Contact HTL.",
    },
    captchaRequired: {
      es: "Completa la verificación anti-bots antes de continuar.",
      en: "Complete the bot check before continuing.",
    },
    mfaTitle: {
      es: "Código de autenticación",
      en: "Authentication code",
    },
    mfaHint: {
      es: "Abre tu app de autenticación e ingresa el código de 6 dígitos.",
      en: "Open your authenticator app and enter the 6-digit code.",
    },
    mfaSubmit: { es: "Verificar", en: "Verify" },
    mfaBack: { es: "Volver", en: "Back" },
    forgot: { es: "¿Olvidaste tu contraseña?", en: "Forgot your password?" },
  };

  function continueHref() {
    return safeInternalNext(searchParams.get("next")) ?? readAuthNextCookie();
  }

  const registerHref = (() => {
    const query = new URLSearchParams();
    const next = safeInternalNext(searchParams.get("next"));
    if (next) query.set("next", next);
    if (searchParams.get("from") === "quote") query.set("from", "quote");
    const value = query.toString();
    return value ? `/cuenta/registro?${value}` : "/cuenta/registro";
  })();

  async function afterAuthOk() {
    const supabase = createClient();
    const authUser = (await supabase?.auth.getUser())?.data.user ?? null;
    const next = continueHref();
    rememberAuthNext(null);
    if (authUser && isStaffUser(authUser)) {
      const target = next?.startsWith("/admin/htl") ? next : "/admin/htl";
      router.push(target);
      return;
    }
    const uid = authUser?.id;
    if (supabase && uid) {
      const p = await fetchProfile(supabase, uid);
      if (!isProfileComplete(p)) {
        router.push(
          next
            ? `/cuenta/completar-registro?next=${encodeURIComponent(next)}`
            : "/cuenta/completar-registro",
        );
        return;
      }
      router.push(next ?? "/");
      return;
    }
    router.push(next ?? "/");
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    if (captchaRequired && !captchaToken) {
      setError(t.captchaRequired[L]);
      return;
    }
    setBusy(true);
    beginAuthEnter(authEnterCopy(L));
    try {
      const result = await signIn(
        email.trim(),
        password,
        captchaToken ?? undefined,
      );
      if (result.mfaRequired) {
        cancelAuthTransition();
        setMfaStep(true);
        setMfaCode("");
        return;
      }
      reportSecurityAudit("login_success", { method: "password" });
      await afterAuthOk();
      await endAuthTransition();
    } catch (err) {
      cancelAuthTransition();
      reportSecurityAudit("login_failed", {
        email: email.trim(),
        method: "password",
      });
      setError(mapLoginError(err, L));
    } finally {
      setBusy(false);
    }
  }

  async function onMfaSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    beginAuthEnter(authEnterCopy(L));
    try {
      await verifyMfa(mfaCode);
      reportSecurityAudit("login_success", { method: "password_mfa" });
      await afterAuthOk();
      await endAuthTransition();
    } catch (err) {
      cancelAuthTransition();
      reportSecurityAudit("login_failed", { method: "mfa" });
      setError(
        err instanceof Error
          ? err.message
          : L === "es"
            ? "Código inválido."
            : "Invalid code.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function onResendConfirmation() {
    setError(null);
    setInfo(null);
    const target = email.trim();
    if (!target) {
      setError(t.resendNeedEmail[L]);
      return;
    }
    if (captchaRequired && !captchaToken) {
      setError(t.captchaRequired[L]);
      return;
    }
    setResendBusy(true);
    try {
      const supabase = createClient();
      if (!supabase) throw new Error("Supabase no configurado");
      const { error: resendError } = await supabase.auth.resend({
        type: "signup",
        email: target,
        options: {
          emailRedirectTo: getAuthCallbackUrl(),
          ...(captchaToken ? { captchaToken } : {}),
        },
      });
      if (resendError) throw resendError;
      setInfo(t.resendOk[L]);
    } catch {
      // Anti-enumeración: mismo mensaje de éxito genérico
      setInfo(t.resendOk[L]);
    } finally {
      setResendBusy(false);
    }
  }

  if (!configured) {
    return (
      <div className={accountCardClass}>
        <h1 className={accountSectionTitleClass}>{t.title[L]}</h1>
        <p className={`mt-2 ${accountMutedClass}`}>{t.notConfigured[L]}</p>
        <p className={`mt-6 text-center ${accountMutedClass}`}>
          {t.noAccount[L]}{" "}
          <Link href={registerHref} className="font-semibold text-accent-glow hover:text-accent">
            {t.register[L]}
          </Link>
        </p>
      </div>
    );
  }

  if (mfaStep) {
    return (
      <div className={accountCardClass}>
        <h1 className={accountSectionTitleClass}>{t.mfaTitle[L]}</h1>
        <p className={`mt-2 ${accountMutedClass}`}>{t.mfaHint[L]}</p>
        <form onSubmit={onMfaSubmit} className="mt-6 space-y-4">
          <div>
            <label className={accountLabelClass} htmlFor="mfa-code">
              {t.mfaTitle[L]}
            </label>
            <input
              id="mfa-code"
              inputMode="numeric"
              autoComplete="one-time-code"
              required
              className={accountInputClass}
              value={mfaCode}
              onChange={(e) => setMfaCode(e.target.value)}
              placeholder="000000"
            />
          </div>
          {error && (
            <p className="rounded-xl border border-ember/30 bg-ember/10 px-3 py-2 text-sm text-ember">
              {error}
            </p>
          )}
          <button type="submit" className={`${accountBtnPrimaryClass} w-full`} disabled={busy}>
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            {t.mfaSubmit[L]}
          </button>
          <button
            type="button"
            className={`${accountBtnGhostClass} w-full`}
            disabled={busy}
            onClick={() => {
              setMfaStep(false);
              setError(null);
            }}
          >
            {t.mfaBack[L]}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className={accountCardClass}>
      <h1 className={accountSectionTitleClass}>{t.title[L]}</h1>
      <p className={`mt-2 ${accountMutedClass}`}>{t.subtitle[L]}</p>
      {searchParams.get("from") === "quote" ? (
        <p className="mt-4 rounded-xl border border-accent/30 bg-accent/[0.08] px-3.5 py-3 text-sm leading-relaxed text-frost">
          {L === "es"
            ? "Tu lista ya quedó guardada. Entra o crea tu cuenta para seguir la orden: envío, facturación y la cotización se apoyan en esos datos."
            : "Your list is saved. Sign in or create your account to continue the order: shipping, invoicing, and the quote rely on those details."}
        </p>
      ) : null}

      <OAuthProviderButtons className="mt-6" label={t.oauthLabel[L]} />

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-onSurface/10" />
        <span className="text-xs uppercase tracking-wider text-steel">{t.or[L]}</span>
        <div className="h-px flex-1 bg-onSurface/10" />
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className={accountLabelClass} htmlFor="login-email">
            {t.email[L]}
          </label>
          <input
            id="login-email"
            type="email"
            required
            autoComplete="email"
            className={accountInputClass}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div>
          <label className={accountLabelClass} htmlFor="login-password">
            {t.password[L]}
          </label>
          <input
            id="login-password"
            type="password"
            required
            autoComplete="current-password"
            className={accountInputClass}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <p className="mt-2 text-right">
            <Link
              href="/cuenta/recuperar"
              className="text-xs font-semibold text-accent-glow hover:text-accent"
            >
              {t.forgot[L]}
            </Link>
          </p>
        </div>
        <TurnstileField className="flex justify-center" onToken={setCaptchaToken} />
        {error && (
          <p className="rounded-xl border border-ember/30 bg-ember/10 px-3 py-2 text-sm text-ember">
            {error}
          </p>
        )}
        {info && (
          <p className="rounded-xl border border-success/30 bg-success/10 px-3 py-2 text-sm text-success">
            {info}
          </p>
        )}
        <button type="submit" className={`${accountBtnPrimaryClass} w-full`} disabled={busy}>
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          {t.submit[L]}
        </button>
        <button
          type="button"
          className={`${accountBtnGhostClass} w-full`}
          onClick={() => void onResendConfirmation()}
          disabled={resendBusy}
        >
          {resendBusy && <Loader2 className="h-4 w-4 animate-spin" />}
          {t.resend[L]}
        </button>
      </form>

      <p className={`mt-6 text-center ${accountMutedClass}`}>
        {t.noAccount[L]}{" "}
        <Link href={registerHref} className="font-semibold text-accent-glow hover:text-accent">
          {t.register[L]}
        </Link>
      </p>
    </div>
  );
}
