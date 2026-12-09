import type { FulfillmentStage } from "@/lib/commerce-quotes";
import type { QuoteEmailShipping } from "@/lib/tme-quote-email";

export const HTL_DISPATCH_POINT = "HTL Electronics · Guadalajara, Jalisco";

export function fulfillmentLabel(stage: FulfillmentStage, es: boolean): string {
  if (stage === "in_transit") return es ? "En proceso de entrega" : "Out for delivery";
  if (stage === "delivered") return es ? "Entregada" : "Delivered";
  return es ? "En preparación" : "Being prepared";
}

function placePart(value: string | null | undefined): string | null {
  const text = value?.trim() ?? "";
  if (!text || /^(n\/a|na|s\/n|sn|null|undefined|-+|—)$/i.test(text)) return null;
  return text;
}

export type DestinationDetail = {
  recipient: string | null;
  street: string | null;
  locality: string | null;
  summary: string;
};

export function destinationDetail(
  shipping: QuoteEmailShipping | null | undefined,
  es: boolean,
): DestinationDetail {
  const fallback = es ? "Dirección de entrega de tu cuenta" : "The delivery address on your account";
  if (!shipping) {
    return { recipient: null, street: null, locality: null, summary: fallback };
  }
  const recipient = placePart(shipping.fullName);
  const street =
    [shipping.street, shipping.exteriorNumber, shipping.interiorNumber]
      .map(placePart)
      .filter(Boolean)
      .join(" ") || null;
  const postal = placePart(shipping.postalCode);
  const locality =
    [placePart(shipping.neighborhood), placePart(shipping.city), postal ? (es ? `C.P. ${postal}` : postal) : null, placePart(shipping.country)]
      .filter(Boolean)
      .join(", ") || null;
  const summary = [street, locality].filter(Boolean).join(" · ") || (es ? "Dirección de entrega" : "Delivery address");
  return { recipient, street, locality, summary };
}

export function formatDestination(
  shipping: QuoteEmailShipping | null | undefined,
  es: boolean,
): string {
  return destinationDetail(shipping, es).summary;
}

export function formatMoment(value: string | null | undefined, es: boolean): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat(es ? "es-MX" : "en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "America/Mexico_City",
  }).format(date);
}

export function formatEta(value: string | null, es: boolean): string | null {
  if (!value) return null;
  const date = new Date(`${value.slice(0, 10)}T12:00:00`);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat(es ? "es-MX" : "en-US", {
    dateStyle: "medium",
    timeZone: "America/Mexico_City",
  }).format(date);
}
