/**
 * Piezas visuales compartidas del historial de correos staff.
 */

import {
  AlertTriangle,
  Check,
  Clock,
  MailCheck,
  MailOpen,
  MailX,
  MousePointerClick,
  ShieldAlert,
  type LucideIcon,
} from "lucide-react";

import { cx } from "@/components/account/account-styles";
import type { DeliveryEvent, EmailDeliveryStatus } from "@/lib/staff-email-delivery";

export function formatWhen(iso: string, L: "es" | "en") {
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

export function formatRelative(iso: string, L: "es" | "en") {
  const then = Date.parse(iso);
  if (!Number.isFinite(then)) return formatWhen(iso, L);
  const sec = Math.max(0, Math.round((Date.now() - then) / 1000));
  if (sec < 45) return L === "es" ? "hace un momento" : "just now";
  if (sec < 3600) {
    const m = Math.round(sec / 60);
    return L === "es" ? `hace ${m} min` : `${m}m ago`;
  }
  if (sec < 86400) {
    const h = Math.round(sec / 3600);
    return L === "es" ? `hace ${h} h` : `${h}h ago`;
  }
  const d = Math.round(sec / 86400);
  return L === "es" ? `hace ${d} d` : `${d}d ago`;
}

export function eventLabel(type: string, L: "es" | "en") {
  const map: Record<string, { es: string; en: string }> = {
    queued: { es: "En cola", en: "Queued" },
    sent: { es: "Enviado", en: "Sent" },
    delayed: { es: "Retrasado", en: "Delayed" },
    delivered: { es: "Recibido", en: "Delivered" },
    opened: { es: "Abierto", en: "Opened" },
    clicked: { es: "Clic en enlace", en: "Link clicked" },
    complained: { es: "Marcado como spam", en: "Marked as spam" },
    bounced: { es: "Rebotó", en: "Bounced" },
    failed: { es: "Falló", en: "Failed" },
  };
  return map[type]?.[L] ?? type;
}

export function sourceLabel(source: DeliveryEvent["source"], L: "es" | "en") {
  if (source === "pixel") return L === "es" ? "pixel HTL" : "HTL pixel";
  if (source === "resend") return "Resend";
  return L === "es" ? "consulta" : "lookup";
}

export function statusMeta(status: EmailDeliveryStatus, L: "es" | "en"): {
  label: string;
  className: string;
  Icon: LucideIcon;
} {
  switch (status) {
    case "clicked":
      return {
        label: L === "es" ? "Clic en enlace" : "Link clicked",
        className: "border-success/30 bg-success/15 text-success",
        Icon: MousePointerClick,
      };
    case "opened":
      return {
        label: L === "es" ? "Abierto" : "Opened",
        className: "border-success/30 bg-success/15 text-success",
        Icon: MailOpen,
      };
    case "delivered":
      return {
        label: L === "es" ? "Recibido" : "Delivered",
        className: "border-accent/30 bg-accent/15 text-accent-glow",
        Icon: MailCheck,
      };
    case "bounced":
    case "failed":
      return {
        label: L === "es" ? "No recibido" : "Not delivered",
        className: "border-ember/30 bg-ember/15 text-ember",
        Icon: MailX,
      };
    case "complained":
      return {
        label: L === "es" ? "Spam" : "Spam",
        className: "border-ember/30 bg-ember/15 text-ember",
        Icon: ShieldAlert,
      };
    case "delayed":
      return {
        label: L === "es" ? "Retrasado" : "Delayed",
        className: "border-accent/30 bg-accent/15 text-accent-glow",
        Icon: AlertTriangle,
      };
    default:
      return {
        label: L === "es" ? "En tránsito" : "In transit",
        className: "border-onSurface/15 bg-onSurface/[0.06] text-steel",
        Icon: Clock,
      };
  }
}

export function Journey({
  status,
  L,
}: {
  status: EmailDeliveryStatus;
  L: "es" | "en";
}) {
  const failed = status === "bounced" || status === "failed";
  const steps = [
    {
      id: "sent",
      label: L === "es" ? "Enviado" : "Sent",
      done: true,
    },
    {
      id: "delivered",
      label: L === "es" ? "Recibido" : "Delivered",
      done:
        status === "delivered" ||
        status === "opened" ||
        status === "clicked" ||
        status === "complained",
      error: failed,
    },
    {
      id: "opened",
      label: L === "es" ? "Abierto" : "Opened",
      done: status === "opened" || status === "clicked",
    },
    {
      id: "clicked",
      label: L === "es" ? "Clic" : "Click",
      done: status === "clicked",
    },
  ];

  return (
    <ol className="grid grid-cols-4 gap-2">
      {steps.map((step) => (
        <li key={step.id} className="min-w-0">
          <div
            className={cx(
              "h-1 rounded-full",
              step.done
                ? "bg-success"
                : step.error
                  ? "bg-ember"
                  : "bg-onSurface/12",
            )}
          />
          <p
            className={cx(
              "mt-2 truncate text-[11px] font-semibold",
              step.done
                ? "text-success"
                : step.error
                  ? "text-ember"
                  : "text-steel",
            )}
          >
            <span className="mr-1 inline-flex h-3.5 w-3.5 items-center justify-center rounded-full align-middle ring-1 ring-current/30">
              {step.done ? (
                <Check className="h-2.5 w-2.5" strokeWidth={3} />
              ) : (
                <span className="h-1 w-1 rounded-full bg-current" />
              )}
            </span>
            {step.label}
          </p>
        </li>
      ))}
    </ol>
  );
}
