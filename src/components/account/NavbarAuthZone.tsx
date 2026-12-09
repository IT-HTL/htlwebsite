/**
 * Zona de sesión en Navbar: notificaciones + panel (iconos).
 * Staff ve enlace discreto a la consola HTL.
 */

"use client";

import { Shield, UserRound } from "lucide-react";
import Link from "next/link";

import { NotificationsDropdown } from "@/components/account/NotificationsDropdown";
import { useAuth } from "@/contexts/auth-context";
import { useLanguage } from "@/contexts/language-context";
import { localePath } from "@/lib/locale-path";

type Props = {
  compact?: boolean;
};

export function NavbarAuthZone({ compact = false }: Props) {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const {
    configured,
    loading,
    user,
    profile,
    displayLabel,
    openPanel,
    isStaff,
  } = useAuth();

  if (loading && configured) {
    return (
      <div className="h-9 w-9 shrink-0 animate-pulse rounded-full bg-onSurface/10" aria-hidden />
    );
  }

  if (!user) {
    return (
      <Link
        href={localePath("/cuenta/login", L)}
        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-onSurface/12 bg-onSurface/6 text-frost transition hover:border-accent/40 hover:bg-accent/10 hover:text-accent-glow"
        aria-label={L === "es" ? "Cuenta / Iniciar sesión" : "Account / Sign in"}
        title={L === "es" ? "Cuenta" : "Account"}
      >
        <UserRound className="h-4 w-4" />
      </Link>
    );
  }

  const welcomeId = profile?.public_client_id || displayLabel;

  return (
    <div className="flex shrink-0 items-center gap-1">
      {isStaff ? (
        <Link
          href="/admin/htl"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-onSurface/12 bg-onSurface/6 text-frost transition hover:border-accent/40 hover:bg-accent/10 hover:text-accent-glow"
          aria-label={L === "es" ? "Consola HTL" : "HTL Console"}
          title={L === "es" ? "Consola HTL" : "HTL Console"}
        >
          <Shield className="h-4 w-4" />
        </Link>
      ) : null}
      {!compact && <NotificationsDropdown />}
      <button
        type="button"
        onClick={() => openPanel("home")}
        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-accent/35 bg-accent/15 text-accent-glow transition hover:bg-accent/25"
        aria-label={L === "es" ? "Abrir panel de cliente" : "Open customer panel"}
        title={
          welcomeId
            ? `${L === "es" ? "Bienvenido" : "Welcome"}, ${welcomeId}`
            : L === "es"
              ? "Mi panel"
              : "My panel"
        }
      >
        <UserRound className="h-4 w-4" />
      </button>
    </div>
  );
}
