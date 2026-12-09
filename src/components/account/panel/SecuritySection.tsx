/**
 * Acceso 2 — Datos de acceso y seguridad.
 */

"use client";

import type { User } from "@supabase/supabase-js";
import { Loader2, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import {
  accountBtnGhostClass,
  accountBtnPrimaryClass,
  accountInputClass,
  accountLabelClass,
} from "@/components/account/account-styles";
import { MfaTotpSection } from "@/components/account/MfaTotpSection";
import {
  PanelBanner,
  PanelDivider,
  PanelSection,
  PanelSoftBlock,
  PanelStatusDot,
} from "@/components/account/PanelUI";
import { useAuth } from "@/contexts/auth-context";
import { useLanguage } from "@/contexts/language-context";
import { authLeaveCopy } from "@/lib/auth-transition-copy";
import {
  PASSWORD_MIN_LENGTH,
  passwordPolicyHint,
  validatePasswordPolicy,
} from "@/lib/password-policy";
import { reportSecurityAudit } from "@/lib/security-audit";
import { createClient } from "@/lib/supabase/client";

type OAuthProviderId = "google" | "azure";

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

function collectOAuthProviders(user: User | null): OAuthProviderId[] {
  if (!user) return [];
  const found = new Set<OAuthProviderId>();
  for (const identity of user.identities ?? []) {
    if (identity.provider === "google" || identity.provider === "azure") {
      found.add(identity.provider);
    }
  }
  const primary = user.app_metadata?.provider;
  if (primary === "google" || primary === "azure") {
    found.add(primary);
  }
  return Array.from(found);
}

function hasEmailIdentity(user: User | null): boolean {
  return (user?.identities ?? []).some((i) => i.provider === "email");
}

function providerLabel(provider: OAuthProviderId, L: "es" | "en") {
  if (provider === "google") return "Google";
  return L === "es" ? "Outlook / Microsoft" : "Outlook / Microsoft";
}

export function SecuritySection() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const router = useRouter();
  const {
    user,
    profile,
    signInWithOAuth,
    refreshProfile,
    signOut,
    notifyPasswordChanged,
    beginAuthLeave,
    endAuthTransition,
    cancelAuthTransition,
  } = useAuth();
  const [email, setEmail] = useState(user?.email ?? profile?.email ?? "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const status = profile?.account_status ?? "pending";
  const isActive = status === "active";
  const oauthProviders = useMemo(() => collectOAuthProviders(user), [user]);
  const emailManagedByOAuth = oauthProviders.length > 0;
  const canChangePassword = hasEmailIdentity(user) || oauthProviders.length === 0;
  const accountEmail = user?.email ?? profile?.email ?? email;

  async function updateEmail(e: React.FormEvent) {
    e.preventDefault();
    if (emailManagedByOAuth) return;
    setErr(null);
    setMsg(null);
    const supabase = createClient();
    if (!supabase || !user) return;
    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ email: email.trim() });
      if (error) throw error;
      await supabase
        .from("profiles")
        .update({ email: email.trim(), account_status: "pending" })
        .eq("id", user.id);
      await refreshProfile();
      reportSecurityAudit("email_change_requested");
      setMsg(
        L === "es"
          ? "Revisa tu correo para confirmar el cambio."
          : "Check your email to confirm the change.",
      );
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Error");
    } finally {
      setBusy(false);
    }
  }

  async function updatePassword(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setMsg(null);
    if (newPassword !== confirmPassword) {
      setErr(
        L === "es"
          ? "La confirmación no coincide."
          : "Confirmation does not match.",
      );
      return;
    }
    const policy = validatePasswordPolicy(newPassword);
    if (!policy.ok) {
      setErr(L === "es" ? policy.messageEs : policy.messageEn);
      return;
    }
    const supabase = createClient();
    if (!supabase || !user?.email) return;
    setBusy(true);
    try {
      const { error: reauthError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: currentPassword,
      });
      if (reauthError)
        throw new Error(
          L === "es"
            ? "La contraseña actual no es correcta."
            : "Current password is incorrect.",
        );
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (error) throw error;
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      notifyPasswordChanged();
      reportSecurityAudit("password_changed", { source: "panel" });
      setMsg(
        L === "es"
          ? "Contraseña actualizada. Te enviamos un aviso por correo."
          : "Password updated. We sent you an email notice.",
      );
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Error");
    } finally {
      setBusy(false);
    }
  }

  async function closeAllSessions() {
    setErr(null);
    setMsg(null);
    setBusy(true);
    beginAuthLeave(authLeaveCopy(L));
    try {
      reportSecurityAudit("sessions_revoked_global");
      await signOut("global");
      await endAuthTransition();
      router.push("/cuenta/login");
    } catch (error) {
      cancelAuthTransition();
      setErr(error instanceof Error ? error.message : "Error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      {msg ? <PanelBanner tone="ok">{msg}</PanelBanner> : null}
      {err ? <PanelBanner tone="error">{err}</PanelBanner> : null}

      <PanelSection
        title={L === "es" ? "Estado de la cuenta" : "Account status"}
        hint={
          L === "es"
            ? "Solo lectura. Se actualiza al verificar correo u OAuth."
            : "Read-only. Updates after email or OAuth verification."
        }
      >
        <PanelStatusDot
          active={isActive}
          label={
            isActive
              ? L === "es"
                ? "Activo"
                : "Active"
              : L === "es"
                ? "Pendiente de verificación"
                : "Pending verification"
          }
        />
      </PanelSection>

      <PanelDivider />

      <PanelSection
        title={L === "es" ? "Correo electrónico principal" : "Primary email"}
        hint={
          emailManagedByOAuth
            ? L === "es"
              ? "Administrado por tu proveedor de acceso. No se puede editar aquí."
              : "Managed by your sign-in provider. It cannot be edited here."
            : undefined
        }
      >
        <PanelSoftBlock>
          {emailManagedByOAuth ? (
            <div className="space-y-4">
              <div className="relative overflow-hidden rounded-2xl border border-accent/25 bg-gradient-to-br from-accent/[0.12] via-onSurface/[0.04] to-transparent p-4 sm:p-5">
                <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-accent/10 blur-2xl" />
                <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-onSurface/10 bg-void/50 shadow-glass">
                    {oauthProviders.includes("google") ? (
                      <GoogleLogo className="h-7 w-7" />
                    ) : (
                      <MicrosoftLogo className="h-7 w-7" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-accent-glow">
                      {L === "es" ? "Acceso verificado" : "Verified sign-in"}
                    </p>
                    <p className="mt-1.5 break-all font-display text-base font-semibold text-heading sm:text-lg">
                      {accountEmail}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {oauthProviders.map((provider) => (
                        <span
                          key={provider}
                          className="inline-flex items-center gap-2 rounded-full border border-onSurface/12 bg-void/45 px-3 py-1.5 text-xs font-semibold text-frost"
                        >
                          {provider === "google" ? (
                            <GoogleLogo className="h-3.5 w-3.5" />
                          ) : (
                            <MicrosoftLogo className="h-3.5 w-3.5" />
                          )}
                          {providerLabel(provider, L)}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1.5 self-start rounded-full border border-success/30 bg-success/10 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wide text-success sm:self-center">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
                    {L === "es" ? "Vinculado" : "Linked"}
                  </div>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-steel">
                {L === "es"
                  ? "Tu correo lo administra el servicio con el que iniciaste sesión. Para cambiarlo, actualízalo en Google u Outlook y vuelve a entrar."
                  : "Your email is managed by the service you signed in with. To change it, update it in Google or Outlook and sign in again."}
              </p>
              {oauthProviders.length < 2 ? (
                <div className="flex flex-wrap gap-2">
                  {!oauthProviders.includes("google") ? (
                    <button
                      type="button"
                      className={accountBtnGhostClass}
                      onClick={() =>
                        void signInWithOAuth("google", {
                          announceEnter: false,
                        })
                      }
                    >
                      <GoogleLogo className="h-4 w-4" />
                      {L === "es" ? "Vincular Google" : "Link Google"}
                    </button>
                  ) : null}
                  {!oauthProviders.includes("azure") ? (
                    <button
                      type="button"
                      className={accountBtnGhostClass}
                      onClick={() =>
                        void signInWithOAuth("azure", {
                          announceEnter: false,
                        })
                      }
                    >
                      <MicrosoftLogo className="h-4 w-4" />
                      {L === "es" ? "Vincular Outlook" : "Link Outlook"}
                    </button>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : (
            <form onSubmit={updateEmail} className="space-y-3">
              <div>
                <label className={accountLabelClass}>Email</label>
                <input
                  type="email"
                  required
                  className={accountInputClass}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <button
                type="submit"
                className={accountBtnPrimaryClass}
                disabled={busy}
              >
                {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                {L === "es" ? "Actualizar correo" : "Update email"}
              </button>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  className={accountBtnGhostClass}
                  onClick={() =>
                    void signInWithOAuth("google", { announceEnter: false })
                  }
                >
                  Google
                </button>
                <button
                  type="button"
                  className={accountBtnGhostClass}
                  onClick={() =>
                    void signInWithOAuth("azure", { announceEnter: false })
                  }
                >
                  Outlook
                </button>
              </div>
              <p className="text-xs leading-relaxed text-steel">
                {L === "es"
                  ? "Vincula Google u Outlook para verificación y mailing promocional."
                  : "Link Google or Outlook for verification and promotional mailing."}
              </p>
            </form>
          )}
        </PanelSoftBlock>
      </PanelSection>

      <PanelDivider />

      {canChangePassword ? (
        <>
          <PanelSection
            title={L === "es" ? "Cambiar contraseña" : "Change password"}
          >
            <PanelSoftBlock>
              <form onSubmit={updatePassword} className="space-y-3">
                <div>
                  <label className={accountLabelClass}>
                    {L === "es" ? "Contraseña actual" : "Current password"}
                  </label>
                  <input
                    type="password"
                    required
                    className={accountInputClass}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                  />
                </div>
                <div>
                  <label className={accountLabelClass}>
                    {L === "es" ? "Nueva contraseña" : "New password"}
                  </label>
                  <input
                    type="password"
                    required
                    minLength={PASSWORD_MIN_LENGTH}
                    className={accountInputClass}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </div>
                <div>
                  <label className={accountLabelClass}>
                    {L === "es"
                      ? "Confirmar nueva contraseña"
                      : "Confirm new password"}
                  </label>
                  <input
                    type="password"
                    required
                    minLength={PASSWORD_MIN_LENGTH}
                    className={accountInputClass}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
                <p className="text-xs leading-relaxed text-steel">
                  {passwordPolicyHint(L)}
                </p>
                <button
                  type="submit"
                  className={accountBtnPrimaryClass}
                  disabled={busy}
                >
                  {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                  {L === "es" ? "Guardar contraseña" : "Save password"}
                </button>
              </form>
            </PanelSoftBlock>
          </PanelSection>

          <PanelDivider />
        </>
      ) : (
        <>
          <PanelSection
            title={L === "es" ? "Contraseña" : "Password"}
            hint={
              L === "es"
                ? "Tu cuenta usa acceso social. La contraseña la administra el proveedor."
                : "Your account uses social sign-in. The password is managed by the provider."
            }
          >
            <PanelSoftBlock>
              <p className="text-sm leading-relaxed text-steel">
                {L === "es"
                  ? "No es necesario ni posible cambiar una contraseña local mientras el acceso principal sea Google u Outlook."
                  : "A local password is neither required nor changeable while your primary access is Google or Outlook."}
              </p>
            </PanelSoftBlock>
          </PanelSection>

          <PanelDivider />
        </>
      )}

      <MfaTotpSection />

      <PanelDivider />

      <PanelSection
        title={L === "es" ? "Sesiones" : "Sessions"}
        hint={
          L === "es"
            ? "Cierra la sesión en todos los dispositivos (útil si sospechas acceso indebido). También cerramos la sesión local tras 8 horas sin actividad."
            : "Sign out on every device (if you suspect unauthorized access). Local sessions also end after 8 hours of inactivity."
        }
      >
        <button
          type="button"
          className={accountBtnGhostClass}
          disabled={busy}
          onClick={() => void closeAllSessions()}
        >
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          {L === "es" ? "Cerrar todas las sesiones" : "Sign out everywhere"}
        </button>
      </PanelSection>
    </div>
  );
}
