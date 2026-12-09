/**
 * Modal: historial de correos enviados a un cliente, con envío nuevo.
 */

"use client";

import { Loader2, Mail, MailPlus, RefreshCw, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

import {
  accountBadgeClass,
  accountBtnGhostClass,
  accountBtnPrimaryClass,
  cx,
} from "@/components/account/account-styles";
import { PanelEmpty } from "@/components/account/PanelUI";
import {
  parseEmailDeliveryStatus,
  timelineForSend,
  engagementCounts,
} from "@/lib/staff-email-delivery";
import {
  listStaffEmailSendsForUser,
  type StaffEmailSendWithTemplate,
  type StaffEmailTemplateSend,
} from "@/lib/staff-email-templates";
import { createClient } from "@/lib/supabase/client";

import {
  eventLabel,
  formatWhen,
  Journey,
  sourceLabel,
  statusMeta,
} from "@/components/staff/staff-email-history-ui";

export function StaffEmailUserInboxModal({
  open,
  userId,
  label,
  email,
  L,
  busy,
  templateName,
  epoch = 0,
  onClose,
  onSendNew,
  onResend,
  onRefreshOne,
  onDeleteSend,
}: {
  open: boolean;
  userId: string;
  label: string;
  email: string;
  L: "es" | "en";
  busy: boolean;
  templateName: string | null;
  epoch?: number;
  onClose: () => void;
  onSendNew: () => void;
  onResend: (row: StaffEmailTemplateSend) => void;
  onRefreshOne: (row: StaffEmailTemplateSend) => void;
  onDeleteSend: (row: StaffEmailTemplateSend) => void;
}) {
  const [mounted, setMounted] = useState(false);
  const [rows, setRows] = useState<StaffEmailSendWithTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    void (async () => {
      const supabase = createClient();
      if (!supabase) {
        if (!cancelled) {
          setError(L === "es" ? "Supabase no configurado." : "Supabase is not configured.");
          setLoading(false);
        }
        return;
      }
      try {
        const data = await listStaffEmailSendsForUser(supabase, userId, 50);
        if (!cancelled) setRows(data);
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Error");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, userId, L, busy, epoch]);

  useEffect(() => {
    if (!open) return;
    const supabase = createClient();
    if (!supabase) return;
    const channel = supabase
      .channel(`staff-email-inbox:${userId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "staff_email_template_sends",
          filter: `user_id=eq.${userId}`,
        },
        () => {
          void (async () => {
            try {
              const data = await listStaffEmailSendsForUser(supabase, userId, 50);
              setRows(data);
            } catch {
              /* el listado actual sigue siendo válido */
            }
          })();
        },
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [open, userId]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, busy, onClose]);

  if (!open || !mounted) return null;

  const initials = label
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

  return createPortal(
    <div
      className="fixed inset-0 z-[200] flex items-end justify-center bg-void/80 p-3 backdrop-blur-md sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="staff-email-user-inbox-title"
      onClick={() => {
        if (!busy) onClose();
      }}
    >
      <div
        className="flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-onSurface/12 bg-graphite shadow-glass"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-start justify-between gap-4 border-b border-onSurface/10 px-5 py-5">
          <div className="flex min-w-0 items-start gap-3">
            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent/10 font-display text-sm font-semibold text-accent-glow ring-1 ring-accent/25">
              {initials || <Mail className="h-5 w-5" />}
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-steel">
                {L === "es" ? "Bandeja del destinatario" : "Recipient inbox"}
              </p>
              <h2
                id="staff-email-user-inbox-title"
                className="mt-1 truncate font-display text-xl font-semibold text-heading"
              >
                {label}
              </h2>
              <p className="mt-0.5 truncate text-sm text-steel">{email}</p>
            </div>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-onSurface/12 text-steel transition hover:border-ember/40 hover:text-ember"
            aria-label={L === "es" ? "Cerrar" : "Close"}
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="flex items-center justify-between gap-3 border-b border-onSurface/10 bg-void/25 px-5 py-3">
          <p className="text-xs text-steel">
            {loading
              ? L === "es"
                ? "Cargando envíos…"
                : "Loading sends…"
              : L === "es"
                ? `${rows.length} correo(s) registrados`
                : `${rows.length} recorded email(s)`}
          </p>
          <button
            type="button"
            disabled={busy || !templateName}
            onClick={onSendNew}
            className={cx(accountBtnPrimaryClass, "min-h-10 px-4 text-xs")}
          >
            {busy ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <MailPlus className="h-3.5 w-3.5" />
            )}
            {L === "es" ? "Enviar nuevo correo" : "Send new email"}
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          {error ? (
            <p className="rounded-xl border border-ember/30 bg-ember/10 px-3 py-2.5 text-sm text-ember">
              {error}
            </p>
          ) : loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-accent-glow" />
            </div>
          ) : rows.length === 0 ? (
            <PanelEmpty>
              {L === "es"
                ? "Este cliente aún no tiene correos de plantilla en el historial."
                : "This customer has no template emails in history yet."}
            </PanelEmpty>
          ) : (
            <ul className="max-h-[min(38rem,52dvh)] space-y-3 overflow-y-auto overscroll-contain pr-1 [scrollbar-gutter:stable]">
              {rows.map((row) => {
                const status = parseEmailDeliveryStatus(row.delivery_status);
                const badge = statusMeta(status, L);
                const BadgeIcon = badge.Icon;
                const events = timelineForSend(row);
                const engagement = engagementCounts(row);
                const open = expanded === row.id;
                return (
                  <li
                    key={row.id}
                    className="rounded-2xl border border-onSurface/10 bg-void/30 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-steel">
                          {row.template_name ??
                            (L === "es" ? "Plantilla" : "Template")}
                        </p>
                        <p className="mt-1 text-sm font-semibold text-frost">
                          {row.subject}
                        </p>
                        <p className="mt-1 text-xs text-steel">
                          {row.recipient_email} · {formatWhen(row.created_at, L)}
                        </p>
                      </div>
                      <span
                        className={cx(
                          accountBadgeClass,
                          "shrink-0 gap-1 normal-case tracking-normal",
                          badge.className,
                        )}
                      >
                        <BadgeIcon className="h-3 w-3" />
                        {badge.label}
                      </span>
                    </div>
                    <div className="mt-4">
                      <Journey status={status} L={L} />
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setExpanded((id) => (id === row.id ? null : row.id))
                        }
                        className={cx(accountBtnGhostClass, "min-h-9 px-3 text-xs")}
                      >
                        {open
                          ? L === "es"
                            ? "Ocultar detalle"
                            : "Hide details"
                          : L === "es"
                            ? "Ver detalle"
                            : "View details"}
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => onResend(row)}
                        className={cx(accountBtnGhostClass, "min-h-9 px-3 text-xs")}
                      >
                        {L === "es" ? "Reenviar" : "Resend"}
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => onRefreshOne(row)}
                        className={cx(accountBtnGhostClass, "min-h-9 px-3 text-xs")}
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        {L === "es" ? "Actualizar estado" : "Refresh status"}
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => onDeleteSend(row)}
                        className={cx(
                          accountBtnGhostClass,
                          "min-h-9 px-3 text-xs text-ember hover:border-ember/40",
                        )}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        {L === "es" ? "Eliminar registro" : "Delete record"}
                      </button>
                    </div>
                    {open ? (
                      <div className="mt-4 border-t border-onSurface/10 pt-3">
                        <p className="text-xs text-steel">
                          {L === "es" ? "Aperturas" : "Opens"}:{" "}
                          <span className="text-frost">{engagement.opens}</span>
                          {" · "}
                          {L === "es" ? "Clics" : "Clicks"}:{" "}
                          <span className="text-frost">{engagement.clicks}</span>
                        </p>
                        {row.failure_reason ? (
                          <p className="mt-2 text-xs text-ember">{row.failure_reason}</p>
                        ) : null}
                        <ol className="mt-3 space-y-2 border-l border-onSurface/15 pl-3">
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
        </div>
      </div>
    </div>,
    document.body,
  );
}
