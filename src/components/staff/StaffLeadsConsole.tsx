/**
 * Bandeja de leads / cotizaciones staff.
 */

"use client";

import {
  Inbox,
  Loader2,
  UserCheck,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

import {
  accountBadgeClass,
  accountBtnGhostClass,
  accountBtnPrimaryClass,
  accountInputClass,
  accountLabelClass,
  cx,
} from "@/components/account/account-styles";
import { PanelEmpty } from "@/components/account/PanelUI";
import { useAuth } from "@/contexts/auth-context";
import { useLanguage } from "@/contexts/language-context";
import { useStaffNotify } from "@/contexts/staff-toast-context";
import {
  LEAD_SOURCE_LABELS,
  LEAD_STATUS_LABELS,
  STAFF_LEAD_SOURCES,
  STAFF_LEAD_STATUSES,
  type StaffLead,
  type StaffLeadSource,
  type StaffLeadStatus,
} from "@/lib/staff-leads";

type RosterRow = { id: string; label: string; email: string; role: string };

function leadSourceUrl(payload: Record<string, unknown>): string {
  const url = payload.pageUrl;
  if (typeof url === "string" && url.trim()) return url.trim();
  const path = payload.pagePath;
  if (typeof path === "string" && path.trim()) return path.trim();
  return "";
}

function formatWhen(iso: string, L: "es" | "en") {
  try {
    return new Date(iso).toLocaleString(L === "es" ? "es-MX" : "en-US", {
      dateStyle: "short",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
}

export function StaffLeadsConsole() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const notify = useStaffNotify();
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const initialStatus = searchParams.get("status");
  const initialStatusFilter: StaffLeadStatus | "all" =
    initialStatus &&
    (STAFF_LEAD_STATUSES as readonly string[]).includes(initialStatus)
      ? (initialStatus as StaffLeadStatus)
      : "all";

  const [rows, setRows] = useState<StaffLead[]>([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] =
    useState<StaffLeadStatus | "all">(initialStatusFilter);
  const [sourceFilter, setSourceFilter] = useState<StaffLeadSource | "all">("all");
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<StaffLead | null>(null);
  const [notes, setNotes] = useState("");
  const [assignTo, setAssignTo] = useState("");
  const [roster, setRoster] = useState<RosterRow[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        status: statusFilter,
        source: sourceFilter,
      });
      if (q.trim().length >= 2) params.set("q", q.trim());
      const res = await fetch(`/api/staff/leads?${params}`, { cache: "no-store" });
      const data = (await res.json()) as {
        ok?: boolean;
        rows?: StaffLead[];
        count?: number;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        notify.error(data.error ?? (L === "es" ? "No se pudo cargar." : "Load failed."));
        setRows([]);
        return;
      }
      setRows(data.rows ?? []);
      setCount(data.count ?? 0);
    } catch {
      notify.error(L === "es" ? "Error de red." : "Network error.");
    } finally {
      setLoading(false);
    }
  }, [L, notify, page, q, sourceFilter, statusFilter]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    void (async () => {
      try {
        const res = await fetch("/api/staff/roster", { cache: "no-store" });
        const data = (await res.json()) as { ok?: boolean; rows?: RosterRow[] };
        if (data.ok) setRoster(data.rows ?? []);
      } catch {
        setRoster([]);
      }
    })();
  }, []);

  useEffect(() => {
    if (selected) {
      setNotes(selected.staff_notes ?? "");
      setAssignTo(selected.assigned_to ?? "");
    }
  }, [selected]);

  async function patchLead(
    id: string,
    patch: {
      status?: StaffLeadStatus;
      assigned_to?: string | null;
      staff_notes?: string | null;
    },
  ) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/staff/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = (await res.json()) as { ok?: boolean; lead?: StaffLead; error?: string };
      if (!res.ok || !data.ok || !data.lead) {
        notify.error(data.error ?? (L === "es" ? "No se pudo actualizar." : "Update failed."));
        return;
      }
      notify.success(L === "es" ? "Lead actualizado." : "Lead updated.");
      setSelected(data.lead);
      await load();
    } catch {
      notify.error(L === "es" ? "Error de red." : "Network error.");
    } finally {
      setBusyId(null);
    }
  }

  const totalPages = Math.max(1, Math.ceil(count / 30));

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent-glow">
            <Inbox className="h-5 w-5" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-semibold text-heading sm:text-3xl">
              {L === "es" ? "Leads y cotizaciones" : "Leads & quotes"}
            </h1>
            <p className="mt-1 text-sm text-steel">
              {L === "es"
                ? "Cotizaciones TME, evaluaciones de paletizador y contactos. El correo sigue enviándose; aquí gestionas el seguimiento."
                : "TME quotes, palletizer evaluations, and contacts. Email still sends; manage follow-up here."}
            </p>
          </div>
        </div>
        {user ? (
          <button
            type="button"
            className={accountBtnGhostClass}
            onClick={() => {
              if (!selected) return;
              void patchLead(selected.id, { assigned_to: user.id });
            }}
            disabled={!selected || busyId === selected.id}
          >
            <UserCheck className="h-4 w-4" />
            {L === "es" ? "Asignarme" : "Assign to me"}
          </button>
        ) : null}
      </header>

      <div className="flex flex-wrap gap-2">
        <select
          className={cx(accountInputClass, "w-auto min-w-[9rem]")}
          value={statusFilter}
          onChange={(e) => {
            setPage(0);
            setStatusFilter(e.target.value as StaffLeadStatus | "all");
          }}
        >
          <option value="all">{L === "es" ? "Todos los estados" : "All statuses"}</option>
          {STAFF_LEAD_STATUSES.map((s) => (
            <option key={s} value={s}>
              {L === "es" ? LEAD_STATUS_LABELS[s].es : LEAD_STATUS_LABELS[s].en}
            </option>
          ))}
        </select>
        <select
          className={cx(accountInputClass, "w-auto min-w-[9rem]")}
          value={sourceFilter}
          onChange={(e) => {
            setPage(0);
            setSourceFilter(e.target.value as StaffLeadSource | "all");
          }}
        >
          <option value="all">{L === "es" ? "Todas las fuentes" : "All sources"}</option>
          {STAFF_LEAD_SOURCES.map((s) => (
            <option key={s} value={s}>
              {L === "es" ? LEAD_SOURCE_LABELS[s].es : LEAD_SOURCE_LABELS[s].en}
            </option>
          ))}
        </select>
        <input
          className={cx(accountInputClass, "min-w-[12rem] flex-1")}
          placeholder={L === "es" ? "Buscar nombre, email…" : "Search name, email…"}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              setPage(0);
              void load();
            }
          }}
        />
        <button type="button" className={accountBtnPrimaryClass} onClick={() => void load()}>
          {L === "es" ? "Buscar" : "Search"}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,380px)]">
        <section className="overflow-hidden rounded-2xl border border-onSurface/10 bg-graphite/60 shadow-glass backdrop-blur-xl">
          {loading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="h-7 w-7 animate-spin text-accent-glow" />
            </div>
          ) : rows.length === 0 ? (
            <PanelEmpty>
              {L === "es" ? "No hay leads con estos filtros." : "No leads match these filters."}
            </PanelEmpty>
          ) : (
            <ul className="divide-y divide-onSurface/10">
              {rows.map((lead) => {
                const active = selected?.id === lead.id;
                const src = LEAD_SOURCE_LABELS[lead.source];
                const st = LEAD_STATUS_LABELS[lead.status];
                return (
                  <li key={lead.id}>
                    <button
                      type="button"
                      className={cx(
                        "w-full px-4 py-3 text-left transition",
                        active ? "bg-accent/10" : "hover:bg-onSurface/[0.04]",
                      )}
                      onClick={() => setSelected(lead)}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-heading">
                          {lead.customer_name || lead.customer_email || lead.id.slice(0, 8)}
                        </span>
                        <span className={cx(accountBadgeClass, "text-steel")}>
                          {L === "es" ? src.es : src.en}
                        </span>
                        <span
                          className={cx(
                            accountBadgeClass,
                            lead.status === "closed"
                              ? "border-steel/30 text-steel"
                              : lead.status === "in_progress"
                                ? "border-accent/30 text-accent-glow"
                                : "border-success/30 text-success",
                          )}
                        >
                          {L === "es" ? st.es : st.en}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-xs text-steel">
                        {lead.subject || lead.summary || "—"}
                      </p>
                      <p className="mt-0.5 text-[11px] text-steel/80">
                        {formatWhen(lead.created_at, L)}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {count > 30 ? (
            <div className="flex items-center justify-between border-t border-onSurface/10 px-4 py-2 text-xs text-steel">
              <span>
                {L === "es" ? "Página" : "Page"} {page + 1} / {totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  className={accountBtnGhostClass}
                  disabled={page <= 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                >
                  {L === "es" ? "Anterior" : "Prev"}
                </button>
                <button
                  type="button"
                  className={accountBtnGhostClass}
                  disabled={page + 1 >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  {L === "es" ? "Siguiente" : "Next"}
                </button>
              </div>
            </div>
          ) : null}
        </section>

        <aside className="rounded-2xl border border-onSurface/10 bg-graphite/60 p-4 shadow-glass backdrop-blur-xl">
          {!selected ? (
            <p className="text-sm text-steel">
              {L === "es"
                ? "Selecciona un lead para ver detalle y actualizar estado."
                : "Select a lead to view details and update status."}
            </p>
          ) : (
            <div className="space-y-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-heading">
                  {selected.customer_name || selected.customer_email}
                </h2>
                {selected.customer_email ? (
                  <p className="text-sm text-steel">{selected.customer_email}</p>
                ) : null}
                {selected.company ? (
                  <p className="text-sm text-steel">{selected.company}</p>
                ) : null}
                {leadSourceUrl(selected.payload) ? (
                  <p className="mt-2 break-all text-xs text-steel">
                    <span className="font-semibold text-frost/80">
                      {L === "es" ? "URL de origen" : "Source URL"}
                    </span>
                    {leadSourceUrl(selected.payload).startsWith("http") ? (
                      <a
                        href={leadSourceUrl(selected.payload)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-0.5 block text-accent-glow hover:underline"
                      >
                        {leadSourceUrl(selected.payload)}
                      </a>
                    ) : (
                      <span className="mt-0.5 block font-mono">{leadSourceUrl(selected.payload)}</span>
                    )}
                  </p>
                ) : null}
              </div>

              <div>
                <label className={accountLabelClass}>
                  {L === "es" ? "Estado" : "Status"}
                </label>
                <select
                  className={accountInputClass}
                  value={selected.status}
                  disabled={busyId === selected.id}
                  onChange={(e) => {
                    const status = e.target.value as StaffLeadStatus;
                    void patchLead(selected.id, { status });
                  }}
                >
                  {STAFF_LEAD_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {L === "es" ? LEAD_STATUS_LABELS[s].es : LEAD_STATUS_LABELS[s].en}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={accountLabelClass}>
                  {L === "es" ? "Asignado a" : "Assigned to"}
                </label>
                <select
                  className={accountInputClass}
                  value={assignTo}
                  disabled={busyId === selected.id}
                  onChange={(e) => setAssignTo(e.target.value)}
                >
                  <option value="">{L === "es" ? "Sin asignar" : "Unassigned"}</option>
                  {roster.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label} ({m.role})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className={cx(accountBtnGhostClass, "mt-2 w-full")}
                  disabled={busyId === selected.id}
                  onClick={() =>
                    void patchLead(selected.id, {
                      assigned_to: assignTo || null,
                    })
                  }
                >
                  {L === "es" ? "Guardar asignación" : "Save assignment"}
                </button>
              </div>

              <div>
                <label className={accountLabelClass}>
                  {L === "es" ? "Notas internas" : "Internal notes"}
                </label>
                <textarea
                  className={cx(accountInputClass, "min-h-[100px] resize-y")}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
                <button
                  type="button"
                  className={cx(accountBtnPrimaryClass, "mt-2 w-full")}
                  disabled={busyId === selected.id}
                  onClick={() =>
                    void patchLead(selected.id, { staff_notes: notes })
                  }
                >
                  {L === "es" ? "Guardar notas" : "Save notes"}
                </button>
              </div>

              {selected.summary ? (
                <div className="rounded-xl border border-onSurface/10 bg-onSurface/[0.03] p-3 text-sm text-steel">
                  <p className="text-xs font-semibold uppercase tracking-wide text-steel/80">
                    {L === "es" ? "Resumen" : "Summary"}
                  </p>
                  <p className="mt-1 whitespace-pre-wrap">{selected.summary}</p>
                </div>
              ) : null}

              <pre className="max-h-48 overflow-auto rounded-xl border border-onSurface/10 bg-void/40 p-2 text-[11px] text-steel">
                {JSON.stringify(selected.payload, null, 2)}
              </pre>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
