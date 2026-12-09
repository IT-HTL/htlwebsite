"use client";

import { AccountWorkspace } from "@/components/account/AccountWorkspace";
import { AccountSection } from "@/components/account/panel/AccountSection";
import { useLanguage } from "@/contexts/language-context";

export default function CuentaPanelCuentaPage() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  return (
    <AccountWorkspace
      title={L === "es" ? "Cuenta" : "Account"}
      subtitle={
        L === "es"
          ? "Administra tus datos, direcciones, preferencias y favoritos."
          : "Manage your details, addresses, preferences, and favorites."
      }
    >
      <AccountSection />
    </AccountWorkspace>
  );
}
