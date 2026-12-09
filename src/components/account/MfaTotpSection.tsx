/**
 * MFA TOTP opcional — enrolar / verificar / desactivar (panel Seguridad).
 */

"use client";

import { Loader2, ShieldCheck } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import {
  accountBtnGhostClass,
  accountBtnPrimaryClass,
  accountInputClass,
  accountLabelClass,
} from "@/components/account/account-styles";
import {
  PanelBanner,
  PanelSoftBlock,
  PanelStatusDot,
} from "@/components/account/PanelUI";
import { useLanguage } from "@/contexts/language-context";
import { reportSecurityAudit } from "@/lib/security-audit";
import { createClient } from "@/lib/supabase/client";

type Factor = { id: string; friendly_name?: string; status: string };

export function MfaTotpSection() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const [factors, setFactors] = useState<Factor[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [enrollId, setEnrollId] = useState<string | null>(null);
  const [qr, setQr] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [unenrollCode, setUnenrollCode] = useState("");

  const load = useCallback(async () => {
    const supabase = createClient();
    if (!supabase) return;
    const { data, error } = await supabase.auth.mfa.listFactors();
    if (error) {
      setErr(error.message);
      return;
    }
    const verified = (data?.totp ?? []).filter((f) => f.status === "verified");
    setFactors(
      verified.map((f) => ({
        id: f.id,
        friendly_name: f.friendly_name ?? undefined,
        status: f.status,
      })),
    );
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function startEnroll() {
    setErr(null);
    setMsg(null);
    const supabase = createClient();
    if (!supabase) return;
    setBusy(true);
    try {
      const { data, error } = await supabase.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: "HTL Electronics",
      });
      if (error) throw error;
      setEnrollId(data.id);
      setQr(data.totp.qr_code);
      setSecret(data.totp.secret);
      setCode("");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Error");
    } finally {
      setBusy(false);
    }
  }

  async function confirmEnroll(e: React.FormEvent) {
    e.preventDefault();
    if (!enrollId) return;
    setErr(null);
    setMsg(null);
    const supabase = createClient();
    if (!supabase) return;
    setBusy(true);
    try {
      const challenge = await supabase.auth.mfa.challenge({ factorId: enrollId });
      if (challenge.error) throw challenge.error;
      const verified = await supabase.auth.mfa.verify({
        factorId: enrollId,
        challengeId: challenge.data.id,
        code: code.trim(),
      });
      if (verified.error) throw verified.error;
      setEnrollId(null);
      setQr(null);
      setSecret(null);
      setCode("");
      reportSecurityAudit("mfa_enabled");
      setMsg(
        L === "es"
          ? "Autenticación en dos pasos activada."
          : "Two-factor authentication enabled.",
      );
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Error");
    } finally {
      setBusy(false);
    }
  }

  async function removeFactor(factorId: string) {
    setErr(null);
    setMsg(null);
    const supabase = createClient();
    if (!supabase) return;
    setBusy(true);
    try {
      // Requiere AAL2 si ya hay MFA; pedir código TOTP reciente vía challenge
      if (unenrollCode.trim()) {
        const challenge = await supabase.auth.mfa.challenge({ factorId });
        if (challenge.error) throw challenge.error;
        const verified = await supabase.auth.mfa.verify({
          factorId,
          challengeId: challenge.data.id,
          code: unenrollCode.trim(),
        });
        if (verified.error) throw verified.error;
      }
      const { error } = await supabase.auth.mfa.unenroll({ factorId });
      if (error) throw error;
      setUnenrollCode("");
      reportSecurityAudit("mfa_disabled");
      setMsg(
        L === "es"
          ? "Autenticación en dos pasos desactivada."
          : "Two-factor authentication disabled.",
      );
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Error");
    } finally {
      setBusy(false);
    }
  }

  const hasMfa = factors.length > 0;

  return (
    <PanelSoftBlock>
      <div className="flex items-start gap-2">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent-glow" />
        <div>
          <p className="text-sm font-semibold text-frost">
            {L === "es"
              ? "Autenticación en dos pasos (opcional)"
              : "Two-factor authentication (optional)"}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-steel">
            {L === "es"
              ? "Usa Google Authenticator, Authy u otra app TOTP. En el futuro podrá ser obligatorio para cuentas internas."
              : "Use Google Authenticator, Authy, or another TOTP app. May become required for internal accounts later."}
          </p>
        </div>
      </div>

      {hasMfa ? (
        <div className="space-y-2">
          <PanelStatusDot
            active
            label={L === "es" ? "Activado" : "Enabled"}
          />
          <div>
            <label className={accountLabelClass}>
              {L === "es"
                ? "Código de la app para desactivar"
                : "Authenticator code to disable"}
            </label>
            <input
              className={accountInputClass}
              inputMode="numeric"
              autoComplete="one-time-code"
              value={unenrollCode}
              onChange={(e) => setUnenrollCode(e.target.value)}
              placeholder="000000"
            />
          </div>
          {factors.map((f) => (
            <button
              key={f.id}
              type="button"
              className={accountBtnGhostClass}
              disabled={busy || unenrollCode.trim().length < 6}
              onClick={() => void removeFactor(f.id)}
            >
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              {L === "es" ? "Desactivar 2FA" : "Disable 2FA"}
            </button>
          ))}
        </div>
      ) : enrollId && qr ? (
        <form onSubmit={confirmEnroll} className="space-y-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={qr}
            alt="QR TOTP"
            className="mx-auto h-40 w-40 rounded-lg bg-white p-2"
          />
          {secret && (
            <p className="break-all text-center text-xs text-steel">
              {L === "es" ? "Clave manual: " : "Manual key: "}
              <code className="text-frost">{secret}</code>
            </p>
          )}
          <div>
            <label className={accountLabelClass}>
              {L === "es" ? "Código de 6 dígitos" : "6-digit code"}
            </label>
            <input
              className={accountInputClass}
              required
              inputMode="numeric"
              autoComplete="one-time-code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="000000"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              className={accountBtnPrimaryClass}
              disabled={busy}
            >
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              {L === "es" ? "Confirmar y activar" : "Confirm and enable"}
            </button>
            <button
              type="button"
              className={accountBtnGhostClass}
              disabled={busy}
              onClick={() => {
                setEnrollId(null);
                setQr(null);
                setSecret(null);
              }}
            >
              {L === "es" ? "Cancelar" : "Cancel"}
            </button>
          </div>
        </form>
      ) : (
        <button
          type="button"
          className={accountBtnPrimaryClass}
          disabled={busy}
          onClick={() => void startEnroll()}
        >
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          {L === "es" ? "Activar 2FA" : "Enable 2FA"}
        </button>
      )}

      {msg ? <PanelBanner tone="ok">{msg}</PanelBanner> : null}
      {err ? <PanelBanner tone="error">{err}</PanelBanner> : null}
    </PanelSoftBlock>
  );
}
