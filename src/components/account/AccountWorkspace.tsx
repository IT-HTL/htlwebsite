/**
 * Shell de pantallas del área de cliente (/cuenta/panel/*).
 * Móvil: nav sticky horizontal. Desktop: sidebar.
 */

"use client";

import {
  BadgePercent,
  Bell,
  ReceiptText,
  FileText,
  Gift,
  Receipt,
  Loader2,
  LogOut,
  Shield,
  ShoppingCart,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";

import { cx } from "@/components/account/account-styles";
import { useAuth } from "@/contexts/auth-context";
import { useLanguage } from "@/contexts/language-context";
import { authLeaveCopy } from "@/lib/auth-transition-copy";

const nav = [
  {
    href: "/cuenta/panel/cuenta",
    id: "account",
    icon: UserRound,
    es: "Cuenta",
    en: "Account",
  },
  {
    href: "/cuenta/carrito",
    id: "cart",
    icon: ShoppingCart,
    es: "Carrito",
    en: "Cart",
  },
  {
    href: "/cuenta/panel/ordenes",
    id: "orders",
    icon: ReceiptText,
    es: "Facturas",
    en: "Invoices",
  },
  {
    href: "/cuenta/panel/cotizaciones",
    id: "quotes",
    icon: FileText,
    es: "Cotizaciones",
    en: "Quotes",
  },
  {
    href: "/cuenta/panel/compras",
    id: "purchases",
    icon: Receipt,
    es: "Compras",
    en: "Purchases",
  },
  {
    href: "/cuenta/panel/seguridad",
    id: "security",
    icon: Shield,
    es: "Seguridad",
    en: "Security",
  },
  {
    href: "/cuenta/panel/ofertas",
    id: "offers",
    icon: Gift,
    es: "Ofertas",
    en: "Offers",
  },
  {
    href: "/cuenta/panel/descuentos",
    id: "discounts",
    icon: BadgePercent,
    es: "Descuentos",
    en: "Discounts",
  },
  {
    href: "/cuenta/panel/notificaciones",
    id: "notifications",
    icon: Bell,
    es: "Avisos",
    en: "Alerts",
  },
] as const;

export function AccountWorkspace({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const pathname = usePathname();
  const router = useRouter();
  const {
    configured,
    loading,
    user,
    profile,
    displayLabel,
    signOut,
    authTransition,
    beginAuthLeave,
    endAuthTransition,
    cancelAuthTransition,
  } = useAuth();
  const intentionalSignOutRef = useRef(false);

  useEffect(() => {
    if (!configured) return;
    if (
      !loading &&
      !user &&
      !authTransition &&
      !intentionalSignOutRef.current
    ) {
      router.replace("/cuenta/login");
    }
  }, [configured, loading, user, authTransition, router]);

  async function handleSignOut() {
    intentionalSignOutRef.current = true;
    beginAuthLeave(authLeaveCopy(L));
    try {
      await signOut();
      await endAuthTransition();
      router.push("/");
    } catch {
      intentionalSignOutRef.current = false;
      cancelAuthTransition();
    }
  }

  if (!configured || loading || (!user && !authTransition)) {
    return (
      <main className="relative flex min-h-[70vh] items-center justify-center px-4">
        <Loader2 className="h-6 w-6 animate-spin text-steel" />
      </main>
    );
  }

  if (!user) {
    return (
      <main className="relative flex min-h-[70vh] items-center justify-center px-4" />
    );
  }

  const labelOf = (item: (typeof nav)[number]) => (L === "es" ? item.es : item.en);
  const desktopNav = [...nav].sort(
    (a, b) => labelOf(b).length - labelOf(a).length,
  );

  function renderNav(
    items: ReadonlyArray<(typeof nav)[number]>,
    layout: "row" | "stack",
  ) {
    const stacked = layout === "stack";
    return (
      <ul
        className={
          stacked
            ? "flex flex-col gap-1"
            : "flex gap-1.5 overflow-x-auto px-0.5 pb-0.5 [-ms-overflow-style:none] [scrollbar-width:none] snap-x snap-mandatory [&::-webkit-scrollbar]:hidden"
        }
      >
        {items.map((item) => {
          const Icon = item.icon;
          const active = pathname.startsWith(item.href);
          return (
            <li key={item.href} className={stacked ? "w-full" : "shrink-0 snap-start"}>
              <Link
                href={item.href}
                className={cx(
                  "flex items-center gap-2 text-sm font-semibold transition",
                  stacked
                    ? "rounded-xl px-3 py-2.5"
                    : "rounded-full px-3 py-2",
                  active
                    ? "bg-accent/15 text-accent-glow ring-1 ring-accent/30"
                    : stacked
                      ? "text-steel hover:bg-onSurface/[0.06] hover:text-frost"
                      : "bg-onSurface/[0.03] text-steel hover:bg-onSurface/[0.06] hover:text-frost",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="whitespace-nowrap">{labelOf(item)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <main className="relative min-h-[calc(100dvh-4rem)]">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgb(var(--accent-rgb)/0.12),transparent_55%)]"
        aria-hidden
      />
      <div className="relative mx-auto w-full max-w-6xl px-3 py-5 sm:px-6 sm:py-8 lg:grid lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-8 lg:px-8 lg:py-10">
        {/* Mobile identity + sticky nav */}
        <div className="mb-4 lg:hidden">
          <div className="mb-3 flex items-center justify-between gap-3 rounded-2xl border border-onSurface/10 bg-graphite/70 px-3.5 py-3 shadow-glass backdrop-blur-xl">
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-semibold text-heading">
                {displayLabel}
              </p>
              <p className="truncate text-[11px] text-steel">
                {profile?.public_client_id ?? user.email}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-onSurface/12 px-3 text-xs font-semibold text-steel transition hover:border-ember/40 hover:text-ember"
            >
              <LogOut className="h-3.5 w-3.5" />
              {L === "es" ? "Salir" : "Out"}
            </button>
          </div>
          <nav
            aria-label={L === "es" ? "Secciones de cuenta" : "Account sections"}
            className="sticky top-[calc(env(safe-area-inset-top)+3.25rem)] z-20 -mx-1 rounded-2xl border border-onSurface/10 bg-graphite/90 px-2 py-2 shadow-glass backdrop-blur-xl"
          >
            {renderNav(nav, "row")}
          </nav>
        </div>

        {/* Desktop sidebar */}
        <aside className="hidden lg:sticky lg:top-24 lg:block lg:self-start">
          <div className="rounded-2xl border border-onSurface/10 bg-graphite/70 p-4 shadow-glass backdrop-blur-xl">
            <div className="mb-4 border-b border-onSurface/10 px-1 pb-3">
              <p className="truncate font-display text-sm font-semibold text-heading">
                {displayLabel}
              </p>
              <p className="truncate text-[11px] text-steel">
                {profile?.public_client_id ?? user.email}
              </p>
            </div>
            <nav
              aria-label={
                L === "es" ? "Secciones de cuenta" : "Account sections"
              }
            >
              {renderNav(desktopNav, "stack")}
            </nav>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="mt-3 inline-flex w-full min-h-11 items-center justify-center gap-2 rounded-full border border-onSurface/12 bg-onSurface/[0.04] text-sm font-semibold text-frost transition hover:border-ember/40 hover:bg-ember/10 hover:text-ember"
            >
              <LogOut className="h-4 w-4" />
              {L === "es" ? "Cerrar sesión" : "Sign out"}
            </button>
            <Link
              href="/"
              className="mt-2 block text-center text-xs font-semibold text-accent-glow hover:text-accent"
            >
              {L === "es" ? "Volver al sitio" : "Back to site"}
            </Link>
          </div>
        </aside>

        <section className="min-w-0">
          <header className="mb-4 sm:mb-6">
            <h1 className="font-display text-xl font-semibold text-heading sm:text-3xl">
              {title}
            </h1>
            {subtitle ? (
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-steel sm:mt-1.5 sm:text-sm">
                {subtitle}
              </p>
            ) : null}
          </header>
          <div className="rounded-2xl border border-onSurface/10 bg-graphite/60 p-3.5 shadow-glass backdrop-blur-xl sm:p-6">
            {children}
          </div>
          <Link
            href="/"
            className="mt-4 block text-center text-xs font-semibold text-accent-glow hover:text-accent lg:hidden"
          >
            {L === "es" ? "Volver al sitio" : "Back to site"}
          </Link>
        </section>
      </div>
    </main>
  );
}

export const ACCOUNT_PANEL_ROUTES = {
  home: "/cuenta/panel",
  account: "/cuenta/panel/cuenta",
  cart: "/cuenta/carrito",
  orders: "/cuenta/panel/ordenes",
  quotes: "/cuenta/panel/cotizaciones",
  purchases: "/cuenta/panel/compras",
  security: "/cuenta/panel/seguridad",
  offers: "/cuenta/panel/ofertas",
  discounts: "/cuenta/panel/descuentos",
  notifications: "/cuenta/panel/notificaciones",
} as const;
