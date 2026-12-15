/**
 * Gate de la consola staff `/admin/htl`.
 * Requiere sesión + rol ops/admin + MFA al entrar (y cada 4 h dentro).
 */

"use client";

import { Loader2, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  accountBtnPrimaryClass,
  accountInputClass,
  accountLabelClass,
} from "@/components/account/account-styles";
import { useAuth } from "@/contexts/auth-context";
import { useLanguage } from "@/contexts/language-context";
import {
  authUserMissingMessage,
  isAuthUserMissingError,
} from "@/lib/auth-session-errors";
import { reportSecurityAudit } from "@/lib/security-audit";
import {
  clearConsoleUnlock,
  isConsoleUnlockValid,
  isStaffMfaFresh,
  markConsoleUnlocked,
  SESSION_IDLE_CHECK_MS,
  STAFF_CONSOLE_MFA_GRACE_MS,
} from "@/lib/staff-session-policy";
import { createClient } from "@/lib/supabase/client";

type GatePhase =
  | "loading"
  | "enroll"
  | "verify"
  | "ready";

export function StaffConsoleGate({ children }: { children: ReactNode }) {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const router = useRouter();
  const { configured, loading, user, isStaff, verifyMfa, signOut } = useAuth();
  const [phase, setPhase] = useState<GatePhase>("loading");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [enrollId, setEnrollId] = useState<string | null>(null);
  const [qr, setQr] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [unlockedOnce, setUnlockedOnce] = useState(false);

  const recoverInvalidSession = useCallback(async () => {
    clearConsoleUnlock();
    setError(authUserMissingMessage(L));
    try {
      await signOut("local");
    } catch {
      // signOut remoto puede fallar si el usuario ya no existe; local limpia cookies.
    }
    router.replace("/cuenta/login?next=/admin/htl&reason=session_invalid");
  }, [L, router, signOut]);

  const evaluate = useCallback(async () => {
    if (!configured) {
      setPhase("loading");
      return;
    }
    if (loading) {
      setPhase("loading");
      return;
    }
    if (!user) {
      router.replace("/cuenta/login?next=/admin/htl");
      return;
    }
    if (!isStaff) {
      router.replace("/");
      return;
    }

    const supabase = createClient();
    if (!supabase) {
      router.replace("/");
      return;
    }

    try {
      const { data: factors, error: listError } =
        await supabase.auth.mfa.listFactors();
      if (listError) throw listError;
      const verified = (factors?.totp ?? []).filter(
        (f) => f.status === "verified",
      );

      if (verified.length === 0) {
        setPhase("enroll");
        return;
      }

      if (isConsoleUnlockValid()) {
        setUnlockedOnce(true);
        setPhase("ready");
        return;
      }

      const { data: aal, error: aalError } =
        await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (aalError) throw aalError;

      // Login acaba de pedir TOTP: no reutilizar el mismo código 30 s después.
      if (
        aal.currentLevel === "aal2" &&
        isStaffMfaFresh(aal.currentAuthenticationMethods, STAFF_CONSOLE_MFA_GRACE_MS)
      ) {
        markConsoleUnlocked();
        setUnlockedOnce(true);
        setPhase("ready");
        return;
      }

      setPhase("verify");
    } catch (e) {
      if (isAuthUserMissingError(e)) {
        await recoverInvalidSession();
        return;
      }
      setError(e instanceof Error ? e.message : "Error");
      setPhase("verify");
    }
  }, [configured, loading, user, isStaff, router, recoverInvalidSession]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void evaluate();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [evaluate]);

  useEffect(() => {
    return () => {
      clearConsoleUnlock();
    };
  }, []);

  useEffect(() => {
    if (phase !== "ready") return;
    const timer = window.setInterval(() => {
      if (!isConsoleUnlockValid()) {
        setPhase("verify");
      }
    }, SESSION_IDLE_CHECK_MS);
    return () => window.clearInterval(timer);
  }, [phase]);

  async function startEnroll() {
    setError(null);
    const supabase = createClient();
    if (!supabase) return;
    setBusy(true);
    try {
      const { data, error: enrollError } = await supabase.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: "HTL Staff",
      });
      if (enrollError) throw enrollError;
      setEnrollId(data.id);
      setQr(data.totp.qr_code);
      setSecret(data.totp.secret);
      setCode("");
    } catch (e) {
      if (isAuthUserMissingError(e)) {
        await recoverInvalidSession();
        return;
      }
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setBusy(false);
    }
  }

  async function confirmEnroll(e: React.FormEvent) {
    e.preventDefault();
    if (!enrollId) return;
    setError(null);
    const supabase = createClient();
    if (!supabase) return;
    setBusy(true);
    try {
      const challenge = await supabase.auth.mfa.challenge({
        factorId: enrollId,
      });
      if (challenge.error) throw challenge.error;
      const verified = await supabase.auth.mfa.verify({
        factorId: enrollId,
        challengeId: challenge.data.id,
        code: code.trim(),
      });
      if (verified.error) throw verified.error;
      reportSecurityAudit("mfa_enabled", { source: "staff_console" });
      setEnrollId(null);
      setQr(null);
      setSecret(null);
      setCode("");
      markConsoleUnlocked();
      setUnlockedOnce(true);
      setPhase("ready");
    } catch (err) {
      if (isAuthUserMissingError(err)) {
        await recoverInvalidSession();
        return;
      }
      setError(err instanceof Error ? err.message : "Error");
    } finally {
      setBusy(false);
    }
  }

  async function onVerify(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await verifyMfa(code, { notifySignIn: false });
      setCode("");
      markConsoleUnlocked();
      setUnlockedOnce(true);
      setPhase("ready");
    } catch (err) {
      if (isAuthUserMissingError(err)) {
        await recoverInvalidSession();
        return;
      }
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

  if (phase === "loading") {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-void">
        <Loader2 className="h-7 w-7 animate-spin text-accent-glow" />
      </div>
    );
  }

  const rechallenge = phase === "verify" && unlockedOnce;
  const showVerifyCard = phase === "verify" || phase === "enroll";
  const keepWorkspace = phase === "ready" || rechallenge;

  const verifyHint = rechallenge
    ? L === "es"
      ? "Han pasado 4 horas. Ingresa un código MFA nuevo para seguir en la consola."
      : "Four hours have passed. Enter a new MFA code to stay in the console."
    : L === "es"
      ? "Por seguridad, la consola pide un código cada vez que entras. Ingresa el de 6 dígitos de tu app de autenticación."
      : "For security, the console asks for a code every time you enter. Enter the 6-digit code from your authenticator app.";

  const verifyCard = showVerifyCard ? (
    <div className="relative w-full max-w-md rounded-2xl border border-onSurface/10 bg-graphite/80 p-5 shadow-glass backdrop-blur-xl sm:p-6">
      <div className="flex items-start gap-3">
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent-glow">
          <ShieldCheck className="h-5 w-5" />
        </span>
        <div>
          <h1 className="font-display text-xl font-semibold text-heading">
            {phase === "enroll"
              ? L === "es"
                ? "Activa MFA de staff"
                : "Enable staff MFA"
              : L === "es"
                ? "Verificación MFA"
                : "MFA verification"}
          </h1>
          <p className="mt-1 text-sm leading-relaxed text-steel">
            {phase === "enroll"
              ? L === "es"
                ? "La consola HTL exige autenticación en dos pasos (TOTP). Abre Google Authenticator, Authy o Microsoft Authenticator y usa «Añadir cuenta» / escanear QR (no uses la cámara normal del teléfono)."
                : "The HTL console requires two-factor authentication (TOTP). Open Google Authenticator, Authy, or Microsoft Authenticator and use Add account / scan QR (do not use your phone’s regular camera)."
              : verifyHint}
          </p>
        </div>
      </div>

      {phase === "enroll" && !qr ? (
        <button
          type="button"
          className={`${accountBtnPrimaryClass} mt-6 w-full`}
          disabled={busy}
          onClick={() => void startEnroll()}
        >
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          {L === "es" ? "Empezar enrolamiento" : "Start enrollment"}
        </button>
      ) : null}

      {phase === "enroll" && qr ? (
        <form onSubmit={confirmEnroll} className="mt-6 space-y-4">
          <ol className="list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-steel">
            <li>
              {L === "es"
                ? "Instala Google Authenticator, Microsoft Authenticator o Authy."
                : "Install Google Authenticator, Microsoft Authenticator, or Authy."}
            </li>
            <li>
              {L === "es"
                ? "En la app: «+» / Añadir cuenta → Escanear código QR."
                : "In the app: “+” / Add account → Scan QR code."}
            </li>
            <li>
              {L === "es"
                ? "Si no escanea, elige «Introducir clave» y pega la clave manual de abajo."
                : "If scanning fails, choose Enter a setup key and paste the manual key below."}
            </li>
            <li>
              {L === "es"
                ? "Escribe aquí el código de 6 dígitos que cambia cada 30 s."
                : "Enter the 6-digit code that refreshes every 30 seconds."}
            </li>
          </ol>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={qr}
            alt="QR TOTP"
            className="mx-auto h-40 w-40 rounded-lg bg-white p-2"
          />
          {secret ? (
            <p className="break-all text-center text-xs text-steel">
              {L === "es" ? "Clave manual: " : "Manual key: "}
              <code className="text-frost">{secret}</code>
            </p>
          ) : null}
          <div>
            <label className={accountLabelClass} htmlFor="staff-enroll-code">
              {L === "es" ? "Código de 6 dígitos" : "6-digit code"}
            </label>
            <input
              id="staff-enroll-code"
              className={accountInputClass}
              required
              inputMode="numeric"
              autoComplete="one-time-code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="000000"
            />
          </div>
          <button
            type="submit"
            className={`${accountBtnPrimaryClass} w-full`}
            disabled={busy}
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            {L === "es" ? "Confirmar y continuar" : "Confirm and continue"}
          </button>
        </form>
      ) : null}

      {phase === "verify" ? (
        <form onSubmit={onVerify} className="mt-6 space-y-4">
          <div>
            <label className={accountLabelClass} htmlFor="staff-verify-code">
              {L === "es" ? "Código de autenticación" : "Authentication code"}
            </label>
            <input
              id="staff-verify-code"
              className={accountInputClass}
              required
              inputMode="numeric"
              autoComplete="one-time-code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="000000"
            />
          </div>
          <button
            type="submit"
            className={`${accountBtnPrimaryClass} w-full`}
            disabled={busy}
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            {L === "es" ? "Verificar" : "Verify"}
          </button>
        </form>
      ) : null}

      {error ? (
        <p className="mt-4 rounded-xl border border-ember/30 bg-ember/10 px-3 py-2 text-sm text-ember">
          {error}
        </p>
      ) : null}
    </div>
  ) : null;

  return (
    <>
      {keepWorkspace ? children : null}
      {showVerifyCard ? (
        <div
          className={
            rechallenge
              ? "fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-void/80 px-4 py-10 backdrop-blur-sm"
              : "relative flex min-h-[100dvh] items-center justify-center overflow-hidden bg-void px-4 py-10"
          }
        >
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgb(var(--accent-rgb)/0.14),transparent_55%)]"
            aria-hidden
          />
          {verifyCard}
        </div>
      ) : null}
    </>
  );
}