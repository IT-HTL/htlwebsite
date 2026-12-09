/**
 * Estado de idioma (`es` | `en`) para toda la app cliente.
 *
 * - La elección explícita (ES/EN o preferencia de cuenta) se guarda en
 *   `localStorage` (`htl-locale`) y en la cookie homónima, para que el
 *   middleware mantenga ese idioma al cambiar de página.
 * - `applyRouteLocale` solo alinea la UI con la ruta; no pisa la preferencia.
 */

"use client";

import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  persistLocalePreference,
  readLocalePreference,
  type Locale,
} from "@/lib/locale-path";

type LanguageContextValue = {
  locale: Locale;
  /** Elección del usuario: persiste y se mantiene al navegar. */
  setLocale: (locale: Locale) => void;
  /** Alinea la UI con la ruta actual sin guardar preferencia. */
  applyRouteLocale: (locale: Locale) => void;
  /** Sube en cada `setLocale`, aunque el idioma no cambie. */
  localeEpoch: number;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

function applyDocumentLang(next: Locale) {
  if (typeof document === "undefined") return;
  document.documentElement.lang = next === "es" ? "es" : "en";
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("es");
  const [localeEpoch, setLocaleEpoch] = useState(0);

  useLayoutEffect(() => {
    const stored = readLocalePreference();
    if (!stored) return;
    setLocaleState(stored);
    applyDocumentLang(stored);
  }, []);

  const setLocale = useCallback((next: Locale) => {
    persistLocalePreference(next);
    setLocaleState(next);
    setLocaleEpoch((n) => n + 1);
    applyDocumentLang(next);
  }, []);

  const applyRouteLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    applyDocumentLang(next);
  }, []);

  const value = useMemo(
    () => ({ locale, setLocale, applyRouteLocale, localeEpoch }),
    [locale, setLocale, applyRouteLocale, localeEpoch],
  );

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return ctx;
}
