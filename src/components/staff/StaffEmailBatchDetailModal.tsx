/**
 * Detalle de un envío masivo (lote): lista de destinatarios con estado de entrega.
 */

"use client";

import {
  Loader2,
  MailCheck,
  MailOpen,
  MailX,
  RefreshCw,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";

import {
  accountBadgeClass,
  accountBtnGhostClass,
  cx,
} from "@/components/account/account-styles";
import {
  formatRelative,
  formatWhen,
  Journey,
  eventLabel,
  sourceLabel,
  statusMeta,
} from "@/components/staff/staff-email-history-ui";
import {
  engagementCounts,
  parseEmailDeliveryStatus,
  timelineForSend,
} from "@/lib/staff-email-delivery";
import type { StaffEmailTemplateSend } from "@/lib/staff-email-templates";

type Props = {
  open: boolean;
  rows: StaffEmailTemplateSend[];
  L: "es" | "en";
  busy: boolean;
  statusBusy: boolean;
  isExternal: boolean;
  onClose: () => void;
  onResend: (row: StaffEmailTemplateSend) => void;
  onRefreshOne: (row: StaffEmailTemplateSend) => void;
  onDeleteSend: (row: StaffEmailTemplateSend) => void;
  onRefreshAll: () => void;
};

function filterOfStatus(status: ReturnType<typeof parseEmailDeliveryStatus>) {
  if (status === "opened" || status === "clicked") return "opened";
  if (status === "delivered" || status === "complained") return "received";
  if (status === "bounced" || status === "failed") return "failed";
  return "transit";
}

export function StaffEmailBatchDetailModal({
  open,
  rows,
  L,
  busy,
  statusBusy,
  isExternal,
  onClose,
  onResend,
  onRefreshOne,
  onDeleteSend,
  onRefreshAll,
}: Props) {
  const [mounted, setMounted] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [filter, setFilter] = useState<
    "all" | "transit" | "received" | "opened" | "failed"
  >("all");

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) {
      setExpanded(null);
      setFilter("all");
    }
  }, [open]);

  const stats = useMemo(() => {
    let received = 0;
    let opened = 0;
    let failed = 0;
    let transit = 0;
    for (const row of rows) {
      const bucket = filterOfStatus(parseEmailDeliveryStatus(row.delivery_status));
      if (bucket === "opened") {
        opened += 1;
        received += 1;
      } else if (bucket === "received") received += 1;
      else if (bucket === "failed") failed += 1;
      else transit += 1;
    }
    return { total: rows.length, received, opened, failed, transit };
  }, [rows]);

  const sorted = useMemo(
    () =>
      [...rows].sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      ),
    [rows],
  );

  const filtered = useMemo(() => {
    if (filter === "all") return sorted;
    return sorted.filter(
      (row) =>
        filterOfStatus(parseEmailDeliveryStatus(row.delivery_status)) === filter,
    );
  }, [sorted, filter]);

  const subject = rows[0]?.subject ?? "";
  const createdAt = rows.reduce(
    (latest, row) =>
      new Date(row.created_at) > new Date(latest) ? row.created_at : latest,
    rows[0]?.created_at ?? new Date().toISOString(),
  );

  if (!open || !mounted || rows.length === 0) return null;

  const filters: { id: typeof filter; label: string }[] = [
    {
      id: "all",
      label: L === "es" ? `Todos · ${stats.total}` : `All · ${stats.total}`,
    },
    {
      id: "transit",
      label: L === "es" ? `Tránsito · ${stats.transit}` : `Transit · ${stats.transit}`,
    },
    {
      id: "received",
      label:
        L === "es" ? `Recibidos · ${stats.received}` : `Delivered · ${stats.received}`,
    },
    {
      id: "opened",
      label: L === "es" ? `Abiertos · ${stats.opened}` : `Opened · ${stats.opened}`,
    },
    {
      id: "failed",
      label: L === "es" ? `No recibidos · ${stats.failed}` : `Failed · ${stats.failed}`,
    },
  ];

  return createPortal(
    <div
      className="fixed inset-0 z-[215] flex items-end justify-center bg-void/75 p-3 backdrop-blur-sm sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="staff-email-batch-title"
      onClick={() => {
        if (!busy) onClose();
      }}
    >
      <div
        className="flex max-h-[90dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-onSurface/12 bg-graphite shadow-glass"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="shrink-0 border-b border-onSurface/10 px-4 py-4 sm:px-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-accent-glow">
                {isExternal
                  ? L === "es"
                    ? "Envío externo masivo"
                    : "External bulk send"
                  : L === "es"
                    ? "Envío masivo"
                    : "Bulk send"}
              </p>
              <h2
                id="staff-email-batch-title"
                className="mt-1 font-display text-lg font-semibold text-heading"
              >
                {L === "es"
                  ? `${stats.total} destinatarios`
                  : `${stats.total} recipients`}
              </h2>
              <p className="mt-1 truncate text-sm text-frost">{subject}</p>
              <p
                className="mt-1 text-xs text-steel"
                title={formatWhen(createdAt, L)}
              >
                {formatRelative(createdAt, L)} · {formatWhen(createdAt, L)}
              </p>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={onClose}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-onSurface/12 text-steel transition hover:border-ember/40 hover:text-ember"
              aria-label={L === "es" ? "Cerrar" : "Close"}
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              { label: L === "es" ? "Enviados" : "Sent", value: stats.total },
              { label: L === "es" ? "Recibidos" : "Delivered", value: stats.received },
              { label: L === "es" ? "Abiertos" : "Opened", value: stats.opened },
              { label: L === "es" ? "Fallidos" : "Failed", value: stats.failed },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-onSurface/10 bg-void/30 px-3 py-2"
              >
                <p className="font-display text-xl font-semibold tabular-nums text-heading">
                  {item.value}
                </p>
                <p className="text-[11px] text-steel">{item.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {filters.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  className={cx(
                    "rounded-full border px-2.5 py-1 text-[11px] font-semibold transition",
                    filter === f.id
                      ? "border-accent/40 bg-accent/[0.08] text-accent-glow"
                      : "border-onSurface/10 text-steel hover:text-frost",
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              disabled={statusBusy || busy}
              onClick={onRefreshAll}
              className={cx(accountBtnGhostClass, "shrink-0 text-xs")}
            >
              {statusBusy ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" />
              )}
              {L === "es" ? "Actualizar estados" : "Refresh statuses"}
            </button>
          </div>
        </div>

        <ul className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5 [scrollbar-gutter:stable]">
          {filtered.length === 0 ? (
            <li className="py-8 text-center text-sm text-steel">
              {L === "es"
                ? "Ningún destinatario coincide con este filtro."
                : "No recipients match this filter."}
            </li>
          ) : (
            filtered.map((row) => {
              const status = parseEmailDeliveryStatus(row.delivery_status);
              const badge = statusMeta(status, L);
              const BadgeIcon = badge.Icon;
              const open = expanded === row.id;
              const events = timelineForSend(row);
              const engagement = engagementCounts(row);

              return (
                <li
                  key={row.id}
                  className="rounded-xl border border-onSurface/10 bg-graphite/60 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-heading">
                        {row.recipient_email}
                      </p>
                      {isExternal ? (
                        <p className="mt-0.5 text-[11px] text-steel">
                          {L === "es" ? "Contacto externo" : "External contact"}
                        </p>
                      ) : null}
                    </div>
                    <span
                      className={cx(
                        accountBadgeClass,
                        "gap-1.5 px-2.5 py-1 normal-case tracking-normal",
                        badge.className,
                      )}
                    >
                      <BadgeIcon className="h-3.5 w-3.5" />
                      {badge.label}
                    </span>
                  </div>

                  <div className="mt-4">
                    <Journey status={status} L={L} />
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onResend(row)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-onSurface/12 px-2.5 py-1 text-[11px] font-semibold text-frost transition hover:border-accent/35"
                    >
                      <RotateCcw className="h-3 w-3" />
                      {L === "es" ? "Reenviar" : "Resend"}
                    </button>
                    <button
                      type="button"
                      disabled={statusBusy || busy}
                      onClick={() => onRefreshOne(row)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-onSurface/12 px-2.5 py-1 text-[11px] font-semibold text-frost transition hover:border-accent/35"
                    >
                      <RefreshCw className="h-3 w-3" />
                      {L === "es" ? "Actualizar" : "Refresh"}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onDeleteSend(row)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-ember/25 px-2.5 py-1 text-[11px] font-semibold text-ember transition hover:bg-ember/10"
                    >
                      <Trash2 className="h-3 w-3" />
                      {L === "es" ? "Eliminar" : "Delete"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setExpanded((id) => (id === row.id ? null : row.id))
                      }
                      className="ml-auto text-[11px] font-semibold text-accent-glow underline-offset-4 hover:underline"
                    >
                      {open
                        ? L === "es"
                          ? "Ocultar detalle"
                          : "Hide detail"
                        : L === "es"
                          ? "Ver detalle"
                          : "View detail"}
                    </button>
                  </div>

                  {open ? (
                    <div className="mt-3 rounded-lg border border-onSurface/10 bg-void/25 px-3 py-3">
                      <dl className="grid gap-3 text-sm sm:grid-cols-3">
                        <div>
                          <dt className="text-[10px] font-semibold uppercase tracking-wider text-steel">
                            {L === "es" ? "Aperturas" : "Opens"}
                          </dt>
                          <dd className="mt-0.5 text-frost">
                            {engagement.opens}
                            {engagement.firstOpenedAt
                              ? ` · ${formatWhen(engagement.firstOpenedAt, L)}`
                              : ""}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[10px] font-semibold uppercase tracking-wider text-steel">
                            {L === "es" ? "Clics" : "Clicks"}
                          </dt>
                          <dd className="mt-0.5 text-frost">{engagement.clicks}</dd>
                        </div>
                        <div>
                          <dt className="text-[10px] font-semibold uppercase tracking-wider text-steel">
                            {L === "es" ? "Último evento" : "Last event"}
                          </dt>
                          <dd className="mt-0.5 text-frost">
                            {eventLabel(row.last_event ?? status, L)}
                            {row.last_event_at
                              ? ` · ${formatWhen(row.last_event_at, L)}`
                              : ""}
                          </dd>
                        </div>
                      </dl>
                      {row.failure_reason ? (
                        <p className="mt-2 text-sm text-ember">{row.failure_reason}</p>
                      ) : null}
                      <ol className="mt-3 space-y-1.5 border-l border-onSurface/15 pl-3">
                        {events
                          .slice()
                          .reverse()
                          .map((ev, i) => (
                            <li key={`${ev.type}-${ev.at}-${i}`} className="text-xs">
                              <span className="font-medium text-frost">
                                {eventLabel(ev.type, L)}
                              </span>
                              <span className="text-steel">
                                {" "}
                                · {formatWhen(ev.at, L)} ·{" "}
                                {sourceLabel(ev.source, L)}
                              </span>
                            </li>
                          ))}
                      </ol>
                    </div>
                  ) : null}
                </li>
              );
            })
          )}
        </ul>
      </div>
    </div>,
    document.body,
  );
}
