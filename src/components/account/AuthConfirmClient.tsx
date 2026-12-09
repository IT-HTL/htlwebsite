/**
 * Confirma token de email (recovery / signup) solo al pulsar el botón.
 * Evita que Outlook/Gmail consuman el OTP al previsualizar el enlace.
 */

"use client";

import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

import {
  accountBtnPrimaryClass,
  accountCardClass,
  accountMutedClass,
  accountSectionTitleClass,
} from "@/components/account/account-styles";
import { useLanguage } from "@/contexts/language-context";
import { createClient } from "@/lib/supabase/client";
import type { EmailOtpType } from "@supabase/supabase-js";

const ALLOWED_TYPES = new Set<EmailOtpType>([
  "recovery",
  "signup",
  "invite",
  "magiclink",
  "email_change",
]);

export function AuthConfirmClient() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const router = useRouter();
  const searchParams = useSearchParams();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const tokenHash = searchParams.get("token_hash")?.trim() ?? "";
  const typeRaw = (searchParams.get("type")?.trim() ?? "") as EmailOtpType;
  const next =
    searchParams.get("next")?.trim() ||
    (typeRaw === "recovery" ? "/cuenta/reestablecer" : "/");

  const typeOk = ALLOWED_TYPES.has(typeRaw);
  const canContinue = Boolean(tokenHash && typeOk);

  const title = useMemo(() => {
    if (typeRaw === "recovery") {
      return L === "es" ? "Confirmar restablecimiento" : "Confirm password reset";
    }
    return L === "es" ? "Confirmar enlace" : "Confirm link";
  }, [L, typeRaw]);

  async function onContinue() {
    setError(null);
    if (!canContinue) {
      setError(
        L === "es"
          ? "Enlace incompleto o no válido. Solicita uno nuevo."
          : "Incomplete or invalid link. Request a new one.",
      );
      return;
    }
    const supabase = createClient();
    if (!supabase) {
      setError(
        L === "es"
          ? "Supabase no está configurado."
          : "Supabase is not configured.",
      );
      return;
    }
    setBusy(true);
    try {
      const { error: verifyError } = await supabase.auth.verifyOtp({
        token_hash: tokenHash,
        type: typeRaw,
      });
      if (verifyError) throw verifyError;
      router.replace(next.startsWith("/") ? next : "/cuenta/reestablecer");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Error";
      setError(
        /expired|invalid|otp/i.test(msg)
          ? L === "es"
            ? "El enlace ya no es válido o expiró. Solicita uno nuevo desde “Olvidé mi contraseña”."
            : "This link is invalid or expired. Request a new one from “Forgot password”."
          : msg,
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={accountCardClass}>
      <h1 className={accountSectionTitleClass}>{title}</h1>
      <p className={`mt-2 ${accountMutedClass}`}>
        {L === "es"
          ? "Por seguridad, confirma con el botón. Así evitamos que el correo invalide el enlace al escanearlo."
          : "For security, confirm with the button so email scanners do not invalidate the link."}
      </p>

      {!canContinue && (
        <p className="mt-4 rounded-xl border border-ember/30 bg-ember/10 px-3 py-2 text-sm text-ember">
          {L === "es"
            ? "Faltan datos del enlace. Vuelve a solicitar el correo de recuperación."
            : "Link data is missing. Request the recovery email again."}
        </p>
      )}

      {error && (
        <p className="mt-4 rounded-xl border border-ember/30 bg-ember/10 px-3 py-2 text-sm text-ember">
          {error}
        </p>
      )}

      <button
        type="button"
        className={`${accountBtnPrimaryClass} mt-6 w-full`}
        disabled={busy || !canContinue}
        onClick={() => void onContinue()}
      >
        {busy && <Loader2 className="h-4 w-4 animate-spin" />}
        {typeRaw === "recovery"
          ? L === "es"
            ? "Continuar a crear contraseña"
            : "Continue to set password"
          : L === "es"
            ? "Continuar"
            : "Continue"}
      </button>

      <p className={`mt-6 text-center ${accountMutedClass}`}>
        <Link
          href="/cuenta/recuperar"
          className="font-semibold text-accent-glow hover:text-accent"
        >
          {L === "es" ? "Solicitar nuevo enlace" : "Request a new link"}
        </Link>
      </p>
    </div>
  );
}
