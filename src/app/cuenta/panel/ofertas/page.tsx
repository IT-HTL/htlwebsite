"use client";

import { AccountWorkspace } from "@/components/account/AccountWorkspace";
import { OffersSection } from "@/components/account/panel/OffersSection";
import { useLanguage } from "@/contexts/language-context";

export default function CuentaPanelOfertasPage() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  return (
    <AccountWorkspace
      title={L === "es" ? "Ofertas" : "Offers"}
      subtitle={
        L === "es"
          ? "Promociones pensadas para ti y del catálogo global HTL."
          : "Promotions for you and from the global HTL catalog."
      }
    >
      <OffersSection />
    </AccountWorkspace>
  );
}
