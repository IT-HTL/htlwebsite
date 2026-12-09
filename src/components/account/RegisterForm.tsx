/**
 * Registro B2C (personal) / B2B (empresarial) con campos del requerimiento.
 */

"use client";

import { Loader2 } from "lucide-react";
import Link from "next/link";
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
import { OAuthProviderButtons } from "@/components/account/OAuthProviderButtons";
import {
  isTurnstileConfigured,
  TurnstileField,
} from "@/components/account/TurnstileField";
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
import { formatFiscalAddress } from "@/lib/mx-fiscal-address";
import {
  PASSWORD_MIN_LENGTH,
  passwordPolicyHint,
  validatePasswordPolicy,
} from "@/lib/password-policy";
import { reportSecurityAudit } from "@/lib/security-audit";
import { rememberAuthNext, safeInternalNext } from "@/lib/safe-next-path";
import type { ClientCategory } from "@/types/user-management";

export function RegisterForm() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const { configured, signUp } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = safeInternalNext(searchParams.get("next"));
  const fromQuote = searchParams.get("from") === "quote";
  const loginHref = (() => {
    const query = new URLSearchParams();
    if (nextPath) query.set("next", nextPath);
    if (fromQuote) query.set("from", "quote");
    const value = query.toString();
    return value ? `/cuenta/login?${value}` : "/cuenta/login";
  })();

  useEffect(() => {
    if (nextPath) rememberAuthNext(nextPath);
  }, [nextPath]);
  const [category, setCategory] = useState<ClientCategory>("personal");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const captchaRequired = isTurnstileConfigured();

  const [personal, setPersonal] = useState({
    firstName: "",
    lastName: "",
    birthDate: "",
    email: "",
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
    password: "",
    passwordConfirm: "",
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
    password: "",
    passwordConfirm: "",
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

  const personalCp = useMxPostalLookup(
    personal.postalCode,
    onPersonalCpFound,
  );
  const businessCp = useMxPostalLookup(
    business.postalCode,
    onBusinessCpFound,
  );

  const t = {
    title: { es: "Crear cuenta", en: "Create account" },
    subtitle: {
      es: "Selecciona persona física o moral e ingresa tus datos.",
      en: "Choose individual or business entity and enter your details.",
    },
    personal: { es: "Persona física", en: "Individual (persona física)" },
    business: { es: "Persona moral", en: "Business (persona moral)" },
    submit: { es: "Registrarme", en: "Register" },
    hasAccount: { es: "¿Ya tienes cuenta?", en: "Already have an account?" },
    login: { es: "Inicia sesión", en: "Sign in" },
    success: {
      es: "Cuenta creada. Revisa tu correo para verificarla. Tu ID público se asignará automáticamente (HTL-CL-####).",
      en: "Account created. Check your email to verify. Your public ID will be assigned automatically (HTL-CL-####).",
    },
    passwordMismatch: {
      es: "Las contraseñas no coinciden.",
      en: "Passwords do not match.",
    },
    notConfigured: {
      es: "El sistema de cuentas aún no está configurado.",
      en: "Accounts are not configured yet.",
    },
    captchaRequired: {
      es: "Completa la verificación anti-bots antes de continuar.",
      en: "Complete the bot check before continuing.",
    },
    regimeOtherRequired: {
      es: "Escribe el régimen fiscal si elegiste Otros.",
      en: "Enter the tax regime if you selected Other.",
    },
    fiscalIncomplete: {
      es: "Completa la dirección fiscal (C.P., municipio, estado, colonia, calle y número exterior).",
      en: "Complete the fiscal address (ZIP, municipality, state, neighborhood, street, and exterior number).",
    },
    deliveryIncomplete: {
      es: "Completa la dirección de entrega (C.P., municipio, estado, colonia, calle y número exterior).",
      en: "Complete the delivery address (ZIP, municipality, state, neighborhood, street, and exterior number).",
    },
  };

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const pwd =
      category === "personal" ? personal.password : business.password;
    const pwdConfirm =
      category === "personal"
        ? personal.passwordConfirm
        : business.passwordConfirm;

    if (pwd !== pwdConfirm) {
      setError(t.passwordMismatch[L]);
      return;
    }

    const policy = validatePasswordPolicy(pwd);
    if (!policy.ok) {
      setError(L === "es" ? policy.messageEs : policy.messageEn);
      return;
    }

    if (captchaRequired && !captchaToken) {
      setError(t.captchaRequired[L]);
      return;
    }

    if (category === "personal") {
      if (
        personal.taxRegimeCode === MX_TAX_REGIME_OTHER &&
        !personal.taxRegimeOther.trim()
      ) {
        setError(t.regimeOtherRequired[L]);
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
        setError(t.deliveryIncomplete[L]);
        return;
      }
    }

    if (category === "business") {
      if (
        business.taxRegimeCode === MX_TAX_REGIME_OTHER &&
        !business.taxRegimeOther.trim()
      ) {
        setError(t.regimeOtherRequired[L]);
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
        setError(t.fiscalIncomplete[L]);
        return;
      }
    }

    setBusy(true);
    try {
      if (category === "personal") {
        let birthDate = personal.birthDate.trim();
        if (/^\d{4}\/\d{2}\/\d{2}$/.test(birthDate)) {
          birthDate = birthDate.replace(/\//g, "-");
        }
        await signUp({
          category: "personal",
          email: personal.email.trim(),
          password: personal.password,
          firstName: personal.firstName.trim(),
          lastName: personal.lastName.trim(),
          birthDate,
          phone: personal.phone.trim(),
          taxId: personal.taxId.trim(),
          taxRegime: resolveMxTaxRegimeStored(
            personal.taxRegimeCode,
            personal.taxRegimeOther,
          ),
          cfdiUse: resolveMxCfdiUseStored(personal.cfdiUseCode),
          postalCode: personal.postalCode.trim(),
          city: [personal.municipality.trim(), personal.state.trim()]
            .filter(Boolean)
            .join(", "),
          street: personal.street.trim(),
          exteriorNumber: personal.exteriorNumber.trim(),
          interiorNumber: personal.interiorNumber.trim() || undefined,
          neighborhood: personal.neighborhood.trim(),
          captchaToken: captchaToken ?? undefined,
        });
      } else {
        const companyName = business.companyName.trim();
        const fiscalAddress = formatFiscalAddress({
          postalCode: business.postalCode,
          state: business.state,
          municipality: business.municipality,
          neighborhood: business.neighborhood,
          street: business.street,
          exteriorNumber: business.exteriorNumber,
          interiorNumber: business.interiorNumber || undefined,
        });
        await signUp({
          category: "business",
          email: business.corporateEmail.trim(),
          password: business.password,
          companyName,
          legalName: companyName,
          department: business.department.trim(),
          taxId: business.taxId.trim(),
          taxRegime: resolveMxTaxRegimeStored(
            business.taxRegimeCode,
            business.taxRegimeOther,
          ),
          fiscalAddress,
          cfdiUse: resolveMxCfdiUseStored(business.cfdiUseCode),
          corporateContactId: business.corporateContactId.trim(),
          corporateEmail: business.corporateEmail.trim(),
          corporatePhone: business.corporatePhone.trim(),
          corporateExt: business.corporateExt.trim() || undefined,
          captchaToken: captchaToken ?? undefined,
        });
      }
      setSuccess(true);
      reportSecurityAudit("signup_requested", { category });
      setTimeout(() => router.push(loginHref), 2500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
    } finally {
      setBusy(false);
    }
  }

  if (!configured) {
    return (
      <div className={accountCardClass}>
        <p className={accountMutedClass}>{t.notConfigured[L]}</p>
      </div>
    );
  }

  if (success) {
    return (
      <div className={accountCardClass}>
        <h1 className={accountSectionTitleClass}>{t.title[L]}</h1>
        <p className={`mt-3 ${accountMutedClass}`}>{t.success[L]}</p>
      </div>
    );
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

  const showPersonalAddressDetails =
    personal.postalCode.replace(/\D/g, "").length === 5 ||
    personalCp.status === "manual" ||
    Boolean(personal.state || personal.municipality);

  const showFiscalDetails =
    business.postalCode.replace(/\D/g, "").length === 5 ||
    businessCp.status === "manual" ||
    Boolean(business.state || business.municipality);

  return (
    <div className={accountCardClass}>
      <h1 className={accountSectionTitleClass}>{t.title[L]}</h1>
      <p className={`mt-2 ${accountMutedClass}`}>{t.subtitle[L]}</p>
      {fromQuote ? (
        <p className="mt-4 rounded-xl border border-accent/30 bg-accent/[0.08] px-3.5 py-3 text-sm leading-relaxed text-frost">
          {L === "es"
            ? "Tu lista del carrito ya es una orden de compra. Crea tu cuenta para continuar: necesitamos tus datos de envío, facturación y un teléfono de contacto. Si entras con Google o Microsoft, después completas lo que falte."
            : "Your cart list is now a purchase order. Create your account to continue: we need your shipping and invoicing details, plus a contact phone. If you use Google or Microsoft, you will complete any missing fields next."}
        </p>
      ) : null}

      <OAuthProviderButtons
        className="mt-6"
        label={
          L === "es"
            ? "Regístrate con Google u Outlook"
            : "Sign up with Google or Outlook"
        }
      />
      <p className={`mt-2 text-center text-xs ${accountMutedClass}`}>
        {L === "es"
          ? "Después te pediremos los datos B2C/B2B de HTL."
          : "We'll then ask for your HTL B2C/B2B details."}
      </p>

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-onSurface/10" />
        <span className="text-xs uppercase tracking-wider text-steel">
          {L === "es" ? "o completa el formulario" : "or fill the form"}
        </span>
        <div className="h-px flex-1 bg-onSurface/10" />
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <button
          type="button"
          className={cx(
            "rounded-xl border px-3 py-3 text-sm font-semibold transition",
            category === "personal"
              ? "border-accent/40 bg-accent/15 text-accent-glow"
              : "border-onSurface/10 bg-onSurface/[0.03] text-frost hover:border-accent/25",
          )}
          onClick={() => setCategory("personal")}
        >
          {t.personal[L]}
        </button>
        <button
          type="button"
          className={cx(
            "rounded-xl border px-3 py-3 text-sm font-semibold transition",
            category === "business"
              ? "border-accent/40 bg-accent/15 text-accent-glow"
              : "border-onSurface/10 bg-onSurface/[0.03] text-frost hover:border-accent/25",
          )}
          onClick={() => setCategory("business")}
        >
          {t.business[L]}
        </button>
      </div>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        {category === "personal" ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              {field(L === "es" ? "Nombre(s)" : "First name", {
                required: true,
                value: personal.firstName,
                onChange: (e) =>
                  setPersonal((p) => ({ ...p, firstName: e.target.value })),
              })}
              {field(L === "es" ? "Apellido(s)" : "Last name", {
                required: true,
                value: personal.lastName,
                onChange: (e) =>
                  setPersonal((p) => ({ ...p, lastName: e.target.value })),
              })}
            </div>
            {field(
              L === "es"
                ? "Fecha de nacimiento (YYYY/MM/DD)"
                : "Birth date (YYYY/MM/DD)",
              {
                required: true,
                placeholder: "1990/01/15",
                value: personal.birthDate,
                onChange: (e) =>
                  setPersonal((p) => ({ ...p, birthDate: e.target.value })),
              },
            )}
            {field(L === "es" ? "Correo electrónico" : "Email", {
              type: "email",
              required: true,
              autoComplete: "email",
              value: personal.email,
              onChange: (e) =>
                setPersonal((p) => ({ ...p, email: e.target.value })),
            })}
            {field(L === "es" ? "Teléfono de contacto" : "Phone", {
              type: "tel",
              required: true,
              value: personal.phone,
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
            <p className="pt-2 text-xs font-semibold uppercase tracking-wider text-accent-glow">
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
                  ? "No encontramos ese C.P. Completa municipio, estado y colonia manualmente."
                  : "ZIP not found. Enter municipality, state, and neighborhood manually."}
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
                  {field(
                    L === "es" ? "Número exterior" : "Exterior number",
                    {
                      required: true,
                      value: personal.exteriorNumber,
                      onChange: (e) =>
                        setPersonal((p) => ({
                          ...p,
                          exteriorNumber: e.target.value,
                        })),
                    },
                  )}
                  {field(
                    L === "es"
                      ? "Número interior (opcional)"
                      : "Interior (optional)",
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
            <div className="grid gap-4 sm:grid-cols-2">
              {field(L === "es" ? "Contraseña" : "Password", {
                type: "password",
                required: true,
                autoComplete: "new-password",
                minLength: PASSWORD_MIN_LENGTH,
                value: personal.password,
                onChange: (e) =>
                  setPersonal((p) => ({ ...p, password: e.target.value })),
              })}
              {field(
                L === "es" ? "Confirmar contraseña" : "Confirm password",
                {
                  type: "password",
                  required: true,
                  autoComplete: "new-password",
                  minLength: PASSWORD_MIN_LENGTH,
                  value: personal.passwordConfirm,
                  onChange: (e) =>
                    setPersonal((p) => ({
                      ...p,
                      passwordConfirm: e.target.value,
                    })),
                },
              )}
            </div>
          </>
        ) : (
          <>
            {field(L === "es" ? "Nombre de la empresa" : "Company name", {
              required: true,
              value: business.companyName,
              onChange: (e) =>
                setBusiness((b) => ({ ...b, companyName: e.target.value })),
            })}
            {field(L === "es" ? "Área de trabajo" : "Work area", {
              required: true,
              value: business.department,
              onChange: (e) =>
                setBusiness((b) => ({ ...b, department: e.target.value })),
            })}
            {field(L === "es" ? "RFC / Tax ID" : "Tax ID / RFC", {
              required: true,
              value: business.taxId,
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

            <p className="pt-2 text-xs font-semibold uppercase tracking-wider text-accent-glow">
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
                  ? "No encontramos ese C.P. Completa municipio, estado y colonia manualmente."
                  : "ZIP not found. Enter municipality, state, and neighborhood manually."}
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
                  {field(
                    L === "es" ? "Número exterior" : "Exterior number",
                    {
                      required: true,
                      value: business.exteriorNumber,
                      onChange: (e) =>
                        setBusiness((b) => ({
                          ...b,
                          exteriorNumber: e.target.value,
                        })),
                    },
                  )}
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
                ? "ID de contacto corporativo"
                : "Corporate contact ID",
              {
                required: true,
                value: business.corporateContactId,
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
              autoComplete: "email",
              value: business.corporateEmail,
              onChange: (e) =>
                setBusiness((b) => ({
                  ...b,
                  corporateEmail: e.target.value,
                })),
            })}
            <p className={`-mt-2 text-xs ${accountMutedClass}`}>
              {L === "es"
                ? "Este correo será tu acceso a la cuenta."
                : "This email will be used to sign in."}
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              {field(
                L === "es" ? "Teléfono corporativo" : "Corporate phone",
                {
                  type: "tel",
                  required: true,
                  value: business.corporatePhone,
                  onChange: (e) =>
                    setBusiness((b) => ({
                      ...b,
                      corporatePhone: e.target.value,
                    })),
                },
              )}
              {field(L === "es" ? "Extensión (opcional)" : "Ext (optional)", {
                value: business.corporateExt,
                onChange: (e) =>
                  setBusiness((b) => ({
                    ...b,
                    corporateExt: e.target.value,
                  })),
              })}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {field(L === "es" ? "Contraseña" : "Password", {
                type: "password",
                required: true,
                minLength: PASSWORD_MIN_LENGTH,
                autoComplete: "new-password",
                value: business.password,
                onChange: (e) =>
                  setBusiness((b) => ({ ...b, password: e.target.value })),
              })}
              {field(
                L === "es" ? "Confirmar contraseña" : "Confirm password",
                {
                  type: "password",
                  required: true,
                  minLength: PASSWORD_MIN_LENGTH,
                  autoComplete: "new-password",
                  value: business.passwordConfirm,
                  onChange: (e) =>
                    setBusiness((b) => ({
                      ...b,
                      passwordConfirm: e.target.value,
                    })),
                },
              )}
            </div>
          </>
        )}

        <p className={`text-xs ${accountMutedClass}`}>
          {passwordPolicyHint(L)}
        </p>
        <TurnstileField
          className="flex justify-center"
          onToken={setCaptchaToken}
        />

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
          {t.submit[L]}
        </button>
      </form>

      <p className={`mt-6 text-center ${accountMutedClass}`}>
        {t.hasAccount[L]}{" "}
        <Link
          href={loginHref}
          className="font-semibold text-accent-glow hover:text-accent"
        >
          {t.login[L]}
        </Link>
      </p>
    </div>
  );
}
