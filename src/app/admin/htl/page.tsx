/**
 * Hub de la consola staff HTL.
 */

"use client";

import {
  BadgePercent,
  ClipboardList,
  FileText,
  Gift,
  Inbox,
  Mail,
  PackageCheck,
  Receipt,
  Shield,
  ShieldCheck,
  Sparkles,
  Activity,
  Users,
} from "lucide-react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";

import { StaffDashboardSummary } from "@/components/staff/StaffDashboardSummary";
import { useAuth } from "@/contexts/auth-context";
import { useLanguage } from "@/contexts/language-context";

type HubModule = {
  id: string;
  href: string | null;
  ready: boolean;
  icon?: LucideIcon;
  es: string;
  en: string;
  descEs: string;
  descEn: string;
};

export default function AdminHtlPage() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const { staffRole, displayLabel, isAdmin } = useAuth();

  const modules: HubModule[] = [
    {
      id: "clientes",
      href: "/admin/htl/clientes",
      ready: true,
      icon: Users,
      es: "Clientes",
      en: "Customers",
      descEs: "Listado, búsqueda y detalle de perfiles B2C/B2B (solo lectura).",
      descEn: "B2C/B2B profile list, search, and detail (read-only).",
    },
    {
      id: "ofertas",
      href: "/admin/htl/ofertas",
      ready: true,
      icon: Gift,
      es: "Ofertas",
      en: "Offers",
      descEs: "CRUD + notificación al crear/activar.",
      descEn: "CRUD + notify on create/activate.",
    },
    {
      id: "descuentos",
      href: "/admin/htl/descuentos",
      ready: true,
      icon: BadgePercent,
      es: "Códigos",
      en: "Codes",
      descEs: "Códigos globales canjeables.",
      descEn: "Global redeemable codes.",
    },
    {
      id: "especiales",
      href: "/admin/htl/especiales",
      ready: true,
      icon: Sparkles,
      es: "Especiales",
      en: "Specials",
      descEs: "Descuento por cliente + notif + correo.",
      descEn: "Per-customer discount + notify + email.",
    },
    {
      id: "leads",
      href: "/admin/htl/leads",
      ready: true,
      icon: Inbox,
      es: "Leads",
      en: "Leads",
      descEs: "Bandeja de cotizaciones TME, paletizador y seguimiento ops.",
      descEn: "TME quotes, palletizer leads, and ops follow-up inbox.",
    },
    {
      id: "cotizaciones",
      href: "/admin/htl/cotizaciones",
      ready: true,
      icon: Receipt,
      es: "Cotizaciones",
      en: "Quotes",
      descEs: "Responde precio, disponibilidad y nota. Configura los correos que reciben solicitudes.",
      descEn: "Reply with price, availability, and a note. Configure who receives new quotes.",
    },
    {
      id: "compras",
      href: "/admin/htl/compras",
      ready: true,
      icon: PackageCheck,
      es: "Compras",
      en: "Purchases",
      descEs: "Revisa el comprobante y valida el pago antes de pasar la compra a entrega.",
      descEn: "Review the receipt and validate the payment before moving the purchase to delivery.",
    },
    {
      id: "auditoria",
      href: "/admin/htl/auditoria",
      ready: true,
      icon: ClipboardList,
      es: "Auditoría",
      en: "Audit",
      descEs: "Eventos de seguridad (login, MFA, recuperación, etc.).",
      descEn: "Security events (login, MFA, recovery, etc.).",
    },
    {
      id: "actividad",
      href: "/admin/htl/actividad",
      ready: true,
      icon: Activity,
      es: "Actividad",
      en: "Activity",
      descEs: "Acciones de negocio: ofertas, correos, descuentos, blog.",
      descEn: "Business actions: offers, emails, discounts, blog.",
    },
    {
      id: "blog",
      href: "/admin/htl/blog",
      ready: true,
      icon: FileText,
      es: "Blog",
      en: "Blog",
      descEs: "Listado, edición, archivado y nuevas publicaciones.",
      descEn: "List, edit, archive, and create posts.",
    },
    ...(isAdmin
      ? [
          {
            id: "correos",
            href: "/admin/htl/correos",
            ready: true,
            icon: Mail,
            es: "Correos HTML",
            en: "HTML emails",
            descEs:
              "Plantillas .html (firmas/comunicados), vista previa sin alterar y envío a clientes.",
            descEn:
              ".html templates (signatures/announcements), unmodified preview and send to customers.",
          } satisfies HubModule,
          {
            id: "staff",
            href: "/admin/htl/staff",
            ready: true,
            icon: Shield,
            es: "Equipo staff",
            en: "Staff team",
            descEs: "Promover ops/admin o revocar acceso (MFA en cada cambio).",
            descEn: "Promote ops/admin or revoke access (MFA on each change).",
          } satisfies HubModule,
        ]
      : []),
  ];

  return (
    <div className="space-y-6">
      <header>
        <div className="flex items-start gap-3">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent-glow">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-semibold text-heading sm:text-3xl">
              {L === "es" ? "Consola de operaciones" : "Operations console"}
            </h1>
            <p className="mt-1 text-sm text-steel">
              {L === "es"
                ? `Sesión staff activa (${staffRole ?? "—"}) · ${displayLabel}`
                : `Active staff session (${staffRole ?? "—"}) · ${displayLabel}`}
            </p>
          </div>
        </div>
      </header>

      <StaffDashboardSummary />

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {modules.map((mod) => {
          const Icon = mod.icon;
          const body = (
            <>
              <div className="flex items-center justify-between gap-2">
                <h2 className="inline-flex items-center gap-2 font-display text-base font-semibold text-heading">
                  {Icon ? (
                    <Icon className="h-4 w-4 text-accent-glow" />
                  ) : null}
                  {L === "es" ? mod.es : mod.en}
                </h2>
                <span className="rounded-full border border-onSurface/12 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide text-steel">
                  {mod.ready
                    ? L === "es"
                      ? "Listo"
                      : "Ready"
                    : L === "es"
                      ? "Pronto"
                      : "Soon"}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-steel">
                {L === "es" ? mod.descEs : mod.descEn}
              </p>
            </>
          );

          if (mod.href) {
            return (
              <Link
                key={mod.id}
                id={mod.id}
                href={mod.href}
                className="rounded-2xl border border-accent/25 bg-graphite/60 p-4 shadow-glass backdrop-blur-xl transition hover:border-accent/40 hover:bg-accent/[0.06]"
              >
                {body}
              </Link>
            );
          }

          return (
            <article
              key={mod.id}
              id={mod.id}
              className="rounded-2xl border border-onSurface/10 bg-graphite/60 p-4 shadow-glass backdrop-blur-xl"
            >
              {body}
            </article>
          );
        })}
      </section>
    </div>
  );
}
