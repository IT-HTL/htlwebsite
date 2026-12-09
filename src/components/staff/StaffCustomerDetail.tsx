/**
 * Detalle de perfil de cliente para staff (solo lectura).
 */

"use client";

import { ArrowLeft, FileText, Loader2, UserRound } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import {
  accountBadgeClass,
  accountBtnGhostClass,
  accountBtnPrimaryClass,
  cx,
} from "@/components/account/account-styles";
import {
  PanelEmpty,
  PanelField,
  PanelFieldGrid,
  PanelSection,
  PanelSoftBlock,
} from "@/components/account/PanelUI";
import { BlogStaffMfaModal } from "@/components/admin/BlogStaffMfaModal";
import { useLanguage } from "@/contexts/language-context";
import { StaffCustomerActions } from "@/components/staff/StaffCustomerActions";
import { getStaffCustomer } from "@/lib/staff-customers";
import { createClient } from "@/lib/supabase/client";
import {
  displayName,
  isProfileComplete,
  type Profile,
} from "@/types/user-management";

type FiscalDocMeta = {
  id: string;
  originalFilename: string;
  byteSize: number;
  uploadedAt: string;
};

function formatDateTime(iso: string | null | undefined, L: "es" | "en") {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString(L === "es" ? "es-MX" : "en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

export function StaffCustomerDetail({ customerId }: { customerId: string }) {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fiscalDoc, setFiscalDoc] = useState<FiscalDocMeta | null>(null);
  const [fiscalLoading, setFiscalLoading] = useState(true);
  const [fiscalBusy, setFiscalBusy] = useState(false);
  const [fiscalError, setFiscalError] = useState<string | null>(null);
  const [mfaOpen, setMfaOpen] = useState(false);
  const [mfaError, setMfaError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      setLoading(true);
      setError(null);
      const supabase = createClient();
      if (!supabase) {
        if (!cancelled) {
          setError(
            L === "es"
              ? "Supabase no configurado."
              : "Supabase is not configured.",
          );
          setLoading(false);
        }
        return;
      }
      try {
        const row = await getStaffCustomer(supabase, customerId);
        if (cancelled) return;
        setProfile(row);
        if (!row) {
          setError(
            L === "es" ? "Perfil no encontrado." : "Profile not found.",
          );
        }
      } catch (e) {
        if (cancelled) return;
        setError(
          e instanceof Error
            ? e.message
            : L === "es"
              ? "No se pudo cargar el perfil."
              : "Could not load the profile.",
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [customerId, L]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      setFiscalLoading(true);
      setFiscalError(null);
      try {
        const res = await fetch(
          `/api/staff/customers/${customerId}/fiscal-constancia`,
          { credentials: "same-origin", cache: "no-store" },
        );
        const data = (await res.json()) as {
          ok?: boolean;
          document?: FiscalDocMeta | null;
          error?: string;
        };
        if (cancelled) return;
        if (!res.ok || !data.ok) {
          setFiscalDoc(null);
          return;
        }
        setFiscalDoc(data.document ?? null);
      } catch {
        if (!cancelled) setFiscalDoc(null);
      } finally {
        if (!cancelled) setFiscalLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [customerId]);

  function openFiscalDownloadMfa() {
    setFiscalError(null);
    setMfaError(null);
    setMfaOpen(true);
  }

  function mfaErrorMessage(code: string): string {
    if (code === "mfa_invalid") {
      return L === "es"
        ? "Código MFA inválido o expirado. Usa el código actual de tu autenticador."
        : "Invalid or expired MFA code. Use the current authenticator code.";
    }
    if (code === "mfa_code_reused") {
      return L === "es"
        ? "Ese código ya se usó. Espera el siguiente en tu autenticador e inténtalo de nuevo."
        : "That code was already used. Wait for the next authenticator code and try again.";
    }
    if (code === "mfa_not_fresh") {
      return L === "es"
        ? "La verificación MFA no es reciente. Vuelve a intentar con un código nuevo."
        : "MFA verification is not recent. Try again with a fresh code.";
    }
    if (code === "mfa_not_enrolled") {
      return L === "es"
        ? "Tu cuenta staff no tiene MFA activo."
        : "Your staff account has no MFA enrolled.";
    }
    if (code === "mfa_code_required") {
      return L === "es"
        ? "Ingresa el código de 6 dígitos."
        : "Enter the 6-digit code.";
    }
    if (code === "not_found") {
      return L === "es"
        ? "No hay constancia cargada."
        : "No certificate on file.";
    }
    return L === "es"
      ? "No se pudo descargar la constancia."
      : "Could not download the certificate.";
  }

  async function confirmFiscalDownload(code: string) {
    setFiscalBusy(true);
    setMfaError(null);
    setFiscalError(null);
    try {
      if (!/^\d{6}$/.test(code)) {
        setMfaError(mfaErrorMessage("mfa_code_required"));
        return;
      }

      const res = await fetch(
        `/api/staff/customers/${customerId}/fiscal-constancia/download`,
        {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mfaCode: code }),
          cache: "no-store",
        },
      );

      const contentType = res.headers.get("content-type") || "";
      if (!res.ok) {
        let errCode = "failed";
        if (contentType.includes("application/json")) {
          try {
            const data = (await res.json()) as { error?: string };
            errCode = data.error || errCode;
          } catch {
            // ignore
          }
        }
        setMfaError(mfaErrorMessage(errCode));
        return;
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download =
        fiscalDoc?.originalFilename || "constancia-situacion-fiscal.pdf";
      a.rel = "noopener";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setMfaOpen(false);
    } catch {
      setMfaError(L === "es" ? "Error al descargar." : "Download error.");
    } finally {
      setFiscalBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-7 w-7 animate-spin text-accent" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <Link
          href="/admin/htl/clientes"
          className={cx(accountBtnGhostClass, "min-h-9 px-3 text-xs")}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {L === "es" ? "Volver al listado" : "Back to list"}
        </Link>
      </div>

      {error || !profile ? (
        <PanelEmpty>{error ?? (L === "es" ? "Sin datos." : "No data.")}</PanelEmpty>
      ) : (
        <>
          <header className="flex items-start gap-3">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent-glow">
              <UserRound className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <h1 className="font-display text-2xl font-semibold text-heading sm:text-3xl">
                {displayName(profile)}
              </h1>
              <p className="mt-1 truncate text-sm text-steel">{profile.email}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <span
                  className={cx(
                    accountBadgeClass,
                    "border-onSurface/15 text-steel",
                  )}
                >
                  {profile.category === "business"
                    ? L === "es"
                      ? "Empresa"
                      : "Business"
                    : L === "es"
                      ? "Personal"
                      : "Personal"}
                </span>
                <span
                  className={cx(
                    accountBadgeClass,
                    profile.account_status === "active"
                      ? "border-success/30 text-success"
                      : "border-ember/30 text-ember",
                  )}
                >
                  {profile.account_status === "active"
                    ? L === "es"
                      ? "Activo"
                      : "Active"
                    : L === "es"
                      ? "Pendiente"
                      : "Pending"}
                </span>
                <span
                  className={cx(
                    accountBadgeClass,
                    isProfileComplete(profile)
                      ? "border-success/30 text-success"
                      : "border-onSurface/15 text-steel",
                  )}
                >
                  {isProfileComplete(profile)
                    ? L === "es"
                      ? "Perfil completo"
                      : "Complete profile"
                    : L === "es"
                      ? "Perfil incompleto"
                      : "Incomplete profile"}
                </span>
              </div>
            </div>
          </header>

          <StaffCustomerActions profile={profile} />

          <PanelSoftBlock>
            <PanelSection
              title={
                L === "es"
                  ? "Constancia de situación fiscal"
                  : "Tax status certificate"
              }
              hint={
                L === "es"
                  ? "Para descargar debes confirmar tu MFA otra vez, aunque ya hayas iniciado sesión."
                  : "Downloading requires a fresh MFA confirmation, even if you are already signed in."
              }
            >
              {fiscalLoading ? (
                <div className="flex justify-center py-4 text-steel">
                  <Loader2 className="h-5 w-5 animate-spin" />
                </div>
              ) : fiscalDoc ? (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-start gap-3">
                    <FileText className="mt-0.5 h-5 w-5 shrink-0 text-accent-glow" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-frost">
                        {fiscalDoc.originalFilename}
                      </p>
                      <p className="text-xs text-steel">
                        {formatBytes(fiscalDoc.byteSize)} ·{" "}
                        {formatDateTime(fiscalDoc.uploadedAt, L)}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className={cx(accountBtnPrimaryClass, "min-h-9 px-4 text-xs")}
                    disabled={fiscalBusy}
                    onClick={openFiscalDownloadMfa}
                  >
                    {L === "es" ? "Descargar PDF" : "Download PDF"}
                  </button>
                </div>
              ) : (
                <p className="text-sm text-steel">
                  {L === "es"
                    ? "El cliente aún no ha cargado su constancia."
                    : "The customer has not uploaded a certificate yet."}
                </p>
              )}
              {fiscalError ? (
                <p className="mt-2 text-sm text-ember">{fiscalError}</p>
              ) : null}
            </PanelSection>
          </PanelSoftBlock>

          <BlogStaffMfaModal
            open={mfaOpen}
            title={
              L === "es"
                ? "Confirmar descarga con MFA"
                : "Confirm download with MFA"
            }
            description={
              L === "es"
                ? "Ingresa el código actual de tu autenticador (cambia cada ~30 s). Cada código solo autoriza una descarga."
                : "Enter the current authenticator code (changes about every 30s). Each code authorizes only one download."
            }
            confirmLabel={L === "es" ? "Verificar y descargar" : "Verify and download"}
            cancelLabel={L === "es" ? "Cancelar" : "Cancel"}
            busy={fiscalBusy}
            error={mfaError}
            onClose={() => {
              if (fiscalBusy) return;
              setMfaOpen(false);
              setMfaError(null);
            }}
            onConfirm={(code) => void confirmFiscalDownload(code)}
          />

          <PanelSoftBlock>
            <PanelSection
              title={L === "es" ? "Identificadores" : "Identifiers"}
            >
              <PanelFieldGrid>
                <PanelField
                  label={L === "es" ? "ID público" : "Public ID"}
                  value={profile.public_client_id}
                />
                <PanelField label="UUID" value={profile.id} />
                <PanelField label="Email" value={profile.email} />
                <PanelField
                  label={L === "es" ? "Estado cuenta" : "Account status"}
                  value={profile.account_status}
                />
              </PanelFieldGrid>
            </PanelSection>
          </PanelSoftBlock>

          <PanelSoftBlock>
            <PanelSection
              title={
                profile.category === "business"
                  ? L === "es"
                    ? "Datos empresa"
                    : "Business details"
                  : L === "es"
                    ? "Datos personales"
                    : "Personal details"
              }
            >
              <PanelFieldGrid>
                {profile.category === "personal" ? (
                  <>
                    <PanelField
                      label={L === "es" ? "Nombre" : "First name"}
                      value={profile.first_name}
                    />
                    <PanelField
                      label={L === "es" ? "Apellidos" : "Last name"}
                      value={profile.last_name}
                    />
                    <PanelField
                      label={L === "es" ? "Teléfono" : "Phone"}
                      value={profile.phone}
                    />
                    <PanelField
                      label={L === "es" ? "Fecha de nacimiento" : "Birth date"}
                      value={profile.birth_date}
                    />
                  </>
                ) : (
                  <>
                    <PanelField
                      label={L === "es" ? "Empresa" : "Company"}
                      value={profile.company_name}
                    />
                    <PanelField
                      label={L === "es" ? "Área de trabajo" : "Work area"}
                      value={profile.department}
                    />
                    <PanelField label="RFC / Tax ID" value={profile.tax_id} />
                    <PanelField
                      label={L === "es" ? "Régimen fiscal" : "Tax regime"}
                      value={profile.tax_regime}
                    />
                    <PanelField
                      label={
                        L === "es" ? "Dirección fiscal" : "Fiscal address"
                      }
                      value={profile.fiscal_address}
                    />
                    <PanelField label="CFDI" value={profile.cfdi_use} />
                    <PanelField
                      label={
                        L === "es" ? "Contacto corporativo" : "Corporate contact"
                      }
                      value={profile.corporate_contact_id}
                    />
                    <PanelField
                      label={
                        L === "es" ? "Email corporativo" : "Corporate email"
                      }
                      value={profile.corporate_email}
                    />
                    <PanelField
                      label={L === "es" ? "Tel. corporativo" : "Corporate phone"}
                      value={profile.corporate_phone}
                    />
                    <PanelField
                      label={L === "es" ? "Extensión" : "Ext."}
                      value={profile.corporate_ext}
                    />
                  </>
                )}
              </PanelFieldGrid>
            </PanelSection>
          </PanelSoftBlock>

          <PanelSoftBlock>
            <PanelSection title={L === "es" ? "Fechas" : "Timestamps"}>
              <PanelFieldGrid>
                <PanelField
                  label={L === "es" ? "Alta" : "Created"}
                  value={formatDateTime(profile.created_at, L)}
                />
                <PanelField
                  label={L === "es" ? "Actualizado" : "Updated"}
                  value={formatDateTime(profile.updated_at, L)}
                />
                <PanelField
                  label={
                    L === "es" ? "Onboarding bienvenida" : "Welcome onboarding"
                  }
                  value={formatDateTime(profile.onboarding_welcome_at, L)}
                />
              </PanelFieldGrid>
            </PanelSection>
          </PanelSoftBlock>
        </>
      )}
    </div>
  );
}
