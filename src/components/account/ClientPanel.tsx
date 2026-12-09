/**
 * Panel de Cliente — menú rápido (drawer). Cada opción navega a su pantalla.
 * Móvil: rejilla 2 columnas compacta. Desktop: tiles más amplios.
 */

"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  BadgePercent,
  Bell,
  ReceiptText,
  FileText,
  Gift,
  Receipt,
  LogOut,
  Shield,
  ShoppingCart,
  UserRound,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";

import { ACCOUNT_PANEL_ROUTES } from "@/components/account/AccountWorkspace";
import { cx } from "@/components/account/account-styles";
import { useAuth } from "@/contexts/auth-context";
import { useLanguage } from "@/contexts/language-context";
import { authLeaveCopy } from "@/lib/auth-transition-copy";

const tiles: {
  href: string;
  icon: typeof UserRound;
  es: string;
  en: string;
  descEs: string;
  descEn: string;
}[] = [
  {
    href: ACCOUNT_PANEL_ROUTES.account,
    icon: UserRound,
    es: "Cuenta",
    en: "Account",
    descEs: "Datos y preferencias",
    descEn: "Details and preferences",
  },
  {
    href: ACCOUNT_PANEL_ROUTES.cart,
    icon: ShoppingCart,
    es: "Carrito",
    en: "Cart",
    descEs: "Cotizar productos",
    descEn: "Quote products",
  },
  {
    href: ACCOUNT_PANEL_ROUTES.orders,
    icon: ReceiptText,
    es: "Facturas",
    en: "Invoices",
    descEs: "Pedidos pagados",
    descEn: "Paid orders",
  },
  {
    href: ACCOUNT_PANEL_ROUTES.quotes,
    icon: FileText,
    es: "Cotizaciones",
    en: "Quotes",
    descEs: "Respuestas de HTL",
    descEn: "HTL replies",
  },
  {
    href: ACCOUNT_PANEL_ROUTES.purchases,
    icon: Receipt,
    es: "Compras",
    en: "Purchases",
    descEs: "Pago y comprobante",
    descEn: "Payment and receipt",
  },
  {
    href: ACCOUNT_PANEL_ROUTES.security,
    icon: Shield,
    es: "Seguridad",
    en: "Security",
    descEs: "Acceso y 2FA",
    descEn: "Access and 2FA",
  },
  {
    href: ACCOUNT_PANEL_ROUTES.offers,
    icon: Gift,
    es: "Ofertas",
    en: "Offers",
    descEs: "Promociones",
    descEn: "Promotions",
  },
  {
    href: ACCOUNT_PANEL_ROUTES.discounts,
    icon: BadgePercent,
    es: "Descuentos",
    en: "Discounts",
    descEs: "Códigos",
    descEn: "Codes",
  },
  {
    href: ACCOUNT_PANEL_ROUTES.notifications,
    icon: Bell,
    es: "Avisos",
    en: "Alerts",
    descEs: "Notificaciones",
    descEn: "Notifications",
  },
];

export function ClientPanel() {
  const reduceMotion = useReducedMotion();
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const router = useRouter();
  const {
    panelOpen,
    setPanelOpen,
    profile,
    displayLabel,
    signOut,
    beginAuthLeave,
    endAuthTransition,
    cancelAuthTransition,
  } = useAuth();

  function go(href: string) {
    setPanelOpen(false);
    router.push(href);
  }

  async function handleSignOut() {
    setPanelOpen(false);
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
    <AnimatePresence>
      {panelOpen && (
        <>
          <motion.button
            key="client-panel-backdrop"
            type="button"
            aria-label={L === "es" ? "Cerrar panel" : "Close panel"}
            className="fixed inset-0 z-[110] bg-black/70 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPanelOpen(false)}
          />
          <motion.aside
            key="client-panel-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={L === "es" ? "Panel de cliente" : "Customer panel"}
            initial={
              reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0.85, y: "8%" }
            }
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: "6%" }}
            transition={{ type: "spring", damping: 28, stiffness: 320 }}
            className="fixed inset-x-0 bottom-0 z-[111] flex max-h-[min(92dvh,720px)] w-full flex-col rounded-t-3xl border border-onSurface/10 bg-graphite shadow-2xl sm:inset-y-0 sm:left-auto sm:right-0 sm:max-h-none sm:w-full sm:max-w-md sm:rounded-none sm:border-l sm:border-t-0 md:max-w-lg"
          >
            <div
              className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-onSurface/20 sm:hidden"
              aria-hidden
            />

            <header className="flex items-center gap-2 border-b border-onSurface/10 px-4 py-3 sm:px-5 sm:py-3.5 sm:pt-[max(0.85rem,env(safe-area-inset-top))]">
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-base font-semibold text-heading">
                  {L === "es" ? "Panel de cliente" : "Customer panel"}
                </p>
                <p className="truncate text-xs text-steel">
                  {profile?.public_client_id
                    ? `${profile.public_client_id} · ${displayLabel}`
                    : displayLabel}
                </p>
              </div>
              <button
                type="button"
                className="rounded-lg p-2 text-steel hover:bg-onSurface/5 hover:text-frost"
                onClick={() => setPanelOpen(false)}
                aria-label={L === "es" ? "Cerrar" : "Close"}
              >
                <X className="h-5 w-5" />
              </button>
            </header>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-3 sm:px-5 sm:py-5">
              <div className="grid grid-cols-2 gap-2 sm:gap-3">
                {tiles.map((tile) => {
                  const Icon = tile.icon;
                  return (
                    <button
                      key={tile.href}
                      type="button"
                      onClick={() => go(tile.href)}
                      className={cx(
                        "group flex min-h-[5.75rem] flex-col items-start gap-2 rounded-2xl border border-onSurface/10 bg-onSurface/[0.02] p-3 text-left transition sm:min-h-0 sm:gap-3 sm:p-4",
                        "active:scale-[0.98] hover:border-accent/35 hover:bg-accent/[0.06]",
                      )}
                    >
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-accent/25 bg-accent/10 text-accent-glow sm:h-10 sm:w-10">
                        <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                      </span>
                      <span className="min-w-0">
                        <span className="block font-display text-sm font-semibold leading-tight text-heading group-hover:text-accent-glow">
                          {L === "es" ? tile.es : tile.en}
                        </span>
                        <span className="mt-0.5 block text-[11px] leading-snug text-steel sm:mt-1 sm:text-xs">
                          {L === "es" ? tile.descEs : tile.descEn}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => go(ACCOUNT_PANEL_ROUTES.home)}
                className="mt-3 w-full py-2 text-center text-xs font-semibold text-accent-glow hover:text-accent"
              >
                {L === "es"
                  ? "Ir al inicio del panel →"
                  : "Go to panel home →"}
              </button>
            </div>

            <footer className="border-t border-onSurface/10 p-3 pb-[max(0.85rem,env(safe-area-inset-bottom))] sm:p-4 sm:px-5">
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="inline-flex w-full min-h-11 items-center justify-center gap-2 rounded-full border border-onSurface/12 bg-onSurface/[0.04] text-sm font-semibold text-frost transition hover:border-ember/40 hover:bg-ember/10 hover:text-ember"
              >
                <LogOut className="h-4 w-4" />
                {L === "es" ? "Cerrar sesión" : "Sign out"}
              </button>
            </footer>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
