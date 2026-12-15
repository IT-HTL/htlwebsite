/**
 * Completar datos B2C/B2B tras OAuth (Google / Outlook).
 * No pide contraseña: el usuario ya autenticó con el proveedor.
 */

"use client";

import { Loader2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import {
  accountBtnPrimaryClass,
  accountCardClass,
  accountInputClass,
  accountLabelClass,
  accountMutedClass,
  accountSectionTitleClass,
  cx,
} from "@/components/account/account-styles";
import { useAuth } from "@/contexts/auth-context";
import { useLanguage } from "@/contexts/language-context";
import {
  MX_CFDI_USES,
  resolveMxCfdiUseStored,
} from "@/data/mx-cfdi-uses";
import {
  MX_TAX_REGIME_OTHER,
  MX_TAX_REGIMES,
  resolveMxTaxRegimeStored,
} from "@/data/mx-tax-regimes";
import { useMxPostalLookup } from "@/hooks/use-mx-postal-lookup";
import { upsertAddress, updateProfile } from "@/lib/account-service";
import { formatFiscalAddress } from "@/lib/mx-fiscal-address";
import { rememberAuthNext, safeInternalNext } from "@/lib/safe-next-path";
import { createClient } from "@/lib/supabase/client";
import type { ClientCategory } from "@/types/user-management";
import { isProfileComplete } from "@/types/user-management";

export function CompleteProfileForm() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const { user, profile, loading, refreshProfile } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = safeInternalNext(searchParams.get("next"));
  const [category, setCategory] = useState<ClientCategory>("personal");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [personal, setPersonal] = useState({
    firstName: "",
    lastName: "",
    birthDate: "",
    phone: "",
    taxId: "",
    taxRegimeCode: "",
    taxRegimeOther: "",
    cfdiUseCode: "",
    postalCode: "",
    state: "",
    municipality: "",
    street: "",
    exteriorNumber: "",
    interiorNumber: "",
    neighborhood: "",
  });

  const [business, setBusiness] = useState({
    companyName: "",
    department: "",
    taxId: "",
    taxRegimeCode: "",
    taxRegimeOther: "",
    cfdiUseCode: "",
    corporateContactId: "",
    corporateEmail: "",
    corporatePhone: "",
    corporateExt: "",
    postalCode: "",
    state: "",
    municipality: "",
    neighborhood: "",
    street: "",
    exteriorNumber: "",
    interiorNumber: "",
  });

  const onPersonalCpFound = useCallback(
    (payload: {
      state: string;
      municipality: string;
      neighborhoods: string[];
    }) => {
      setPersonal((p) => ({
        ...p,
        state: payload.state || p.state,
        municipality: payload.municipality || p.municipality,
        neighborhood:
          payload.neighborhoods.length === 1
            ? payload.neighborhoods[0]!
            : p.neighborhood &&
                payload.neighborhoods.includes(p.neighborhood)
              ? p.neighborhood
              : "",
      }));
    },
    [],
  );

  const onBusinessCpFound = useCallback(
    (payload: {
      state: string;
      municipality: string;
      neighborhoods: string[];
    }) => {
      setBusiness((b) => ({
        ...b,
        state: payload.state || b.state,
        municipality: payload.municipality || b.municipality,
        neighborhood:
          payload.neighborhoods.length === 1
            ? payload.neighborhoods[0]!
            : b.neighborhood &&
                payload.neighborhoods.includes(b.neighborhood)
              ? b.neighborhood
              : "",
      }));
    },
    [],
  );

  const personalCp = useMxPostalLookup(personal.postalCode, onPersonalCpFound);
  const businessCp = useMxPostalLookup(business.postalCode, onBusinessCpFound);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace(
        nextPath
          ? `/cuenta/login?next=${encodeURIComponent(nextPath)}`
          : "/cuenta/login",
      );
      return;
    }
    if (profile && isProfileComplete(profile)) {
      rememberAuthNext(null);
      router.replace(nextPath ?? "/");
    }
  }, [loading, user, profile, router, nextPath]);

  const personalView = {
    ...personal,
    firstName: personal.firstName || profile?.first_name || "",
    lastName: personal.lastName || profile?.last_name || "",
    phone: personal.phone || profile?.phone || "",
  };
  const businessView = {
    ...business,
    corporateEmail:
      business.corporateEmail ||
      profile?.corporate_email ||
      user?.email ||
      profile?.email ||
      "",
  };

  const showPersonalAddressDetails =
    personal.postalCode.replace(/\D/g, "").length === 5 ||
    personalCp.status === "manual" ||
    Boolean(personal.state || personal.municipality);

  const showFiscalDetails =
    business.postalCode.replace(/\D/g, "").length === 5 ||
    businessCp.status === "manual" ||
    Boolean(business.state || business.municipality);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setError(null);

    if (category === "business") {
      if (
        business.taxRegimeCode === MX_TAX_REGIME_OTHER &&
        !business.taxRegimeOther.trim()
      ) {
        setError(
          L === "es"
            ? "Escribe el régimen fiscal si elegiste Otros."
            : "Enter the tax regime if you selected Other.",
        );
        return;
      }
      if (
        !business.postalCode.trim() ||
        !business.state.trim() ||
        !business.municipality.trim() ||
        !business.neighborhood.trim() ||
        !business.street.trim() ||
        !business.exteriorNumber.trim()
      ) {
        setError(
          L === "es"
            ? "Completa la dirección fiscal."
            : "Complete the fiscal address.",
        );
        return;
      }
    }

    if (category === "personal") {
      if (
        personal.taxRegimeCode === MX_TAX_REGIME_OTHER &&
        !personal.taxRegimeOther.trim()
      ) {
        setError(
          L === "es"
            ? "Escribe el régimen fiscal si elegiste Otros."
            : "Enter the tax regime if you selected Other.",
        );
        return;
      }
      if (
        !personal.postalCode.trim() ||
        !personal.state.trim() ||
        !personal.municipality.trim() ||
        !personal.neighborhood.trim() ||
        !personal.street.trim() ||
        !personal.exteriorNumber.trim()
      ) {
        setError(
          L === "es"
            ? "Completa la dirección de entrega."
            : "Complete the delivery address.",
        );
        return;
      }
    }

    setBusy(true);
    const supabase = createClient();
    if (!supabase) {
      setBusy(false);
      setError("Supabase no configurado");
      return;
    }

    try {
      if (category === "personal") {
        let birthDate = personalView.birthDate.trim();
        if (/^\d{4}\/\d{2}\/\d{2}$/.test(birthDate)) {
          birthDate = birthDate.replace(/\//g, "-");
        }
        await updateProfile(supabase, user.id, {
          category: "personal",
          email: user.email ?? profile?.email ?? "",
          first_name: personalView.firstName.trim(),
          last_name: personalView.lastName.trim(),
          birth_date: birthDate,
          phone: personalView.phone.trim(),
          tax_id: personal.taxId.trim(),
          tax_regime: resolveMxTaxRegimeStored(
            personal.taxRegimeCode,
            personal.taxRegimeOther,
          ),
          cfdi_use: resolveMxCfdiUseStored(personal.cfdiUseCode),
        });
        const { error: activatePersonalError } = await supabase.rpc(
          "activate_own_profile",
        );
        if (activatePersonalError) throw activatePersonalError;
        await upsertAddress(supabase, {
          user_id: user.id,
          full_name: `${personalView.firstName} ${personalView.lastName}`.trim(),
          postal_code: personal.postalCode.trim(),
          city: [personal.municipality.trim(), personal.state.trim()]
            .filter(Boolean)
            .join(", "),
          street: personal.street.trim(),
          exterior_number: personal.exteriorNumber.trim(),
          interior_number: personal.interiorNumber.trim() || null,
          neighborhood: personal.neighborhood.trim(),
          country: "México",
          is_default: true,
          visible_in_cart: true,
          is_fiscal: true,
        });
      } else {
        const companyName = businessView.companyName.trim();
        const fiscalAddress = formatFiscalAddress({
          postalCode: business.postalCode,
          state: business.state,
          municipality: business.municipality,
          neighborhood: business.neighborhood,
          street: business.street,
          exteriorNumber: business.exteriorNumber,
          interiorNumber: business.interiorNumber || undefined,
        });
        await updateProfile(supabase, user.id, {
          category: "business",
          email: businessView.corporateEmail.trim() || user.email || "",
          company_name: companyName,
          legal_name: companyName,
          department: businessView.department.trim(),
          tax_id: businessView.taxId.trim(),
          tax_regime: resolveMxTaxRegimeStored(
            business.taxRegimeCode,
            business.taxRegimeOther,
          ),
          fiscal_address: fiscalAddress,
          cfdi_use: resolveMxCfdiUseStored(business.cfdiUseCode),
          corporate_contact_id: businessView.corporateContactId.trim(),
          corporate_email: businessView.corporateEmail.trim(),
          corporate_phone: businessView.corporatePhone.trim(),
          corporate_ext: businessView.corporateExt.trim() || null,
          phone: businessView.corporatePhone.trim(),
        });
        const { error: activateBusinessError } = await supabase.rpc(
          "activate_own_profile",
        );
        if (activateBusinessError) throw activateBusinessError;
      }
      await refreshProfile();
      try {
        await fetch("/api/account/welcome", { method: "POST" });
      } catch {
        // no bloquear el flujo si falla la bienvenida
      }
      rememberAuthNext(null);
      router.replace(nextPath ?? "/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
    } finally {
      setBusy(false);
    }
  }

  const field = (
    label: string,
    props: React.InputHTMLAttributes<HTMLInputElement>,
  ) => (
    <div>
      <label className={accountLabelClass}>{label}</label>
      <input className={accountInputClass} {...props} />
    </div>
  );

  const selectField = (
    label: string,
    props: React.SelectHTMLAttributes<HTMLSelectElement> & {
      children: React.ReactNode;
    },
  ) => {
    const { children, ...rest } = props;
    return (
      <div>
        <label className={accountLabelClass}>{label}</label>
        <select className={accountInputClass} {...rest}>
          {children}
        </select>
      </div>
    );
  };

  if (loading || !user) {
    return (
      <div className={`${accountCardClass} flex justify-center py-10`}>
        <Loader2 className="h-6 w-6 animate-spin text-steel" />
      </div>
    );
  }

  return (
    <div className={accountCardClass}>
      <h1 className={accountSectionTitleClass}>
        {L === "es" ? "Completa tu registro HTL" : "Complete your HTL profile"}
      </h1>
      <p className={`mt-2 ${accountMutedClass}`}>
        {L === "es"
          ? "Iniciaste sesión con Google u Outlook. Completa tu registro HTL (persona física o moral) para activar el panel."
          : "You signed in with Google or Outlook. Complete your HTL registration (individual or business) to activate the panel."}
      </p>
      <p className="mt-2 font-mono text-xs text-accent-glow">{user.email}</p>

      <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <button
          type="button"
          className={cx(
            "rounded-xl border px-3 py-3 text-sm font-semibold transition",
            category === "personal"
              ? "border-accent/40 bg-accent/15 text-accent-glow"
              : "border-onSurface/10 bg-onSurface/[0.03] text-frost",
          )}
          onClick={() => setCategory("personal")}
        >
          {L === "es" ? "Persona física" : "Individual (persona física)"}
        </button>
        <button
          type="button"
          className={cx(
            "rounded-xl border px-3 py-3 text-sm font-semibold transition",
            category === "business"
              ? "border-accent/40 bg-accent/15 text-accent-glow"
              : "border-onSurface/10 bg-onSurface/[0.03] text-frost",
          )}
          onClick={() => setCategory("business")}
        >
          {L === "es" ? "Persona moral" : "Business (persona moral)"}
        </button>
      </div>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        {category === "personal" ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              {field(L === "es" ? "Nombre(s)" : "First name", {
                required: true,
                value: personalView.firstName,
                onChange: (e) =>
                  setPersonal((p) => ({ ...p, firstName: e.target.value })),
              })}
              {field(L === "es" ? "Apellido(s)" : "Last name", {
                required: true,
                value: personalView.lastName,
                onChange: (e) =>
                  setPersonal((p) => ({ ...p, lastName: e.target.value })),
              })}
            </div>
            {field(
              L === "es" ? "Fecha de nacimiento (YYYY/MM/DD)" : "Birth date",
              {
                required: true,
                placeholder: "1990/01/15",
                value: personalView.birthDate,
                onChange: (e) =>
                  setPersonal((p) => ({ ...p, birthDate: e.target.value })),
              },
            )}
            {field(L === "es" ? "Teléfono" : "Phone", {
              type: "tel",
              required: true,
              value: personalView.phone,
              onChange: (e) =>
                setPersonal((p) => ({ ...p, phone: e.target.value })),
            })}
            {field(L === "es" ? "RFC / Tax ID" : "Tax ID / RFC", {
              required: true,
              value: personal.taxId,
              onChange: (e) =>
                setPersonal((p) => ({ ...p, taxId: e.target.value })),
            })}
            {selectField(L === "es" ? "Régimen fiscal" : "Tax regime", {
              required: true,
              value: personal.taxRegimeCode,
              onChange: (e) =>
                setPersonal((p) => ({
                  ...p,
                  taxRegimeCode: e.target.value,
                  taxRegimeOther:
                    e.target.value === MX_TAX_REGIME_OTHER
                      ? p.taxRegimeOther
                      : "",
                })),
              children: (
                <>
                  <option value="" disabled>
                    {L === "es" ? "Selecciona un régimen" : "Select a regime"}
                  </option>
                  {MX_TAX_REGIMES.map((regime) => (
                    <option key={regime.code} value={regime.code}>
                      {regime.code} — {regime.description}
                    </option>
                  ))}
                  <option value={MX_TAX_REGIME_OTHER}>
                    {L === "es" ? "Otros" : "Other"}
                  </option>
                </>
              ),
            })}
            {personal.taxRegimeCode === MX_TAX_REGIME_OTHER
              ? field(
                  L === "es"
                    ? "Especifica el régimen fiscal"
                    : "Specify tax regime",
                  {
                    required: true,
                    value: personal.taxRegimeOther,
                    onChange: (e) =>
                      setPersonal((p) => ({
                        ...p,
                        taxRegimeOther: e.target.value,
                      })),
                  },
                )
              : null}
            {selectField(L === "es" ? "Uso de CFDI" : "CFDI use", {
              required: true,
              value: personal.cfdiUseCode,
              onChange: (e) =>
                setPersonal((p) => ({ ...p, cfdiUseCode: e.target.value })),
              children: (
                <>
                  <option value="" disabled>
                    {L === "es"
                      ? "Selecciona un uso de CFDI"
                      : "Select a CFDI use"}
                  </option>
                  {MX_CFDI_USES.map((use) => (
                    <option key={use.code} value={use.code}>
                      {use.code} — {use.description}
                    </option>
                  ))}
                </>
              ),
            })}
            <p className="pt-1 text-xs font-semibold uppercase tracking-wider text-accent-glow">
              {L === "es" ? "Dirección de entrega" : "Delivery address"}
            </p>
            {field(L === "es" ? "C.P." : "ZIP code", {
              required: true,
              inputMode: "numeric",
              maxLength: 5,
              placeholder: "00000",
              value: personal.postalCode,
              onChange: (e) =>
                setPersonal((p) => ({
                  ...p,
                  postalCode: e.target.value.replace(/\D/g, "").slice(0, 5),
                })),
            })}
            {personalCp.status === "loading" ? (
              <p className={`text-xs ${accountMutedClass}`}>
                {L === "es"
                  ? "Buscando ubicación por C.P.…"
                  : "Looking up ZIP code…"}
              </p>
            ) : null}
            {personalCp.status === "manual" ? (
              <p className={`text-xs ${accountMutedClass}`}>
                {L === "es"
                  ? "No encontramos ese C.P. Completa los campos manualmente."
                  : "ZIP not found. Complete the fields manually."}
              </p>
            ) : null}
            {showPersonalAddressDetails ? (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  {field(L === "es" ? "Estado" : "State", {
                    required: true,
                    value: personal.state,
                    onChange: (e) =>
                      setPersonal((p) => ({ ...p, state: e.target.value })),
                  })}
                  {field(L === "es" ? "Municipio" : "Municipality", {
                    required: true,
                    value: personal.municipality,
                    onChange: (e) =>
                      setPersonal((p) => ({
                        ...p,
                        municipality: e.target.value,
                      })),
                  })}
                </div>
                {personalCp.neighborhoods.length > 1 ? (
                  selectField(L === "es" ? "Colonia" : "Neighborhood", {
                    required: true,
                    value: personal.neighborhood,
                    onChange: (e) =>
                      setPersonal((p) => ({
                        ...p,
                        neighborhood: e.target.value,
                      })),
                    children: (
                      <>
                        <option value="" disabled>
                          {L === "es"
                            ? "Selecciona una colonia"
                            : "Select a neighborhood"}
                        </option>
                        {personalCp.neighborhoods.map((name) => (
                          <option key={name} value={name}>
                            {name}
                          </option>
                        ))}
                      </>
                    ),
                  })
                ) : (
                  field(L === "es" ? "Colonia" : "Neighborhood", {
                    required: true,
                    value: personal.neighborhood,
                    onChange: (e) =>
                      setPersonal((p) => ({
                        ...p,
                        neighborhood: e.target.value,
                      })),
                  })
                )}
                {field(L === "es" ? "Calle" : "Street", {
                  required: true,
                  value: personal.street,
                  onChange: (e) =>
                    setPersonal((p) => ({ ...p, street: e.target.value })),
                })}
                <div className="grid gap-4 sm:grid-cols-2">
                  {field(L === "es" ? "Núm. exterior" : "Exterior #", {
                    required: true,
                    value: personal.exteriorNumber,
                    onChange: (e) =>
                      setPersonal((p) => ({
                        ...p,
                        exteriorNumber: e.target.value,
                      })),
                  })}
                  {field(
                    L === "es" ? "Núm. interior (opc.)" : "Interior (opt.)",
                    {
                      value: personal.interiorNumber,
                      onChange: (e) =>
                        setPersonal((p) => ({
                          ...p,
                          interiorNumber: e.target.value,
                        })),
                    },
                  )}
                </div>
              </>
            ) : null}
          </>
        ) : (
          <>
            {field(L === "es" ? "Nombre de la empresa" : "Company name", {
              required: true,
              value: businessView.companyName,
              onChange: (e) =>
                setBusiness((b) => ({ ...b, companyName: e.target.value })),
            })}
            {field(L === "es" ? "Área de trabajo" : "Work area", {
              required: true,
              value: businessView.department,
              onChange: (e) =>
                setBusiness((b) => ({ ...b, department: e.target.value })),
            })}
            {field("RFC / Tax ID", {
              required: true,
              value: businessView.taxId,
              onChange: (e) =>
                setBusiness((b) => ({ ...b, taxId: e.target.value })),
            })}
            {selectField(L === "es" ? "Régimen fiscal" : "Tax regime", {
              required: true,
              value: business.taxRegimeCode,
              onChange: (e) =>
                setBusiness((b) => ({
                  ...b,
                  taxRegimeCode: e.target.value,
                  taxRegimeOther:
                    e.target.value === MX_TAX_REGIME_OTHER
                      ? b.taxRegimeOther
                      : "",
                })),
              children: (
                <>
                  <option value="" disabled>
                    {L === "es" ? "Selecciona un régimen" : "Select a regime"}
                  </option>
                  {MX_TAX_REGIMES.map((regime) => (
                    <option key={regime.code} value={regime.code}>
                      {regime.code} — {regime.description}
                    </option>
                  ))}
                  <option value={MX_TAX_REGIME_OTHER}>
                    {L === "es" ? "Otros" : "Other"}
                  </option>
                </>
              ),
            })}
            {business.taxRegimeCode === MX_TAX_REGIME_OTHER
              ? field(
                  L === "es"
                    ? "Especifica el régimen fiscal"
                    : "Specify tax regime",
                  {
                    required: true,
                    value: business.taxRegimeOther,
                    onChange: (e) =>
                      setBusiness((b) => ({
                        ...b,
                        taxRegimeOther: e.target.value,
                      })),
                  },
                )
              : null}

            <p className="pt-1 text-xs font-semibold uppercase tracking-wider text-accent-glow">
              {L === "es" ? "Dirección fiscal" : "Fiscal address"}
            </p>
            {field(L === "es" ? "C.P." : "ZIP code", {
              required: true,
              inputMode: "numeric",
              maxLength: 5,
              placeholder: "00000",
              value: business.postalCode,
              onChange: (e) =>
                setBusiness((b) => ({
                  ...b,
                  postalCode: e.target.value.replace(/\D/g, "").slice(0, 5),
                })),
            })}
            {businessCp.status === "loading" ? (
              <p className={`text-xs ${accountMutedClass}`}>
                {L === "es"
                  ? "Buscando ubicación por C.P.…"
                  : "Looking up ZIP code…"}
              </p>
            ) : null}
            {businessCp.status === "manual" ? (
              <p className={`text-xs ${accountMutedClass}`}>
                {L === "es"
                  ? "No encontramos ese C.P. Completa los campos manualmente."
                  : "ZIP not found. Complete the fields manually."}
              </p>
            ) : null}

            {showFiscalDetails ? (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  {field(L === "es" ? "Estado" : "State", {
                    required: true,
                    value: business.state,
                    onChange: (e) =>
                      setBusiness((b) => ({ ...b, state: e.target.value })),
                  })}
                  {field(L === "es" ? "Municipio" : "Municipality", {
                    required: true,
                    value: business.municipality,
                    onChange: (e) =>
                      setBusiness((b) => ({
                        ...b,
                        municipality: e.target.value,
                      })),
                  })}
                </div>
                {businessCp.neighborhoods.length > 1 ? (
                  selectField(L === "es" ? "Colonia" : "Neighborhood", {
                    required: true,
                    value: business.neighborhood,
                    onChange: (e) =>
                      setBusiness((b) => ({
                        ...b,
                        neighborhood: e.target.value,
                      })),
                    children: (
                      <>
                        <option value="" disabled>
                          {L === "es"
                            ? "Selecciona una colonia"
                            : "Select a neighborhood"}
                        </option>
                        {businessCp.neighborhoods.map((name) => (
                          <option key={name} value={name}>
                            {name}
                          </option>
                        ))}
                      </>
                    ),
                  })
                ) : (
                  field(L === "es" ? "Colonia" : "Neighborhood", {
                    required: true,
                    value: business.neighborhood,
                    onChange: (e) =>
                      setBusiness((b) => ({
                        ...b,
                        neighborhood: e.target.value,
                      })),
                  })
                )}
                {field(L === "es" ? "Calle" : "Street", {
                  required: true,
                  value: business.street,
                  onChange: (e) =>
                    setBusiness((b) => ({ ...b, street: e.target.value })),
                })}
                <div className="grid gap-4 sm:grid-cols-2">
                  {field(L === "es" ? "Número exterior" : "Exterior number", {
                    required: true,
                    value: business.exteriorNumber,
                    onChange: (e) =>
                      setBusiness((b) => ({
                        ...b,
                        exteriorNumber: e.target.value,
                      })),
                  })}
                  {field(
                    L === "es"
                      ? "Número interior (opcional)"
                      : "Interior (optional)",
                    {
                      value: business.interiorNumber,
                      onChange: (e) =>
                        setBusiness((b) => ({
                          ...b,
                          interiorNumber: e.target.value,
                        })),
                    },
                  )}
                </div>
              </>
            ) : null}

            {selectField(L === "es" ? "Uso de CFDI" : "CFDI use", {
              required: true,
              value: business.cfdiUseCode,
              onChange: (e) =>
                setBusiness((b) => ({ ...b, cfdiUseCode: e.target.value })),
              children: (
                <>
                  <option value="" disabled>
                    {L === "es"
                      ? "Selecciona un uso de CFDI"
                      : "Select a CFDI use"}
                  </option>
                  {MX_CFDI_USES.map((use) => (
                    <option key={use.code} value={use.code}>
                      {use.code} — {use.description}
                    </option>
                  ))}
                </>
              ),
            })}
            {field(
              L === "es"
                ? "ID contacto corporativo"
                : "Corporate contact ID",
              {
                required: true,
                value: businessView.corporateContactId,
                onChange: (e) =>
                  setBusiness((b) => ({
                    ...b,
                    corporateContactId: e.target.value,
                  })),
              },
            )}
            {field(L === "es" ? "Correo empresarial" : "Corporate email", {
              type: "email",
              required: true,
              value: businessView.corporateEmail,
              onChange: (e) =>
                setBusiness((b) => ({ ...b, corporateEmail: e.target.value })),
            })}
            <div className="grid gap-4 sm:grid-cols-2">
              {field(L === "es" ? "Tel. corporativo" : "Corporate phone", {
                type: "tel",
                required: true,
                value: businessView.corporatePhone,
                onChange: (e) =>
                  setBusiness((b) => ({
                    ...b,
                    corporatePhone: e.target.value,
                  })),
              })}
              {field(L === "es" ? "Extensión (opc.)" : "Ext (opt.)", {
                value: businessView.corporateExt,
                onChange: (e) =>
                  setBusiness((b) => ({ ...b, corporateExt: e.target.value })),
              })}
            </div>
          </>
        )}

        {error && (
          <p className="rounded-xl border border-ember/30 bg-ember/10 px-3 py-2 text-sm text-ember">
            {error}
          </p>
        )}

        <button
          type="submit"
          className={`${accountBtnPrimaryClass} w-full`}
          disabled={busy}
        >
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          {L === "es" ? "Guardar y continuar" : "Save and continue"}
        </button>
      </form>
    </div>
  );
}
