/**
 * Botones OAuth Google / Outlook con logos oficiales (login y registro).
 */

"use client";

import { useState } from "react";

import { accountBtnGhostClass, cx } from "@/components/account/account-styles";
import { useAuth } from "@/contexts/auth-context";
import { useLanguage } from "@/contexts/language-context";
import { authOAuthLeaveCopy } from "@/lib/auth-transition-copy";
import { rememberAuthNext, safeInternalNext } from "@/lib/safe-next-path";

function GoogleLogo({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden>
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function MicrosoftLogo({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden>
      <path fill="#F25022" d="M1 1h10v10H1z" />
      <path fill="#00A4EF" d="M13 1h10v10H13z" />
      <path fill="#7FBA00" d="M1 13h10v10H1z" />
      <path fill="#FFB900" d="M13 13h10v10H13z" />
    </svg>
  );
}

type Props = {
  /** Texto sobre los botones */
  label?: string;
  className?: string;
};

export function OAuthProviderButtons({ label, className }: Props) {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const { signInWithOAuth, beginAuthEnter, cancelAuthTransition } = useAuth();
  const [busy, setBusy] = useState<"google" | "azure" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function start(provider: "google" | "azure") {
    setBusy(provider);
    setError(null);
    beginAuthEnter(authOAuthLeaveCopy(L));
    try {
      const next = safeInternalNext(
        new URLSearchParams(window.location.search).get("next"),
      );
      if (next) rememberAuthNext(next);
      await signInWithOAuth(provider);
    } catch (e) {
      cancelAuthTransition();
      setError(
        e instanceof Error
          ? e.message
          : L === "es"
            ? "No se pudo iniciar el acceso social."
            : "Could not start social sign-in.",
      );
      setBusy(null);
    }
  }

  return (
    <div className={cx("space-y-3", className)}>
      {label ? (
        <p className="text-center text-xs font-semibold uppercase tracking-wider text-steel">
          {label}
        </p>
      ) : null}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <button
          type="button"
          className={cx(accountBtnGhostClass, "justify-center gap-2.5")}
          disabled={busy !== null}
          onClick={() => void start("google")}
        >
          <GoogleLogo className="h-5 w-5 shrink-0" />
          {busy === "google"
            ? L === "es"
              ? "Conectando…"
              : "Connecting…"
            : "Google"}
        </button>
        <button
          type="button"
          className={cx(accountBtnGhostClass, "justify-center gap-2.5")}
          disabled={busy !== null}
          onClick={() => void start("azure")}
        >
          <MicrosoftLogo className="h-5 w-5 shrink-0" />
          {busy === "azure"
            ? L === "es"
              ? "Conectando…"
              : "Connecting…"
            : "Outlook"}
        </button>
      </div>
      {error ? (
        <p className="rounded-xl border border-ember/30 bg-ember/10 px-3 py-2 text-sm text-ember">
          {error}
        </p>
      ) : null}
    </div>
  );
}
