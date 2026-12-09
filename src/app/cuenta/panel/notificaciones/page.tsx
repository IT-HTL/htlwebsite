"use client";

import { AccountWorkspace } from "@/components/account/AccountWorkspace";
import { NotificationsSection } from "@/components/account/panel/NotificationsSection";
import { useLanguage } from "@/contexts/language-context";

export default function CuentaPanelNotificacionesPage() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  return (
    <AccountWorkspace
      title={L === "es" ? "Notificaciones" : "Notifications"}
      subtitle={
        L === "es"
          ? "Historial de avisos de tu cuenta HTL."
          : "History of alerts for your HTL account."
      }
    >
      <NotificationsSection />
    </AccountWorkspace>
  );
}
