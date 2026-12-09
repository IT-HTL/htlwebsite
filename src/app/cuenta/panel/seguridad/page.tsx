"use client";

import { AccountWorkspace } from "@/components/account/AccountWorkspace";
import { SecuritySection } from "@/components/account/panel/SecuritySection";
import { useLanguage } from "@/contexts/language-context";

export default function CuentaPanelSeguridadPage() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  return (
    <AccountWorkspace
      title={L === "es" ? "Acceso y seguridad" : "Access & security"}
      subtitle={
        L === "es"
          ? "Correo, contraseña, autenticación en dos pasos y sesiones."
          : "Email, password, two-factor authentication, and sessions."
      }
    >
      <SecuritySection />
    </AccountWorkspace>
  );
}
