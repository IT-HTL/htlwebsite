"use client";

import { AccountWorkspace } from "@/components/account/AccountWorkspace";
import { DiscountsSection } from "@/components/account/panel/DiscountsSection";
import { useLanguage } from "@/contexts/language-context";

export default function CuentaPanelDescuentosPage() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  return (
    <AccountWorkspace
      title={L === "es" ? "Códigos de descuento" : "Discount codes"}
      subtitle={
        L === "es"
          ? "Consulta tus descuentos activos o canjea un código promocional."
          : "View active discounts or redeem a promotional code."
      }
    >
      <DiscountsSection />
    </AccountWorkspace>
  );
}
