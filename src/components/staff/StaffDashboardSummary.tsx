/**
 * Resumen operativo del hub staff.
 */

"use client";

import {
  AlertTriangle,
  BadgePercent,
  ClipboardList,
  Gift,
  Inbox,
  Loader2,
  Mail,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { cx } from "@/components/account/account-styles";
import { useAuth } from "@/contexts/auth-context";
import { useLanguage } from "@/contexts/language-context";
import { auditTypeLabel } from "@/lib/staff-audit";

type Summary = {
  pendingCustomers: number;
  activeOffers: number;
  expiringOffers: number;
  activeCodes: number;
  expiringCodes: number;
  newLeads: number;
  criticalAudit: {
    id: string;
    event_type: string;
    created_at: string;
  }[];
  recentEmailSends: {
    id: string;
    recipient_email: string;
    subject: string;
    created_at: string;
    delivery_status: string | null;
  }[];
};

function StatCard({
  href,
  label,
  value,
  hint,
  tone = "default",
}: {
  href: string;
  label: string;
  value: number;
  hint?: string;
  tone?: "default" | "warn";
}) {
  return (
    <Link
      href={href}
      className={cx(
        "rounded-2xl border p-4 shadow-glass backdrop-blur-xl transition hover:border-accent/40",
        tone === "warn"
          ? "border-ember/25 bg-ember/[0.06]"
          : "border-onSurface/10 bg-graphite/60",
      )}
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-steel">
        {label}
      </p>
      <p
        className={cx(
          "mt-1 font-display text-3xl font-semibold",
          tone === "warn" ? "text-ember" : "text-heading",
        )}
      >
        {value}
      </p>
      {hint ? <p className="mt-1 text-xs text-steel">{hint}</p> : null}
    </Link>
  );
}

function formatWhen(iso: string, L: "es" | "en") {
  try {
    return new Date(iso).toLocaleString(L === "es" ? "es-MX" : "en-US", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export function StaffDashboardSummary() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const { isAdmin } = useAuth();
  const [data, setData] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/staff/dashboard/summary", {
          cache: "no-store",
        });
        const json = (await res.json()) as {
          ok?: boolean;
          error?: string;
          pendingCustomers?: number;
          activeOffers?: number;
          expiringOffers?: number;
          activeCodes?: number;
          expiringCodes?: number;
          newLeads?: number;
          criticalAudit?: Summary["criticalAudit"];
          recentEmailSends?: Summary["recentEmailSends"];
        };
        if (cancelled) return;
        if (!res.ok || !json.ok) {
          setError(json.error ?? "load_failed");
          setData(null);
          return;
        }
        setData({
          pendingCustomers: json.pendingCustomers ?? 0,
          activeOffers: json.activeOffers ?? 0,
          expiringOffers: json.expiringOffers ?? 0,
          activeCodes: json.activeCodes ?? 0,
          expiringCodes: json.expiringCodes ?? 0,
          newLeads: json.newLeads ?? 0,
          criticalAudit: json.criticalAudit ?? [],
          recentEmailSends: json.recentEmailSends ?? [],
        });
      } catch {
        if (!cancelled) setError("load_failed");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-accent-glow" />
      </div>
    );
  }

  if (error || !data) {
    return null;
  }

  return (
    <section className="space-y-4">
      <h2 className="font-display text-lg font-semibold text-heading">
        {L === "es" ? "Resumen operativo" : "Operations summary"}
      </h2>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <StatCard
          href="/admin/htl/leads?status=new"
          label={L === "es" ? "Leads nuevos" : "New leads"}
          value={data.newLeads}
          tone={data.newLeads > 0 ? "warn" : "default"}
        />
        <StatCard
          href="/admin/htl/clientes?status=pending"
          label={L === "es" ? "Clientes pendientes" : "Pending customers"}
          value={data.pendingCustomers}
          tone={data.pendingCustomers > 0 ? "warn" : "default"}
        />
        <StatCard
          href="/admin/htl/ofertas?active=true"
          label={L === "es" ? "Ofertas activas" : "Active offers"}
          value={data.activeOffers}
        />
        <StatCard
          href="/admin/htl/ofertas?active=true"
          label={L === "es" ? "Ofertas por vencer" : "Offers expiring"}
          value={data.expiringOffers}
          hint={L === "es" ? "Próx. 14 días" : "Next 14 days"}
          tone={data.expiringOffers > 0 ? "warn" : "default"}
        />
        <StatCard
          href="/admin/htl/descuentos?active=true"
          label={L === "es" ? "Códigos por vencer" : "Codes expiring"}
          value={data.expiringCodes}
          hint={`${data.activeCodes} ${L === "es" ? "activos" : "active"}`}
          tone={data.expiringCodes > 0 ? "warn" : "default"}
        />
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <div className="rounded-2xl border border-onSurface/10 bg-graphite/60 p-4 shadow-glass backdrop-blur-xl">
          <div className="mb-3 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-ember" />
            <h3 className="text-sm font-semibold text-heading">
              {L === "es" ? "Auditoría crítica reciente" : "Recent critical audit"}
            </h3>
            <Link
              href="/admin/htl/auditoria"
              className="ml-auto text-xs font-semibold text-accent-glow hover:underline"
            >
              {L === "es" ? "Ver todo" : "View all"}
            </Link>
          </div>
          {data.criticalAudit.length === 0 ? (
            <p className="text-sm text-steel">
              {L === "es" ? "Sin eventos críticos recientes." : "No recent critical events."}
            </p>
          ) : (
            <ul className="space-y-2">
              {data.criticalAudit.map((row) => (
                <li
                  key={row.id}
                  className="rounded-xl border border-onSurface/10 bg-onSurface/[0.03] px-3 py-2"
                >
                  <p className="text-sm font-medium text-heading">
                    {auditTypeLabel(String(row.event_type), L)}
                  </p>
                  <p className="text-xs text-steel">
                    {formatWhen(row.created_at, L)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        {isAdmin ? (
          <div className="rounded-2xl border border-onSurface/10 bg-graphite/60 p-4 shadow-glass backdrop-blur-xl">
            <div className="mb-3 flex items-center gap-2">
              <Mail className="h-4 w-4 text-accent-glow" />
              <h3 className="text-sm font-semibold text-heading">
                {L === "es" ? "Correos recientes" : "Recent emails"}
              </h3>
              <Link
                href="/admin/htl/correos"
                className="ml-auto text-xs font-semibold text-accent-glow hover:underline"
              >
                {L === "es" ? "Plantillas" : "Templates"}
              </Link>
            </div>
            {data.recentEmailSends.length === 0 ? (
              <p className="text-sm text-steel">
                {L === "es" ? "Sin envíos recientes." : "No recent sends."}
              </p>
            ) : (
              <ul className="space-y-2">
                {data.recentEmailSends.map((row) => (
                  <li
                    key={row.id}
                    className="rounded-xl border border-onSurface/10 bg-onSurface/[0.03] px-3 py-2"
                  >
                    <p className="truncate text-sm font-medium text-heading">
                      {row.subject}
                    </p>
                    <p className="truncate text-xs text-steel">
                      {row.recipient_email} · {formatWhen(row.created_at, L)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : (
          <div className="rounded-2xl border border-onSurface/10 bg-graphite/60 p-4 shadow-glass backdrop-blur-xl">
            <div className="mb-2 flex items-center gap-2">
              <Users className="h-4 w-4 text-accent-glow" />
              <h3 className="text-sm font-semibold text-heading">
                {L === "es" ? "Accesos rápidos" : "Quick links"}
              </h3>
            </div>
            <ul className="space-y-1.5 text-sm">
              <li>
                <Link href="/admin/htl/clientes" className="text-accent-glow hover:underline">
                  {L === "es" ? "Clientes" : "Customers"}
                </Link>
              </li>
              <li>
                <Link href="/admin/htl/especiales" className="text-accent-glow hover:underline">
                  {L === "es" ? "Descuentos especiales" : "Special discounts"}
                </Link>
              </li>
              <li>
                <Link href="/admin/htl/blog" className="text-accent-glow hover:underline">
                  Blog
                </Link>
              </li>
            </ul>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2 text-xs text-steel">
        <span className="inline-flex items-center gap-1">
          <Gift className="h-3.5 w-3.5" />
          {L === "es" ? "Ofertas" : "Offers"}
        </span>
        <span className="inline-flex items-center gap-1">
          <BadgePercent className="h-3.5 w-3.5" />
          {L === "es" ? "Códigos" : "Codes"}
        </span>
        <span className="inline-flex items-center gap-1">
          <ClipboardList className="h-3.5 w-3.5" />
          {L === "es" ? "Auditoría" : "Audit"}
        </span>
      </div>
    </section>
  );
}
