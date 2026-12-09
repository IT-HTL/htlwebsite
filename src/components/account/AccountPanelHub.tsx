/**
 * Hub visual de /cuenta/panel — tarjetas que llevan a cada pantalla.
 */

"use client";

import {
  BadgePercent,
  Bell,
  ReceiptText,
  FileText,
  Gift,
  Receipt,
  Shield,
  ShoppingCart,
  UserRound,
} from "lucide-react";
import Link from "next/link";

import {
  ACCOUNT_PANEL_ROUTES,
  AccountWorkspace,
} from "@/components/account/AccountWorkspace";
import { cx } from "@/components/account/account-styles";
import { useLanguage } from "@/contexts/language-context";

const tiles = [
  {
    href: ACCOUNT_PANEL_ROUTES.account,
    icon: UserRound,
    es: "Cuenta",
    en: "Account",
    descEs: "Datos, direcciones, preferencias y favoritos",
    descEn: "Details, addresses, preferences and wishlist",
  },
  {
    href: ACCOUNT_PANEL_ROUTES.cart,
    icon: ShoppingCart,
    es: "Carrito",
    en: "Cart",
    descEs: "Productos añadidos y cotización",
    descEn: "Added products and quote request",
  },
  {
    href: ACCOUNT_PANEL_ROUTES.orders,
    icon: ReceiptText,
    es: "Facturas",
    en: "Invoices",
    descEs: "Pedidos pagados, en entrega, y descarga de factura",
    descEn: "Paid orders in delivery, and invoice download",
  },
  {
    href: ACCOUNT_PANEL_ROUTES.quotes,
    icon: FileText,
    es: "Cotizaciones",
    en: "Quotes",
    descEs: "Pendientes y atendidas. Desde aquí realizas la compra.",
    descEn: "Pending and answered. Place the purchase from here.",
  },
  {
    href: ACCOUNT_PANEL_ROUTES.purchases,
    icon: Receipt,
    es: "Compras",
    en: "Purchases",
    descEs: "Orden de compra, transferencia y comprobante",
    descEn: "Purchase order, transfer, and receipt",
  },
  {
    href: ACCOUNT_PANEL_ROUTES.security,
    icon: Shield,
    es: "Acceso y seguridad",
    en: "Access & security",
    descEs: "Correo, contraseña, 2FA y sesiones",
    descEn: "Email, password, 2FA and sessions",
  },
  {
    href: ACCOUNT_PANEL_ROUTES.offers,
    icon: Gift,
    es: "Ofertas",
    en: "Offers",
    descEs: "Promociones globales y personalizadas",
    descEn: "Global and personalized promotions",
  },
  {
    href: ACCOUNT_PANEL_ROUTES.discounts,
    icon: BadgePercent,
    es: "Códigos de descuento",
    en: "Discount codes",
    descEs: "Mis descuentos y canje de códigos",
    descEn: "My discounts and code redemption",
  },
  {
    href: ACCOUNT_PANEL_ROUTES.notifications,
    icon: Bell,
    es: "Notificaciones",
    en: "Notifications",
    descEs: "Historial completo de avisos",
    descEn: "Full notification history",
  },
] as const;

export function AccountPanelHub() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";

  return (
    <AccountWorkspace
      title={L === "es" ? "Panel de cliente" : "Customer panel"}
      subtitle={
        L === "es"
          ? "Elige un apartado para administrarlo en su pantalla completa."
          : "Choose a section to manage it on its full page."
      }
    >
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
        {tiles.map((tile) => {
          const Icon = tile.icon;
          return (
            <Link
              key={tile.href}
              href={tile.href}
              className={cx(
                "group flex min-h-[6.5rem] flex-col items-start gap-2 rounded-2xl border border-onSurface/10 bg-onSurface/[0.02] p-3 text-left transition sm:min-h-0 sm:gap-3 sm:p-5",
                "active:scale-[0.98] hover:border-accent/35 hover:bg-accent/[0.06]",
              )}
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-accent/25 bg-accent/10 text-accent-glow sm:h-11 sm:w-11">
                <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
              </span>
              <span className="min-w-0">
                <span className="block font-display text-sm font-semibold leading-tight text-heading group-hover:text-accent-glow sm:text-base">
                  {L === "es" ? tile.es : tile.en}
                </span>
                <span className="mt-0.5 block text-[11px] leading-snug text-steel sm:mt-1 sm:text-sm">
                  {L === "es" ? tile.descEs : tile.descEn}
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </AccountWorkspace>
  );
}
