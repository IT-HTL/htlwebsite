/**
 * Visor de auditoría — tabla densa, detalle mínimo por defecto.
 * Excel (.xlsx) y datos técnicos solo admin.
 */

"use client";

import {
  ChevronDown,
  ClipboardList,
  Copy,
  Download,
  Loader2,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShieldQuestion,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Fragment,
  useEffect,
  useMemo,
  useState,
  useTransition,
} from "react";

import {
  accountBtnGhostClass,
  accountBtnPrimaryClass,
  accountInputClass,
  cx,
} from "@/components/account/account-styles";
import { PanelEmpty } from "@/components/account/PanelUI";
import { useAuth } from "@/contexts/auth-context";
import { useLanguage } from "@/contexts/language-context";
import { useStaffNotify } from "@/contexts/staff-toast-context";
import { SECURITY_AUDIT_TYPES } from "@/lib/security-audit";
import {
  auditSeverity,
  auditTypeLabel,
  formatAuditIp,
  listStaffAuditEvents,
  resolveAuditUserLabels,
  STAFF_AUDIT_PAGE_SIZE,
  summarizeUserAgent,
  type AuditSeverity,
  type SecurityAuditEvent,
} from "@/lib/staff-audit";
import { createClient } from "@/lib/supabase/client";

/** Claves de meta seguras para mostrar (sin PII / secretos). */
const META_ALLOW = new Set([
  "method",
  "provider",
  "reason",
  "error",
  "channel",
  "source",
  "previous_role",
  "new_role",
  "target_email",
]);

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

function formatWhenFull(iso: string, L: "es" | "en") {
  try {
    return new Date(iso).toLocaleString(L === "es" ? "es-MX" : "en-US", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  } catch {
    return iso;
  }
}

function severityStyles(sev: AuditSeverity) {
  switch (sev) {
    case "critical":
      return {
        dot: "bg-ember",
        badge: "bg-ember/15 text-ember ring-ember/25",
        bar: "bg-ember",
      };
    case "warning":
      return {
        dot: "bg-accent-glow",
        badge: "bg-accent/15 text-accent-glow ring-accent/25",
        bar: "bg-accent",
      };
    case "success":
      return {
        dot: "bg-success",
        badge: "bg-success/15 text-success ring-success/25",
        bar: "bg-success",
      };
    default:
      return {
        dot: "bg-steel",
        badge: "bg-onSurface/[0.06] text-steel ring-onSurface/15",
        bar: "bg-steel/60",
      };
  }
}

function SeverityIcon({ sev }: { sev: AuditSeverity }) {
  const cls = "h-3.5 w-3.5 shrink-0";
  if (sev === "critical") return <ShieldAlert className={cx(cls, "text-ember")} />;
  if (sev === "success") return <ShieldCheck className={cx(cls, "text-success")} />;
  return <ShieldQuestion className={cx(cls, "text-steel")} />;
}

function sanitizeMeta(meta: Record<string, unknown>) {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(meta ?? {})) {
    const key = k.toLowerCase();
    if (!META_ALLOW.has(key)) continue;
    if (typeof v === "string" && (v.includes("@") || v.length > 80)) continue;
    out[k] = v;
  }
  return out;
}

function shortId(id: string) {
  return `${id.slice(0, 8)}…${id.slice(-4)}`;
}

export function StaffAuditList() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const { isAdmin } = useAuth();
  const notify = useStaffNotify();
  const router = useRouter();
  const searchParams = useSearchParams();

  const typeParam = searchParams.get("type") ?? "all";
  const qParam = searchParams.get("q") ?? "";
  const fromParam = searchParams.get("from") ?? "";
  const toParam = searchParams.get("to") ?? "";
  const pageParam = Math.max(0, Number(searchParams.get("page") ?? "0") || 0);

  const [qInput, setQInput] = useState(qParam);
  const [fromInput, setFromInput] = useState(fromParam);
  const [toInput, setToInput] = useState(toParam);
  const [rows, setRows] = useState<SecurityAuditEvent[]>([]);
  const [userMap, setUserMap] = useState<
    Record<string, { email: string; label: string }>
  >({});
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [showTech, setShowTech] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [mfaOpen, setMfaOpen] = useState(false);
  const [mfaCode, setMfaCode] = useState("");
  const [mfaError, setMfaError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    setQInput(qParam);
    setFromInput(fromParam);
    setToInput(toParam);
  }, [qParam, fromParam, toParam]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      setLoading(true);
      const supabase = createClient();
      if (!supabase) {
        if (!cancelled) {
          notify.error(
            L === "es"
              ? "Supabase no configurado."
              : "Supabase is not configured.",
          );
          setLoading(false);
        }
        return;
      }
      try {
        const result = await listStaffAuditEvents(supabase, {
          eventType:
            typeParam === "all"
              ? "all"
              : (typeParam as (typeof SECURITY_AUDIT_TYPES)[number]),
          q: qParam,
          from: fromParam || undefined,
          to: toParam || undefined,
          page: pageParam,
        });
        if (cancelled) return;
        setRows(result.rows);
        setCount(result.count);
        const ids = result.rows
          .map((r) => r.user_id)
          .filter((id): id is string => Boolean(id));
        const labels = await resolveAuditUserLabels(supabase, ids);
        if (!cancelled) setUserMap(labels);
      } catch (e) {
        if (cancelled) return;
        notify.error(
          e instanceof Error
            ? e.message
            : L === "es"
              ? "No se pudo cargar la auditoría."
              : "Could not load audit log.",
        );
        setRows([]);
        setCount(0);
        setUserMap({});
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [typeParam, qParam, fromParam, toParam, pageParam, L]);

  function pushFilters(next: {
    type?: string;
    q?: string;
    from?: string;
    to?: string;
    page?: number;
  }) {
    const params = new URLSearchParams();
    const type = next.type ?? typeParam;
    const q = (next.q ?? qParam).trim();
    const from = next.from ?? fromParam;
    const to = next.to ?? toParam;
    const page = next.page ?? 0;
    if (type !== "all") params.set("type", type);
    if (q) params.set("q", q);
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    if (page > 0) params.set("page", String(page));
    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `/admin/htl/auditoria?${qs}` : "/admin/htl/auditoria");
    });
  }

  const totalPages = Math.max(1, Math.ceil(count / STAFF_AUDIT_PAGE_SIZE));
  const busy = loading || pending;

  const pageStats = useMemo(() => {
    let critical = 0;
    let warning = 0;
    let success = 0;
    for (const r of rows) {
      const s = auditSeverity(r.event_type);
      if (s === "critical") critical += 1;
      else if (s === "warning") warning += 1;
      else if (s === "success") success += 1;
    }
    return { critical, warning, success };
  }, [rows]);

  function clearFilters() {
    setQInput("");
    setFromInput("");
    setToInput("");
    startTransition(() => {
      router.push("/admin/htl/auditoria");
    });
  }

  async function copyText(label: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      window.setTimeout(() => setCopied(null), 1500);
    } catch {
      /* ignore */
    }
  }

  function openExportMfa() {
    if (!isAdmin || exporting || count === 0) return;
    setMfaCode("");
    setMfaError(null);
    setMfaOpen(true);
  }

  async function confirmExportWithMfa(e: React.FormEvent) {
    e.preventDefault();
    if (!isAdmin || exporting) return;
    const code = mfaCode.trim().replace(/\s+/g, "");
    if (!/^\d{6}$/.test(code)) {
      setMfaError(
        L === "es"
          ? "Ingresa el código de 6 dígitos."
          : "Enter the 6-digit code.",
      );
      return;
    }

    setExporting(true);
    setMfaError(null);
    try {
      const res = await fetch("/api/staff/audit/export", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          type: typeParam,
          q: qParam,
          from: fromParam,
          to: toParam,
          locale: L,
          tech: showTech,
        }),
      });

      if (!res.ok) {
        let msg =
          L === "es" ? "No se pudo exportar." : "Export failed.";
        try {
          const j = (await res.json()) as { error?: string };
          if (j.error === "mfa_invalid") {
            msg =
              L === "es"
                ? "Código MFA inválido o expirado."
                : "Invalid or expired MFA code.";
          } else if (j.error === "mfa_not_enrolled") {
            msg =
              L === "es"
                ? "Tu cuenta admin no tiene MFA activo."
                : "Admin account has no MFA enrolled.";
          } else if (j.error) {
            msg = j.error;
          }
        } catch {
          /* binary */
        }
        throw new Error(msg);
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const stamp = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `htl-auditoria-${stamp}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);

      const exported = Number(res.headers.get("X-Audit-Export-Count") ?? "0");
      const total = Number(res.headers.get("X-Audit-Export-Total") ?? "0");
      setMfaOpen(false);
      setMfaCode("");
      if (total > exported && exported > 0) {
        notify.success(
          L === "es"
            ? `Excel: ${exported} de ${total} filas (tope). Ajusta fechas.`
            : `Excel: ${exported} of ${total} rows (cap). Narrow dates.`,
        );
      } else {
        notify.success(
          L === "es"
            ? `Excel listo · ${exported || "—"} filas.`
            : `Excel ready · ${exported || "—"} rows.`,
        );
      }
    } catch (err) {
      setMfaError(
        err instanceof Error
          ? err.message
          : L === "es"
            ? "No se pudo exportar."
            : "Export failed.",
      );
    } finally {
      setExporting(false);
    }
  }

  const hasFilters =
    typeParam !== "all" || Boolean(qParam) || Boolean(fromParam) || Boolean(toParam);

  return (
    <div className="space-y-4">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-accent/30 bg-gradient-to-br from-accent/20 to-accent/5 text-accent-glow shadow-[0_0_24px_-8px_rgba(245,158,11,0.45)]">
              <ClipboardList className="h-4 w-4" />
            </span>
            <div>
              <h1 className="font-display text-xl font-semibold tracking-tight text-heading sm:text-2xl">
                {L === "es" ? "Auditoría de seguridad" : "Security audit"}
              </h1>
              <p className="text-[11px] text-steel sm:text-xs">
                {L === "es"
                  ? "Solo lectura · datos técnicos reducidos por defecto"
                  : "Read-only · technical data minimized by default"}
              </p>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!busy && count > 0 ? (
            <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
              <span className="rounded-md bg-onSurface/[0.05] px-2 py-1 font-mono tabular-nums text-steel ring-1 ring-onSurface/10">
                {count}
              </span>
              {pageStats.critical > 0 ? (
                <span className="rounded-md bg-ember/10 px-2 py-1 font-mono tabular-nums text-ember ring-1 ring-ember/20">
                  {pageStats.critical} {L === "es" ? "críticos" : "crit"}
                </span>
              ) : null}
              {pageStats.warning > 0 ? (
                <span className="rounded-md bg-accent/10 px-2 py-1 font-mono tabular-nums text-accent-glow ring-1 ring-accent/20">
                  {pageStats.warning} {L === "es" ? "aviso" : "warn"}
                </span>
              ) : null}
              {pageStats.success > 0 ? (
                <span className="rounded-md bg-success/10 px-2 py-1 font-mono tabular-nums text-success ring-1 ring-success/20">
                  {pageStats.success} OK
                </span>
              ) : null}
            </div>
          ) : null}
          {isAdmin ? (
            <button
              type="button"
              className={cx(
                accountBtnPrimaryClass,
                "h-9 min-h-0 gap-1.5 px-3 text-xs",
              )}
              disabled={busy || exporting || count === 0}
              onClick={openExportMfa}
            >
              {exporting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              Excel
            </button>
          ) : null}
        </div>
      </header>

      {mfaOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-void/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="audit-export-mfa-title"
        >
          <form
            className="w-full max-w-sm rounded-2xl border border-onSurface/15 bg-graphite p-5 shadow-2xl"
            onSubmit={(e) => void confirmExportWithMfa(e)}
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <p
                  id="audit-export-mfa-title"
                  className="font-display text-base font-semibold text-heading"
                >
                  {L === "es"
                    ? "Confirmar exportación"
                    : "Confirm export"}
                </p>
                <p className="mt-1 text-xs text-steel">
                  {L === "es"
                    ? "Ingresa un código MFA nuevo para descargar el Excel."
                    : "Enter a fresh MFA code to download the Excel file."}
                </p>
              </div>
              <button
                type="button"
                className="rounded-lg p-1.5 text-steel hover:bg-onSurface/10 hover:text-frost"
                disabled={exporting}
                onClick={() => {
                  if (!exporting) {
                    setMfaOpen(false);
                    setMfaCode("");
                    setMfaError(null);
                  }
                }}
                aria-label={L === "es" ? "Cerrar" : "Close"}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-steel">
              {L === "es" ? "Código MFA" : "MFA code"}
            </label>
            <input
              autoFocus
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              className={cx(
                accountInputClass,
                "h-11 text-center font-mono text-lg tracking-[0.35em]",
              )}
              value={mfaCode}
              onChange={(e) =>
                setMfaCode(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              placeholder="••••••"
              disabled={exporting}
            />
            {mfaError ? (
              <p className="mt-2 text-xs text-ember">{mfaError}</p>
            ) : null}
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                className={cx(accountBtnGhostClass, "h-10 min-h-0 flex-1 text-xs")}
                disabled={exporting}
                onClick={() => {
                  setMfaOpen(false);
                  setMfaCode("");
                  setMfaError(null);
                }}
              >
                {L === "es" ? "Cancelar" : "Cancel"}
              </button>
              <button
                type="submit"
                className={cx(
                  accountBtnPrimaryClass,
                  "h-10 min-h-0 flex-1 gap-1.5 text-xs",
                )}
                disabled={exporting || mfaCode.length !== 6}
              >
                {exporting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Download className="h-3.5 w-3.5" />
                )}
                {L === "es" ? "Descargar" : "Download"}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      <form
        className="rounded-xl border border-onSurface/10 bg-gradient-to-b from-graphite/80 to-graphite/40 p-2.5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.03)] sm:px-3 sm:py-3"
        onSubmit={(e) => {
          e.preventDefault();
          pushFilters({
            q: qInput,
            from: fromInput,
            to: toInput,
            page: 0,
          });
        }}
      >
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
          <select
            aria-label={L === "es" ? "Tipo" : "Type"}
            className={cx(accountInputClass, "h-9 py-1.5 text-xs lg:w-44")}
            value={typeParam}
            onChange={(e) => pushFilters({ type: e.target.value, page: 0 })}
          >
            <option value="all">{L === "es" ? "Todos los tipos" : "All types"}</option>
            {SECURITY_AUDIT_TYPES.map((t) => (
              <option key={t} value={t}>
                {auditTypeLabel(t, L)}
              </option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-2 lg:contents">
            <input
              type="date"
              aria-label={L === "es" ? "Desde" : "From"}
              className={cx(accountInputClass, "h-9 py-1.5 text-xs lg:w-36")}
              value={fromInput}
              onChange={(e) => setFromInput(e.target.value)}
            />
            <input
              type="date"
              aria-label={L === "es" ? "Hasta" : "To"}
              className={cx(accountInputClass, "h-9 py-1.5 text-xs lg:w-36")}
              value={toInput}
              onChange={(e) => setToInput(e.target.value)}
            />
          </div>
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-steel" />
            <input
              className={cx(accountInputClass, "h-9 py-1.5 pl-8 text-xs")}
              value={qInput}
              onChange={(e) => setQInput(e.target.value)}
              placeholder={
                L === "es" ? "IP o UUID exacto…" : "IP or exact UUID…"
              }
            />
          </div>
          <div className="flex gap-1.5">
            <button
              type="submit"
              className={cx(accountBtnGhostClass, "h-9 min-h-0 flex-1 px-3 text-xs lg:flex-none")}
              disabled={busy}
            >
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
              {L === "es" ? "Filtrar" : "Filter"}
            </button>
            {hasFilters ? (
              <button
                type="button"
                className={cx(accountBtnGhostClass, "h-9 min-h-0 px-3 text-xs text-steel")}
                onClick={clearFilters}
              >
                {L === "es" ? "Limpiar" : "Clear"}
              </button>
            ) : null}
          </div>
        </div>
        {isAdmin ? (
          <label className="mt-2.5 flex cursor-pointer items-center gap-2 text-[11px] text-steel">
            <input
              type="checkbox"
              className="h-3.5 w-3.5 rounded border-onSurface/30 accent-accent"
              checked={showTech}
              onChange={(e) => setShowTech(e.target.checked)}
            />
            {L === "es"
              ? "Detalle técnico (admin): hoja “Técnico” en Excel · UUID / UA"
              : "Technical detail (admin): “Technical” sheet in Excel · UUID / UA"}
          </label>
        ) : null}
      </form>

      {busy && rows.length === 0 ? (
        <div className="flex justify-center py-14">
          <Loader2 className="h-6 w-6 animate-spin text-accent" />
        </div>
      ) : null}

      {!busy && !loading && rows.length === 0 ? (
        <PanelEmpty>
          {L === "es"
            ? "No hay eventos con estos filtros."
            : "No events match these filters."}
        </PanelEmpty>
      ) : null}

      {rows.length > 0 ? (
        <>
          {/* Desktop */}
          <div className="hidden max-h-[min(70vh,720px)] overflow-auto rounded-xl border border-onSurface/10 bg-graphite/40 shadow-[0_12px_40px_-24px_rgba(0,0,0,0.8)] md:block">
            <table className="w-full min-w-[740px] border-collapse text-left">
              <thead className="sticky top-0 z-10">
                <tr className="border-b border-onSurface/10 bg-void/95 text-[10px] font-semibold uppercase tracking-[0.08em] text-steel backdrop-blur-sm">
                  <th className="w-[28%] px-3 py-2.5 font-semibold">
                    {L === "es" ? "Evento" : "Event"}
                  </th>
                  <th className="w-[26%] px-3 py-2.5 font-semibold">
                    {L === "es" ? "Usuario" : "User"}
                  </th>
                  <th className="w-[16%] px-3 py-2.5 font-semibold">IP</th>
                  <th className="w-[24%] px-3 py-2.5 font-semibold">
                    {L === "es" ? "Cliente" : "Client"}
                  </th>
                  <th className="w-8 px-2 py-2.5" aria-hidden />
                </tr>
              </thead>
              <tbody>
                {rows.map((ev, idx) => {
                  const open = expanded === ev.id;
                  const sev = auditSeverity(ev.event_type);
                  const styles = severityStyles(sev);
                  const user = ev.user_id ? userMap[ev.user_id] : null;
                  const safeMeta = sanitizeMeta(ev.meta ?? {});
                  const safeMetaKeys = Object.keys(safeMeta);

                  return (
                    <Fragment key={ev.id}>
                      <tr
                        className={cx(
                          "group border-b border-onSurface/8 transition-colors",
                          idx % 2 === 1 && "bg-onSurface/[0.015]",
                          open
                            ? "bg-onSurface/[0.05]"
                            : "hover:bg-onSurface/[0.035]",
                        )}
                      >
                        <td className="relative px-3 py-2.5 pl-3.5">
                          <span
                            className={cx(
                              "absolute inset-y-1.5 left-0 w-0.5 rounded-full",
                              styles.bar,
                            )}
                          />
                          <button
                            type="button"
                            className="w-full text-left"
                            onClick={() => setExpanded(open ? null : ev.id)}
                            aria-expanded={open}
                          >
                            <div className="flex items-center gap-2">
                              <span
                                className={cx(
                                  "h-1.5 w-1.5 shrink-0 rounded-full",
                                  styles.dot,
                                )}
                              />
                              <span
                                className={cx(
                                  "truncate rounded px-1.5 py-0.5 text-[10px] font-semibold ring-1",
                                  styles.badge,
                                )}
                              >
                                {auditTypeLabel(ev.event_type, L)}
                              </span>
                            </div>
                            <p className="mt-0.5 pl-3.5 text-[10px] tabular-nums text-steel">
                              {formatWhen(ev.created_at, L)}
                            </p>
                          </button>
                        </td>
                        <td className="min-w-0 px-3 py-2.5">
                          {ev.user_id ? (
                            <>
                              <Link
                                href={`/admin/htl/clientes/${ev.user_id}`}
                                className="block truncate text-xs font-medium text-frost transition hover:text-accent-glow"
                              >
                                {user?.label ?? shortId(ev.user_id)}
                              </Link>
                              {user?.email ? (
                                <p className="truncate text-[10px] text-steel">
                                  {user.email}
                                </p>
                              ) : null}
                            </>
                          ) : (
                            <span className="text-xs text-steel">
                              {L === "es" ? "Sin sesión" : "No session"}
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-2.5 font-mono text-[11px] tabular-nums text-steel">
                          {formatAuditIp(ev.ip, L)}
                        </td>
                        <td className="truncate px-3 py-2.5 text-[11px] text-steel">
                          {summarizeUserAgent(ev.user_agent)}
                        </td>
                        <td className="px-2 py-2.5 text-center">
                          <button
                            type="button"
                            className="rounded p-1 text-steel/60 transition hover:bg-onSurface/10 hover:text-frost"
                            aria-label={open ? "Collapse" : "Expand"}
                            onClick={() => setExpanded(open ? null : ev.id)}
                          >
                            <ChevronDown
                              className={cx(
                                "h-3.5 w-3.5 transition duration-200",
                                open && "rotate-180",
                              )}
                            />
                          </button>
                        </td>
                      </tr>
                      {open ? (
                        <tr className="border-b border-onSurface/8 bg-void/50">
                          <td colSpan={5} className="px-4 py-3">
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-steel">
                              <span>
                                <span className="text-frost">
                                  {L === "es" ? "Cuándo: " : "When: "}
                                </span>
                                {formatWhenFull(ev.created_at, L)}
                              </span>
                              {safeMetaKeys.map((k) => (
                                <span key={k}>
                                  <span className="text-frost">{k}: </span>
                                  {String(safeMeta[k])}
                                </span>
                              ))}
                              {ev.user_id ? (
                                <Link
                                  href={`/admin/htl/clientes/${ev.user_id}`}
                                  className="font-semibold text-accent-glow hover:text-accent"
                                >
                                  {L === "es" ? "Ver cliente" : "View customer"}
                                </Link>
                              ) : null}
                              {isAdmin && showTech ? (
                                <button
                                  type="button"
                                  className="inline-flex items-center gap-1 text-steel transition hover:text-frost"
                                  onClick={() => void copyText("event", ev.id)}
                                >
                                  <Copy className="h-3 w-3" />
                                  {copied === "event"
                                    ? L === "es"
                                      ? "Copiado"
                                      : "Copied"
                                    : L === "es"
                                      ? "Copiar ID evento"
                                      : "Copy event ID"}
                                </button>
                              ) : null}
                            </div>
                            {isAdmin && showTech ? (
                              <div className="mt-2.5 space-y-1.5 rounded-lg border border-onSurface/8 bg-graphite/40 px-3 py-2 font-mono text-[10px] leading-relaxed text-steel">
                                <p className="break-all">
                                  <span className="text-frost">event </span>
                                  {ev.id}
                                </p>
                                {ev.user_id ? (
                                  <p className="break-all">
                                    <span className="text-frost">user </span>
                                    {ev.user_id}
                                  </p>
                                ) : null}
                                <p className="break-all">
                                  <span className="text-frost">ua </span>
                                  {ev.user_agent || "—"}
                                </p>
                              </div>
                            ) : (
                              <p className="mt-2 text-[10px] text-steel/70">
                                {L === "es"
                                  ? "Detalle técnico oculto. Un admin puede activarlo arriba."
                                  : "Technical detail hidden. An admin can enable it above."}
                              </p>
                            )}
                          </td>
                        </tr>
                      ) : null}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Móvil */}
          <ul className="divide-y divide-onSurface/8 overflow-hidden rounded-xl border border-onSurface/10 bg-graphite/40 md:hidden">
            {rows.map((ev) => {
              const open = expanded === ev.id;
              const sev = auditSeverity(ev.event_type);
              const styles = severityStyles(sev);
              const user = ev.user_id ? userMap[ev.user_id] : null;
              const safeMeta = sanitizeMeta(ev.meta ?? {});
              const safeMetaKeys = Object.keys(safeMeta);

              return (
                <li key={ev.id}>
                  <button
                    type="button"
                    className={cx(
                      "relative flex w-full items-start gap-2.5 px-3 py-3 pl-3.5 text-left active:bg-onSurface/[0.04]",
                      open && "bg-onSurface/[0.04]",
                    )}
                    onClick={() => setExpanded(open ? null : ev.id)}
                  >
                    <span
                      className={cx(
                        "absolute inset-y-2 left-0 w-0.5 rounded-full",
                        styles.bar,
                      )}
                    />
                    <SeverityIcon sev={sev} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={cx(
                            "rounded px-1.5 py-0.5 text-[10px] font-semibold ring-1",
                            styles.badge,
                          )}
                        >
                          {auditTypeLabel(ev.event_type, L)}
                        </span>
                        <span className="text-[10px] tabular-nums text-steel">
                          {formatWhen(ev.created_at, L)}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-xs font-medium text-frost">
                        {user?.label ??
                          (L === "es" ? "Anónimo" : "Anonymous")}
                      </p>
                      {user?.email ? (
                        <p className="truncate text-[10px] text-steel">
                          {user.email}
                        </p>
                      ) : null}
                      <p className="mt-1 text-[10px] text-steel">
                        {formatAuditIp(ev.ip, L)} ·{" "}
                        {summarizeUserAgent(ev.user_agent)}
                      </p>
                    </div>
                    <ChevronDown
                      className={cx(
                        "mt-0.5 h-3.5 w-3.5 shrink-0 text-steel/70 transition duration-200",
                        open && "rotate-180",
                      )}
                    />
                  </button>
                  {open ? (
                    <div className="space-y-1.5 border-t border-onSurface/8 bg-void/40 px-3 py-2.5 text-[11px] text-steel">
                      <p>{formatWhenFull(ev.created_at, L)}</p>
                      {ev.user_id ? (
                        <Link
                          href={`/admin/htl/clientes/${ev.user_id}`}
                          className="inline-block font-semibold text-accent-glow"
                        >
                          {L === "es" ? "Ver cliente" : "View customer"}
                        </Link>
                      ) : null}
                      {safeMetaKeys.map((k) => (
                        <p key={k}>
                          <span className="text-frost">{k}: </span>
                          {String(safeMeta[k])}
                        </p>
                      ))}
                      {isAdmin && showTech ? (
                        <p className="break-all font-mono text-[10px]">{ev.id}</p>
                      ) : null}
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </>
      ) : null}

      {count > 0 ? (
        <div className="flex items-center justify-between gap-3 text-xs text-steel">
          <p className="font-mono tabular-nums text-frost">
            {pageParam + 1}
            <span className="text-steel"> / </span>
            {totalPages}
          </p>
          {count > STAFF_AUDIT_PAGE_SIZE ? (
            <div className="flex gap-1.5">
              <button
                type="button"
                className={cx(accountBtnGhostClass, "h-8 min-h-0 px-3 text-xs")}
                disabled={busy || pageParam <= 0}
                onClick={() => pushFilters({ page: pageParam - 1 })}
              >
                {L === "es" ? "Anterior" : "Prev"}
              </button>
              <button
                type="button"
                className={cx(accountBtnGhostClass, "h-8 min-h-0 px-3 text-xs")}
                disabled={busy || pageParam + 1 >= totalPages}
                onClick={() => pushFilters({ page: pageParam + 1 })}
              >
                {L === "es" ? "Siguiente" : "Next"}
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
