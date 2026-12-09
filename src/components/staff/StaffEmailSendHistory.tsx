/**
 * Historial de envíos: métricas, filas holgadas y menú por destinatario.
 */

"use client";

import {
  Globe,
  Inbox,
  Loader2,
  Mail,
  MailCheck,
  MailOpen,
  MailX,
  MoreHorizontal,
  RefreshCw,
  RotateCcw,
  Trash2,
  Users,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

import {
  accountBadgeClass,
  accountBtnGhostClass,
  cx,
} from "@/components/account/account-styles";
import { PanelEmpty, PanelSegment } from "@/components/account/PanelUI";
import { StaffEmailBatchDetailModal } from "@/components/staff/StaffEmailBatchDetailModal";
import { StaffEmailUserInboxModal } from "@/components/staff/StaffEmailUserInboxModal";
import {
  formatRelative,
  formatWhen,
  Journey,
  eventLabel,
  sourceLabel,
  statusMeta,
} from "@/components/staff/staff-email-history-ui";
import {
  needsDeliveryWatch,
  parseEmailDeliveryStatus,
  timelineForSend,
  engagementCounts,
  type EmailDeliveryStatus,
} from "@/lib/staff-email-delivery";
import type { StaffEmailTemplateSend } from "@/lib/staff-email-templates";

type FilterId = "all" | "transit" | "received" | "opened" | "failed";

type HistoryItem =
  | { kind: "single"; row: StaffEmailTemplateSend }
  | { kind: "batch"; batchId: string; rows: StaffEmailTemplateSend[] };

function groupSendsForHistory(sends: StaffEmailTemplateSend[]): HistoryItem[] {
  const batchMap = new Map<string, StaffEmailTemplateSend[]>();
  const singles: StaffEmailTemplateSend[] = [];

  for (const row of sends) {
    if (row.batch_id) {
      const arr = batchMap.get(row.batch_id) ?? [];
      arr.push(row);
      batchMap.set(row.batch_id, arr);
    } else {
      singles.push(row);
    }
  }

  const items: HistoryItem[] = singles.map((row) => ({ kind: "single", row }));

  for (const [batchId, rows] of batchMap) {
    if (rows.length >= 2) {
      items.push({ kind: "batch", batchId, rows });
    } else if (rows[0]) {
      items.push({ kind: "single", row: rows[0] });
    }
  }

  items.sort((a, b) => {
    const dateA =
      a.kind === "single"
        ? new Date(a.row.created_at).getTime()
        : Math.max(...a.rows.map((r) => new Date(r.created_at).getTime()));
    const dateB =
      b.kind === "single"
        ? new Date(b.row.created_at).getTime()
        : Math.max(...b.rows.map((r) => new Date(r.created_at).getTime()));
    return dateB - dateA;
  });

  return items;
}

function recipientLabel(
  row: StaffEmailTemplateSend,
  labels: Record<string, string>,
): string {
  if (row.user_id) return labels[row.user_id] ?? row.recipient_email;
  return row.recipient_email;
}

function initials(label: string) {
  const parts = label.trim().split(/\s+/).slice(0, 2);
  return parts.map((p) => p[0]?.toUpperCase() ?? "").join("") || "?";
}

function filterOf(status: EmailDeliveryStatus): FilterId {
  if (status === "opened" || status === "clicked") return "opened";
  if (status === "delivered" || status === "complained") return "received";
  if (status === "bounced" || status === "failed") return "failed";
  return "transit";
}

export function StaffEmailSendHistory({
  sends,
  labels,
  L,
  busy,
  statusBusy,
  watching,
  templateName,
  inboxEpoch = 0,
  onRefresh,
  onResend,
  onRefreshOne,
  onDeleteSend,
  onSendNewToUser,
}: {
  sends: StaffEmailTemplateSend[];
  labels: Record<string, string>;
  L: "es" | "en";
  busy: boolean;
  statusBusy: boolean;
  watching: boolean;
  templateName: string | null;
  inboxEpoch?: number;
  onRefresh: () => void;
  onResend: (row: StaffEmailTemplateSend) => void;
  onRefreshOne: (row: StaffEmailTemplateSend) => void;
  onDeleteSend: (row: StaffEmailTemplateSend) => void;
  onSendNewToUser: (opts: {
    userId: string;
    email: string;
    label: string;
  }) => void;
}) {
  const [filter, setFilter] = useState<FilterId>("all");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [menuId, setMenuId] = useState<string | null>(null);
  const [inbox, setInbox] = useState<{
    userId: string;
    label: string;
    email: string;
  } | null>(null);
  const [batchDetailId, setBatchDetailId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const menuBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [menuPos, setMenuPos] = useState<{ top: number; right: number } | null>(
    null,
  );

  const batchDetailRows = useMemo(() => {
    if (!batchDetailId) return null;
    const rows = sends.filter((s) => s.batch_id === batchDetailId);
    return rows.length > 0 ? rows : null;
  }, [sends, batchDetailId]);

  useEffect(() => {
    if (batchDetailId && !batchDetailRows) {
      setBatchDetailId(null);
    }
  }, [batchDetailId, batchDetailRows]);

  useEffect(() => {
    if (!menuId) return;
    const onDoc = (e: MouseEvent) => {
      const t = e.target as Node;
      if (menuRef.current?.contains(t)) return;
      if (menuBtnRefs.current[menuId]?.contains(t)) return;
      setMenuId(null);
    };
    const onScroll = () => setMenuId(null);
    document.addEventListener("mousedown", onDoc);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [menuId]);

  const stats = useMemo(() => {
    let received = 0;
    let opened = 0;
    let failed = 0;
    let transit = 0;
    for (const row of sends) {
      const status = parseEmailDeliveryStatus(row.delivery_status);
      const bucket = filterOf(status);
      if (bucket === "opened") {
        opened += 1;
        received += 1;
      } else if (bucket === "received") received += 1;
      else if (bucket === "failed") failed += 1;
      else transit += 1;
    }
    return { total: sends.length, received, opened, failed, transit };
  }, [sends]);

  const historyItems = useMemo(() => groupSendsForHistory(sends), [sends]);

  const filteredHistoryItems = useMemo(() => {
    if (filter === "all") return historyItems;
    return historyItems.filter((item) => {
      if (item.kind === "single") {
        return (
          filterOf(parseEmailDeliveryStatus(item.row.delivery_status)) === filter
        );
      }
      return item.rows.some(
        (row) =>
          filterOf(parseEmailDeliveryStatus(row.delivery_status)) === filter,
      );
    });
  }, [historyItems, filter]);

  const filters: { id: FilterId; label: string }[] = [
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
      label: L === "es" ? `Recibidos · ${stats.received}` : `Delivered · ${stats.received}`,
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

  const metricCards = [
    {
      label: L === "es" ? "Enviados" : "Sent",
      hint: L === "es" ? "Total de esta plantilla" : "Total for this template",
      value: stats.total,
      pct: 100,
      Icon: Mail,
      iconClass: "border-onSurface/15 bg-onSurface/[0.05] text-frost",
      barClass: "bg-frost/70",
    },
    {
      label: L === "es" ? "Recibidos" : "Delivered",
      hint: L === "es" ? "Aceptados por el servidor destino" : "Accepted by the destination server",
      value: stats.received,
      pct: stats.total ? Math.round((stats.received / stats.total) * 100) : 0,
      Icon: MailCheck,
      iconClass: "border-accent/25 bg-accent/10 text-accent-glow",
      barClass: "bg-accent",
    },
    {
      label: L === "es" ? "Abiertos" : "Opened",
      hint: L === "es" ? "Imágenes del correo cargadas al leerlo" : "Message images loaded on read",
      value: stats.opened,
      pct: stats.total ? Math.round((stats.opened / stats.total) * 100) : 0,
      Icon: MailOpen,
      iconClass: "border-success/25 bg-success/10 text-success",
      barClass: "bg-success",
    },
    {
      label: L === "es" ? "No recibidos" : "Failed",
      hint: L === "es" ? "Rebote o error de entrega" : "Bounce or delivery failure",
      value: stats.failed,
      pct: stats.total ? Math.round((stats.failed / stats.total) * 100) : 0,
      Icon: MailX,
      iconClass: "border-ember/25 bg-ember/10 text-ember",
      barClass: "bg-ember",
    },
  ];

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-display text-lg font-semibold text-heading sm:text-xl">
              {L === "es" ? "Actividad de envíos" : "Send activity"}
            </h2>
            {watching ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-success ring-1 ring-success/25">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-success" />
                </span>
                {L === "es" ? "En vivo" : "Live"}
              </span>
            ) : null}
          </div>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-steel">
            {L === "es"
              ? "Recibido es la entrega SMTP. Abierto se registra al cargar imágenes del correo (sin necesidad de clic). Los envíos anteriores a este cambio hay que reenviarlos."
              : "Delivered is SMTP handoff. Opened is recorded when images in the message load — no click required. Resend older tests after this change."}
          </p>
        </div>
        <button
          type="button"
          disabled={statusBusy || busy}
          onClick={onRefresh}
          className={cx(accountBtnGhostClass, "shrink-0")}
        >
          {statusBusy ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
          {L === "es" ? "Actualizar" : "Refresh"}
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metricCards.map((card) => (
          <article
            key={card.label}
            className="relative overflow-hidden rounded-2xl border border-onSurface/10 bg-graphite/70 p-5 shadow-glass"
          >
            <div className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-accent/40 to-transparent" />
            <div className="flex items-start justify-between gap-3">
              <span
                className={cx(
                  "inline-flex h-11 w-11 items-center justify-center rounded-2xl border",
                  card.iconClass,
                )}
              >
                <card.Icon className="h-5 w-5" />
              </span>
              <span className="font-mono text-xs tabular-nums text-steel">
                {card.pct}%
              </span>
            </div>
            <p className="mt-5 font-display text-3xl font-semibold tabular-nums text-heading">
              {card.value}
            </p>
            <p className="mt-1 text-sm font-medium text-frost">{card.label}</p>
            <p className="mt-1 text-xs leading-relaxed text-steel">{card.hint}</p>
            <div className="mt-4 h-1 overflow-hidden rounded-full bg-onSurface/10">
              <div
                className={cx("h-full rounded-full transition-all", card.barClass)}
                style={{ width: `${Math.max(card.pct, card.value > 0 ? 6 : 0)}%` }}
              />
            </div>
          </article>
        ))}
      </div>

      {sends.length === 0 ? (
        <PanelEmpty>
          {L === "es"
            ? "Aún no hay envíos de esta plantilla. El historial de cada destinatario aparecerá aquí."
            : "No sends for this template yet. Each recipient will appear here."}
        </PanelEmpty>
      ) : (
        <>
          <PanelSegment
            ariaLabel={L === "es" ? "Filtrar envíos" : "Filter sends"}
            value={filter}
            onChange={(id) => setFilter(id as FilterId)}
            options={filters}
          />

          {filteredHistoryItems.length === 0 ? (
            <PanelEmpty>
              {L === "es"
                ? "Ningún envío coincide con este filtro."
                : "No sends match this filter."}
            </PanelEmpty>
          ) : (
            <ul className="max-h-[min(51rem,70dvh)] space-y-4 overflow-y-auto overscroll-contain pr-1 [scrollbar-gutter:stable]">
              {filteredHistoryItems.map((item) => {
                if (item.kind === "batch") {
                  const batchRows = item.rows;
                  const isExternal = batchRows.every(
                    (r) => r.recipient_type === "external",
                  );
                  const latestAt = batchRows.reduce(
                    (latest, row) =>
                      new Date(row.created_at) > new Date(latest)
                        ? row.created_at
                        : latest,
                    batchRows[0]?.created_at ?? "",
                  );
                  let received = 0;
                  let opened = 0;
                  let failed = 0;
                  for (const row of batchRows) {
                    const status = parseEmailDeliveryStatus(row.delivery_status);
                    const bucket = filterOf(status);
                    if (bucket === "opened") {
                      opened += 1;
                      received += 1;
                    } else if (bucket === "received") received += 1;
                    else if (bucket === "failed") failed += 1;
                  }
                  const batchKey = item.batchId;

                  return (
                    <li
                      key={batchKey}
                      className="rounded-2xl border border-onSurface/10 bg-graphite/60 p-5 shadow-glass"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <button
                          type="button"
                          className="flex min-w-0 flex-1 items-start gap-4 text-left transition hover:opacity-95"
                          onClick={() => setBatchDetailId(batchKey)}
                        >
                          <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-accent/25 bg-accent/10 text-accent-glow">
                            {isExternal ? (
                              <Globe className="h-5 w-5" />
                            ) : (
                              <Users className="h-5 w-5" />
                            )}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="font-display text-base font-semibold text-heading">
                              {isExternal
                                ? L === "es"
                                  ? "Envío externo masivo"
                                  : "External bulk send"
                                : L === "es"
                                  ? "Envío masivo"
                                  : "Bulk send"}
                            </p>
                            <p className="mt-1 text-sm text-steel">
                              {L === "es"
                                ? `${batchRows.length} destinatarios`
                                : `${batchRows.length} recipients`}
                              {" · "}
                              {L === "es"
                                ? `${received} recibidos, ${opened} abiertos`
                                : `${received} delivered, ${opened} opened`}
                              {failed > 0
                                ? L === "es"
                                  ? `, ${failed} fallidos`
                                  : `, ${failed} failed`
                                : ""}
                            </p>
                            <p className="mt-2 truncate text-sm text-frost/90">
                              {batchRows[0]?.subject}
                            </p>
                            <p
                              className="mt-1 text-xs text-steel"
                              title={formatWhen(latestAt, L)}
                            >
                              {formatRelative(latestAt, L)} · {formatWhen(latestAt, L)}
                            </p>
                          </div>
                        </button>

                        <div className="shrink-0">
                          <button
                            type="button"
                            ref={(el) => {
                              menuBtnRefs.current[batchKey] = el;
                            }}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-onSurface/12 text-steel transition hover:border-accent/35 hover:text-frost"
                            aria-haspopup="menu"
                            aria-expanded={menuId === batchKey}
                            aria-label={L === "es" ? "Opciones del lote" : "Batch options"}
                            onMouseDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                              const next = menuId === batchKey ? null : batchKey;
                              setMenuId(next);
                              if (next) {
                                const rect = e.currentTarget.getBoundingClientRect();
                                setMenuPos({
                                  top: rect.bottom + 8,
                                  right: window.innerWidth - rect.right,
                                });
                              }
                            }}
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </button>
                          {menuId === batchKey && menuPos
                          ? createPortal(
                              <div
                                ref={menuRef}
                                role="menu"
                                className="fixed z-[210] w-72 overflow-hidden rounded-2xl border border-onSurface/12 bg-night py-1 shadow-glass"
                                style={{ top: menuPos.top, right: menuPos.right }}
                              >
                                <button
                                  type="button"
                                  role="menuitem"
                                  className="flex w-full items-center gap-2 px-3.5 py-2.5 text-left text-sm text-frost transition hover:bg-onSurface/[0.06]"
                                  onClick={() => {
                                    setMenuId(null);
                                    setBatchDetailId(batchKey);
                                  }}
                                >
                                  <Inbox className="h-4 w-4 text-accent-glow" />
                                  {L === "es"
                                    ? "Ver lista de destinatarios"
                                    : "View recipient list"}
                                </button>
                                <button
                                  type="button"
                                  role="menuitem"
                                  disabled={busy}
                                  className="flex w-full items-center gap-2 px-3.5 py-2.5 text-left text-sm text-frost transition hover:bg-onSurface/[0.06] disabled:opacity-50"
                                  onClick={() => {
                                    setMenuId(null);
                                    for (const r of batchRows) {
                                      onResend(r);
                                    }
                                  }}
                                >
                                  <RotateCcw className="h-4 w-4 text-steel" />
                                  {L === "es"
                                    ? "Reenviar todo el lote"
                                    : "Resend entire batch"}
                                </button>
                                <button
                                  type="button"
                                  role="menuitem"
                                  disabled={statusBusy || busy}
                                  className="flex w-full items-center gap-2 px-3.5 py-2.5 text-left text-sm text-frost transition hover:bg-onSurface/[0.06] disabled:opacity-50"
                                  onClick={() => {
                                    setMenuId(null);
                                    onRefresh();
                                  }}
                                >
                                  <RefreshCw className="h-4 w-4 text-steel" />
                                  {L === "es" ? "Actualizar estados" : "Refresh statuses"}
                                </button>
                                <button
                                  type="button"
                                  role="menuitem"
                                  disabled={busy}
                                  className="flex w-full items-center gap-2 px-3.5 py-2.5 text-left text-sm text-ember transition hover:bg-ember/10 disabled:opacity-50"
                                  onClick={() => {
                                    setMenuId(null);
                                    for (const r of batchRows) {
                                      onDeleteSend(r);
                                    }
                                  }}
                                >
                                  <Trash2 className="h-4 w-4" />
                                  {L === "es"
                                    ? "Eliminar registros del lote"
                                    : "Delete batch records"}
                                </button>
                              </div>,
                              document.body,
                            )
                          : null}
                        </div>
                      </div>
                    </li>
                  );
                }

                const row = item.row;
                const status = parseEmailDeliveryStatus(row.delivery_status);
                const badge = statusMeta(status, L);
                const BadgeIcon = badge.Icon;
                const name = recipientLabel(row, labels);
                const isExternal = row.recipient_type === "external";
                const events = timelineForSend(row);
                const engagement = engagementCounts(row);
                const open = expanded === row.id;
                const menuOpen = menuId === row.id;
                return (
                  <li
                    key={row.id}
                    className="rounded-2xl border border-onSurface/10 bg-graphite/60 p-5 shadow-glass"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex min-w-0 items-start gap-4">
                        <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-onSurface/10 bg-void/40 font-display text-sm font-semibold text-frost">
                          {isExternal ? (
                            <Globe className="h-5 w-5" />
                          ) : (
                            initials(name)
                          )}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-display text-base font-semibold text-heading">
                            {name}
                          </p>
                          {isExternal ? (
                            <p className="mt-0.5 text-[11px] text-accent-glow/90">
                              {L === "es" ? "Contacto externo" : "External contact"}
                            </p>
                          ) : null}
                          <p className="mt-1 truncate text-sm text-steel">
                            {row.recipient_email}
                          </p>
                          <p className="mt-2 text-sm text-frost/90">{row.subject}</p>
                          <p
                            className="mt-1 text-xs text-steel"
                            title={formatWhen(row.created_at, L)}
                          >
                            {formatRelative(row.created_at, L)} · {formatWhen(row.created_at, L)}
                          </p>
                        </div>
                      </div>

                      <div className="shrink-0">
                        <button
                          type="button"
                          ref={(el) => {
                            menuBtnRefs.current[row.id] = el;
                          }}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-onSurface/12 text-steel transition hover:border-accent/35 hover:text-frost"
                          aria-haspopup="menu"
                          aria-expanded={menuOpen}
                          aria-label={L === "es" ? "Opciones del destinatario" : "Recipient options"}
                          onMouseDown={(e) => e.stopPropagation()}
                          onClick={(e) => {
                            const next = menuId === row.id ? null : row.id;
                            setMenuId(next);
                            if (next) {
                              const rect = e.currentTarget.getBoundingClientRect();
                              setMenuPos({
                                top: rect.bottom + 8,
                                right: window.innerWidth - rect.right,
                              });
                            }
                          }}
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                        {menuOpen && menuPos
                          ? createPortal(
                              <div
                                ref={menuRef}
                                role="menu"
                                className="fixed z-[210] w-72 overflow-hidden rounded-2xl border border-onSurface/12 bg-night py-1 shadow-glass"
                                style={{ top: menuPos.top, right: menuPos.right }}
                              >
                            <button
                              type="button"
                              role="menuitem"
                              disabled={!row.user_id}
                              className={cx(
                                "flex w-full items-center gap-2 px-3.5 py-2.5 text-left text-sm text-frost transition hover:bg-onSurface/[0.06]",
                                !row.user_id && "cursor-not-allowed opacity-40",
                              )}
                              onClick={() => {
                                setMenuId(null);
                                if (row.user_id) {
                                  setInbox({
                                    userId: row.user_id,
                                    label: name,
                                    email: row.recipient_email,
                                  });
                                }
                              }}
                            >
                              <Inbox className="h-4 w-4 text-accent-glow" />
                              {L === "es"
                                ? "Ver correos enviados a este usuario"
                                : "View emails sent to this user"}
                            </button>
                            <button
                              type="button"
                              role="menuitem"
                              disabled={busy}
                              className="flex w-full items-center gap-2 px-3.5 py-2.5 text-left text-sm text-frost transition hover:bg-onSurface/[0.06] disabled:opacity-50"
                              onClick={() => {
                                setMenuId(null);
                                onResend(row);
                              }}
                            >
                              <RotateCcw className="h-4 w-4 text-steel" />
                              {L === "es" ? "Reenviar este correo" : "Resend this email"}
                            </button>
                            <button
                              type="button"
                              role="menuitem"
                              disabled={statusBusy || busy}
                              className="flex w-full items-center gap-2 px-3.5 py-2.5 text-left text-sm text-frost transition hover:bg-onSurface/[0.06] disabled:opacity-50"
                              onClick={() => {
                                setMenuId(null);
                                onRefreshOne(row);
                              }}
                            >
                              <RefreshCw className="h-4 w-4 text-steel" />
                              {L === "es" ? "Actualizar estado" : "Refresh status"}
                            </button>
                            <button
                              type="button"
                              role="menuitem"
                              disabled={busy}
                              className="flex w-full items-center gap-2 px-3.5 py-2.5 text-left text-sm text-ember transition hover:bg-ember/10 disabled:opacity-50"
                              onClick={() => {
                                setMenuId(null);
                                onDeleteSend(row);
                              }}
                            >
                              <Trash2 className="h-4 w-4" />
                              {L === "es"
                                ? "Eliminar registro de correo enviado"
                                : "Delete sent-email record"}
                            </button>
                              </div>,
                              document.body,
                            )
                          : null}
                      </div>
                    </div>

                    <div className="mt-6">
                      <Journey status={status} L={L} />
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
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
                      <button
                        type="button"
                        onClick={() =>
                          setExpanded((id) => (id === row.id ? null : row.id))
                        }
                        className="text-xs font-semibold text-accent-glow underline-offset-4 hover:underline"
                      >
                        {open
                          ? L === "es"
                            ? "Ocultar línea de tiempo"
                            : "Hide timeline"
                          : L === "es"
                            ? "Ver línea de tiempo"
                            : "View timeline"}
                      </button>
                    </div>

                    {open ? (
                      <div className="mt-5 rounded-xl border border-onSurface/10 bg-void/25 px-4 py-4">
                        <dl className="grid gap-4 text-sm sm:grid-cols-3">
                          <div>
                            <dt className="text-[11px] font-semibold uppercase tracking-wider text-steel">
                              {L === "es" ? "Aperturas" : "Opens"}
                            </dt>
                            <dd className="mt-1 text-frost">
                              {engagement.opens}
                              {engagement.firstOpenedAt
                                ? ` · ${formatWhen(engagement.firstOpenedAt, L)}`
                                : ""}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[11px] font-semibold uppercase tracking-wider text-steel">
                              {L === "es" ? "Clics" : "Clicks"}
                            </dt>
                            <dd className="mt-1 text-frost">{engagement.clicks}</dd>
                          </div>
                          <div>
                            <dt className="text-[11px] font-semibold uppercase tracking-wider text-steel">
                              {L === "es" ? "Último evento" : "Last event"}
                            </dt>
                            <dd className="mt-1 text-frost">
                              {eventLabel(row.last_event ?? status, L)}
                              {row.last_event_at
                                ? ` · ${formatWhen(row.last_event_at, L)}`
                                : ""}
                            </dd>
                          </div>
                        </dl>
                        {row.failure_reason ? (
                          <p className="mt-3 text-sm text-ember">{row.failure_reason}</p>
                        ) : null}
                        <ol className="mt-4 space-y-2 border-l border-onSurface/15 pl-4">
                          {events
                            .slice()
                            .reverse()
                            .map((ev, i) => (
                              <li key={`${ev.type}-${ev.at}-${i}`} className="text-sm">
                                <span className="font-medium text-frost">
                                  {eventLabel(ev.type, L)}
                                </span>
                                <span className="text-steel">
                                  {" "}
                                  · {formatWhen(ev.at, L)} · {sourceLabel(ev.source, L)}
                                </span>
                              </li>
                            ))}
                        </ol>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}

      {inbox ? (
        <StaffEmailUserInboxModal
          open
          userId={inbox.userId}
          label={inbox.label}
          email={inbox.email}
          L={L}
          busy={busy}
          templateName={templateName}
          epoch={inboxEpoch}
          onClose={() => setInbox(null)}
          onSendNew={() =>
            onSendNewToUser({
              userId: inbox.userId,
              email: inbox.email,
              label: inbox.label,
            })
          }
          onResend={onResend}
          onRefreshOne={onRefreshOne}
          onDeleteSend={onDeleteSend}
        />
      ) : null}

      {batchDetailRows ? (
        <StaffEmailBatchDetailModal
          open
          rows={batchDetailRows}
          L={L}
          busy={busy}
          statusBusy={statusBusy}
          isExternal={batchDetailRows.every((r) => r.recipient_type === "external")}
          onClose={() => setBatchDetailId(null)}
          onResend={onResend}
          onRefreshOne={onRefreshOne}
          onDeleteSend={onDeleteSend}
          onRefreshAll={onRefresh}
        />
      ) : null}
    </section>
  );
}

export function sendNeedsWatch(row: StaffEmailTemplateSend) {
  return needsDeliveryWatch(
    parseEmailDeliveryStatus(row.delivery_status),
    row.created_at,
    row.last_event,
  );
}
