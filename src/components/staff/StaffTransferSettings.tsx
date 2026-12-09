"use client";

import { Loader2, ShieldCheck, X } from "lucide-react";
import { useEffect, useId, useState } from "react";

import { useAuth } from "@/contexts/auth-context";
import { useLanguage } from "@/contexts/language-context";

type Settings = {
  clabe: string;
  bankName: string;
  accountHolder: string;
  referenceHint: string;
};

const EMPTY: Settings = {
  clabe: "XXXXXXXXXXXXXXXXXX",
  bankName: "",
  accountHolder: "",
  referenceHint: "",
};

function mfaMessage(code: string | undefined, es: boolean): string {
  if (code === "mfa_invalid" || code === "mfa_code_required") {
    return es ? "Ese código no es válido. Usa el siguiente de tu autenticador." : "That code is not valid. Use the next one from your authenticator.";
  }
  if (code === "mfa_code_reused") {
    return es ? "Ese código ya se usó. Espera el siguiente." : "That code was already used. Wait for the next one.";
  }
  if (code === "mfa_not_enrolled") {
    return es ? "Esta cuenta no tiene MFA activo." : "This account does not have MFA enabled.";
  }
  if (code === "mfa_required") {
    return es ? "La edición venció. Confirma de nuevo con un código MFA." : "The edit session expired. Confirm again with an MFA code.";
  }
  if (code === "invalid_clabe") {
    return es
      ? "La CLABE debe tener 18 dígitos. Mientras no la tengan, déjala en 18 X."
      : "The CLABE must be 18 digits. Until you have it, leave eighteen X characters.";
  }
  return es ? "No se pudieron guardar los datos." : "The details could not be saved.";
}

export function StaffTransferSettings() {
  const { locale } = useLanguage();
  const es = locale !== "en";
  const { isAdmin } = useAuth();
  const titleId = useId();
  const [settings, setSettings] = useState<Settings>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [mfaOpen, setMfaOpen] = useState(false);
  const [mfaCode, setMfaCode] = useState("");
  const [unlocking, setUnlocking] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    void (async () => {
      try {
        const res = await fetch("/api/staff/payment-settings", { cache: "no-store" });
        const data = (await res.json()) as { ok?: boolean; settings?: Settings };
        if (alive && res.ok && data.ok && data.settings) setSettings(data.settings);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!mfaOpen) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape" && !unlocking) setMfaOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mfaOpen, unlocking]);

  const ready = /^\d{18}$/.test(settings.clabe.replace(/\s+/g, ""));

  async function unlock() {
    setUnlocking(true);
    setError(null);
    try {
      const res = await fetch("/api/staff/payment-settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mfaCode }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(mfaMessage(data.error, es));
        setMfaCode("");
        return;
      }
      setMfaOpen(false);
      setMfaCode("");
      setEditing(true);
      setNotice(null);
    } finally {
      setUnlocking(false);
    }
  }

  async function save() {
    setSaving(true);
    setNotice(null);
    setError(null);
    try {
      const res = await fetch("/api/staff/payment-settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; settings?: Settings };
      if (!res.ok || !data.ok) {
        if (data.error === "mfa_required") {
          setEditing(false);
          setMfaOpen(true);
        }
        setError(mfaMessage(data.error, es));
        return;
      }
      if (data.settings) setSettings(data.settings);
      setEditing(false);
      setNotice(es ? "Datos guardados." : "Details saved.");
    } finally {
      setSaving(false);
    }
  }

  const facts = [
    { label: es ? "Beneficiario" : "Account holder", value: settings.accountHolder || "—" },
    { label: es ? "Banco" : "Bank", value: settings.bankName || "—" },
    { label: "CLABE", value: settings.clabe, mono: true },
  ];

  return (
    <section className="rounded-2xl border border-onSurface/10 bg-white p-4 shadow-[0_12px_32px_rgba(15,21,32,0.04)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-base font-semibold text-[#141820]">
          {es ? "Datos para transferencia" : "Transfer details"}
        </h2>
        <span
          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ${
            ready ? "bg-emerald-50 text-emerald-800" : "bg-[#f4f6f8] text-[#3d4654]"
          }`}
        >
          {ready ? (es ? "Lista para cobrar" : "Ready to collect") : es ? "Pendiente" : "Pending"}
        </span>
      </div>

      {loading ? (
        <div className="flex justify-center py-6">
          <Loader2 className="h-5 w-5 animate-spin text-accent" />
        </div>
      ) : (
        <>
          <dl className="mt-3 grid gap-2 sm:grid-cols-3">
            {facts.map((fact) => (
              <div key={fact.label} className="rounded-xl bg-[#f4f6f8] px-3 py-2.5">
                <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#3d4654]">
                  {fact.label}
                </dt>
                <dd
                  className={`mt-1 truncate text-sm font-semibold text-[#141820] ${
                    fact.mono ? "font-mono tracking-wide" : ""
                  }`}
                >
                  {fact.value}
                </dd>
              </div>
            ))}
          </dl>

          {isAdmin && !editing ? (
            <button
              type="button"
              onClick={() => {
                setError(null);
                setMfaCode("");
                setMfaOpen(true);
              }}
              className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full border border-black/10 px-4 text-sm font-semibold text-[#141820] transition hover:border-accent/40"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden />
              {es ? "Cambiar datos" : "Change details"}
            </button>
          ) : null}

          {editing ? (
            <div className="mt-4 grid gap-3 border-t border-black/8 pt-4 sm:grid-cols-2">
              <label className="block text-xs font-semibold text-[#3d4654]">
                {es ? "Beneficiario" : "Account holder"}
                <input
                  value={settings.accountHolder}
                  onChange={(event) =>
                    setSettings((current) => ({ ...current, accountHolder: event.target.value }))
                  }
                  maxLength={120}
                  className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-2.5 text-sm text-[#141820] outline-none focus:border-accent/50"
                />
              </label>
              <label className="block text-xs font-semibold text-[#3d4654]">
                {es ? "Banco" : "Bank"}
                <input
                  value={settings.bankName}
                  onChange={(event) =>
                    setSettings((current) => ({ ...current, bankName: event.target.value }))
                  }
                  maxLength={80}
                  className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-2.5 text-sm text-[#141820] outline-none focus:border-accent/50"
                />
              </label>
              <label className="block text-xs font-semibold text-[#3d4654] sm:col-span-2">
                CLABE
                <input
                  value={settings.clabe}
                  onChange={(event) =>
                    setSettings((current) => ({
                      ...current,
                      clabe: event.target.value.toUpperCase().replace(/[^0-9X]/g, "").slice(0, 18),
                    }))
                  }
                  inputMode="numeric"
                  maxLength={18}
                  spellCheck={false}
                  className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-2.5 font-mono text-sm tracking-wide text-[#141820] outline-none focus:border-accent/50"
                />
              </label>
              <label className="block text-xs font-semibold text-[#3d4654] sm:col-span-2">
                {es ? "Referencia (opcional)" : "Reference (optional)"}
                <input
                  value={settings.referenceHint}
                  onChange={(event) =>
                    setSettings((current) => ({ ...current, referenceHint: event.target.value }))
                  }
                  maxLength={160}
                  className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-2.5 text-sm text-[#141820] outline-none focus:border-accent/50"
                />
              </label>
              <div className="flex flex-col gap-2 sm:col-span-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => void save()}
                  disabled={saving}
                  className="inline-flex min-h-11 items-center justify-center rounded-full bg-accent px-4 text-sm font-bold text-void disabled:opacity-60"
                >
                  {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  {es ? "Guardar datos" : "Save details"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditing(false);
                    setError(null);
                  }}
                  className="inline-flex min-h-11 items-center justify-center rounded-full border border-black/10 px-4 text-sm font-semibold text-[#141820]"
                >
                  {es ? "Cancelar" : "Cancel"}
                </button>
              </div>
            </div>
          ) : null}
        </>
      )}

      {notice ? <p className="mt-3 text-sm font-medium text-[#141820]">{notice}</p> : null}
      {error && !mfaOpen ? <p className="mt-3 text-sm font-medium text-red-700">{error}</p> : null}

      {mfaOpen ? (
        <div
          className="fixed inset-0 z-[160] flex items-end justify-center bg-void/70 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => {
            if (!unlocking) setMfaOpen(false);
          }}
        >
          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="w-full max-w-md rounded-t-2xl border border-black/10 bg-white p-4 shadow-glass sm:rounded-2xl sm:p-5"
            onClick={(event) => event.stopPropagation()}
            onSubmit={(event) => {
              event.preventDefault();
              void unlock();
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id={titleId} className="font-display text-lg font-semibold text-[#141820]">
                  {es ? "Confirma que eres administrador" : "Confirm you are an administrator"}
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-[#3d4654]">
                  {es
                    ? "Introduce un código nuevo de tu autenticador para abrir el formulario."
                    : "Enter a fresh code from your authenticator to open the form."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMfaOpen(false)}
                disabled={unlocking}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#3d4654] hover:bg-black/5"
                aria-label={es ? "Cerrar" : "Close"}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <label className="mt-4 block text-xs font-semibold uppercase tracking-[0.14em] text-[#3d4654]">
              {es ? "Código MFA" : "MFA code"}
              <input
                value={mfaCode}
                onChange={(event) => setMfaCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                inputMode="numeric"
                autoComplete="one-time-code"
                autoFocus
                maxLength={6}
                className="mt-1.5 w-full rounded-xl border border-black/10 px-3 py-3 text-center font-mono text-lg tracking-[0.4em] text-[#141820] outline-none focus:border-accent/50"
              />
            </label>
            {error ? <p className="mt-2 text-sm font-medium text-red-700">{error}</p> : null}
            <button
              type="submit"
              disabled={unlocking || mfaCode.length !== 6}
              className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-accent text-sm font-bold text-void disabled:opacity-50"
            >
              {unlocking ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {es ? "Abrir formulario" : "Open form"}
            </button>
          </form>
        </div>
      ) : null}
    </section>
  );
}
