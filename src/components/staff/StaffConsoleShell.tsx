/**
 * Shell visual de la consola staff HTL (`/admin/htl`).
 */

"use client";

import {
  BadgePercent,
  ClipboardList,
  FileText,
  Gift,
  Globe,
  Inbox,
  LayoutDashboard,
  PackageCheck,
  Receipt,
  LogOut,
  Mail,
  Activity,
  Shield,
  Sparkles,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";

import { BrandLogo } from "@/components/brand/BrandLogo";
import { cx } from "@/components/account/account-styles";
import { useAuth } from "@/contexts/auth-context";
import { useBlogAdminDirty } from "@/contexts/blog-admin-dirty-context";
import { useLanguage } from "@/contexts/language-context";
import { authLeaveCopy } from "@/lib/auth-transition-copy";

const nav = [
  {
    href: "/admin/htl",
    icon: LayoutDashboard,
    es: "Inicio",
    en: "Home",
    exact: true,
  },
  {
    href: "/admin/htl/clientes",
    icon: Users,
    es: "Clientes",
    en: "Customers",
    matchPrefix: "/admin/htl/clientes",
  },
  {
    href: "/admin/htl/ofertas",
    icon: Gift,
    es: "Ofertas",
    en: "Offers",
    matchPrefix: "/admin/htl/ofertas",
  },
  {
    href: "/admin/htl/descuentos",
    icon: BadgePercent,
    es: "Descuentos",
    en: "Discounts",
    matchPrefix: "/admin/htl/descuentos",
  },
  {
    href: "/admin/htl/especiales",
    icon: Sparkles,
    es: "Especiales",
    en: "Specials",
    matchPrefix: "/admin/htl/especiales",
  },
  {
    href: "/admin/htl/leads",
    icon: Inbox,
    es: "Leads",
    en: "Leads",
    matchPrefix: "/admin/htl/leads",
  },
  {
    href: "/admin/htl/cotizaciones",
    icon: Receipt,
    es: "Cotizaciones",
    en: "Quotes",
    matchPrefix: "/admin/htl/cotizaciones",
  },
  {
    href: "/admin/htl/compras",
    icon: PackageCheck,
    es: "Compras",
    en: "Purchases",
    matchPrefix: "/admin/htl/compras",
  },
  {
    href: "/admin/htl/auditoria",
    icon: ClipboardList,
    es: "Auditoría",
    en: "Audit",
    matchPrefix: "/admin/htl/auditoria",
  },
  {
    href: "/admin/htl/actividad",
    icon: Activity,
    es: "Actividad",
    en: "Activity",
    matchPrefix: "/admin/htl/actividad",
  },
  {
    href: "/admin/htl/blog",
    icon: FileText,
    es: "Blog",
    en: "Blog",
    matchPrefix: "/admin/htl/blog",
  },
  {
    href: "/admin/htl/correos",
    icon: Mail,
    es: "Correos",
    en: "Emails",
    matchPrefix: "/admin/htl/correos",
    adminOnly: true,
  },
  {
    href: "/admin/htl/staff",
    icon: Shield,
    es: "Staff",
    en: "Staff",
    matchPrefix: "/admin/htl/staff",
    adminOnly: true,
  },
] as const;

export function StaffConsoleShell({ children }: { children: ReactNode }) {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const pathname = usePathname();
  const router = useRouter();
  const {
    displayLabel,
    staffRole,
    isAdmin,
    signOut,
    beginAuthLeave,
    endAuthTransition,
    cancelAuthTransition,
  } = useAuth();
  const { requestLeave } = useBlogAdminDirty();

  function guardNav(
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) {
    if (!requestLeave(href)) event.preventDefault();
  }

  async function handleSignOut() {
    beginAuthLeave(authLeaveCopy(L));
    try {
      await signOut();
      await endAuthTransition();
      router.push("/");
    } catch {
      cancelAuthTransition();
    }
  }

  return (
    <div className="relative flex min-h-[100dvh] flex-col bg-void text-frost">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgb(var(--accent-rgb)/0.12),transparent_50%)]"
        aria-hidden
      />
      <header className="relative z-10 border-b border-onSurface/10 bg-graphite/80 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-6xl items-center gap-3 px-3 py-3 sm:px-6">
          <Link
            href="/admin/htl"
            className="shrink-0"
            onClick={(e) => guardNav(e, "/admin/htl")}
          >
            <BrandLogo className="h-7 w-auto object-contain sm:h-8" />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-sm font-semibold text-heading sm:text-base">
              {L === "es" ? "Consola HTL" : "HTL Console"}
            </p>
            <p className="truncate text-[11px] text-steel">
              {displayLabel}
              {staffRole ? ` · ${staffRole}` : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border border-onSurface/12 px-3 text-xs font-semibold text-steel transition hover:border-ember/40 hover:text-ember"
          >
            <LogOut className="h-3.5 w-3.5" />
            {L === "es" ? "Salir" : "Sign out"}
          </button>
          <Link
            href="/"
            className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border border-onSurface/12 px-3 text-xs font-semibold text-steel transition hover:border-accent/40 hover:text-accent-glow"
            onClick={(e) => guardNav(e, "/")}
          >
            <Globe className="h-3.5 w-3.5" />
            {L === "es" ? "Sitio" : "Site"}
          </Link>
        </div>
        <nav
          aria-label={L === "es" ? "Secciones staff" : "Staff sections"}
          className="mx-auto w-full max-w-6xl overflow-x-auto px-3 pb-3 sm:px-6 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <ul className="flex gap-1.5">
            {nav.map((item) => {
              if ("adminOnly" in item && item.adminOnly && !isAdmin) {
                return null;
              }
              const Icon = item.icon;
              const active =
                "exact" in item && item.exact
                  ? pathname === item.href
                  : "matchPrefix" in item && item.matchPrefix
                    ? pathname === item.matchPrefix ||
                      pathname.startsWith(`${item.matchPrefix}/`)
                    : false;
              const soon = "soon" in item && item.soon;
              return (
                <li key={item.href} className="shrink-0">
                  {soon ? (
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full border border-onSurface/10 bg-onSurface/[0.03] px-3 py-1.5 text-xs font-semibold text-steel/70"
                      title={
                        L === "es" ? "Próximamente" : "Coming soon"
                      }
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {L === "es" ? item.es : item.en}
                      <span className="font-mono text-[9px] uppercase tracking-wide opacity-80">
                        {L === "es" ? "Pronto" : "Soon"}
                      </span>
                    </span>
                  ) : (
                    <Link
                      href={item.href}
                      onClick={(e) => {
                        if (!active) guardNav(e, item.href);
                      }}
                      className={cx(
                        "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition",
                        active
                          ? "bg-accent/15 text-accent-glow ring-1 ring-accent/30"
                          : "border border-onSurface/10 bg-onSurface/[0.03] text-steel hover:text-frost",
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {L === "es" ? item.es : item.en}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-3 py-6 sm:px-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}
