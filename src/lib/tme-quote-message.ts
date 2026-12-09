/**
 * Texto por defecto del mensaje de cotización (seguro para client + server).
 */

import type { Locale } from "@/data/navigation";

export type QuoteMessageCatalog = "tme" | "htl" | "mixed";

export function resolveQuoteMessageCatalog(
  lines: Array<{ tmeSource?: boolean }>,
): QuoteMessageCatalog {
  if (lines.length === 0) return "htl";
  const tme = lines.filter((l) => l.tmeSource).length;
  if (tme === lines.length) return "tme";
  if (tme === 0) return "htl";
  return "mixed";
}

export function defaultQuoteCustomerMessage(
  locale: Locale,
  catalog: QuoteMessageCatalog = "tme",
): string {
  if (locale === "en") {
    if (catalog === "htl") {
      return [
        "Dear HTL team,",
        "",
        "I am requesting a formal quote for the selected product(s) from the HTL Components catalog.",
        "",
        "I look forward to your reply with pricing, lead times, and delivery terms to Mexico.",
        "",
        "Kind regards,",
      ].join("\n");
    }
    if (catalog === "mixed") {
      return [
        "Dear HTL team,",
        "",
        "I am requesting a formal quote for the selected product(s) from HTL Electronics (HTL Components and/or TME catalog).",
        "",
        "I look forward to your reply with pricing, lead times, and delivery terms to Mexico.",
        "",
        "Kind regards,",
      ].join("\n");
    }
    return [
      "Dear HTL team,",
      "",
      "I am requesting a formal import quote for the selected TME component(s) through HTL Electronics.",
      "",
      "I look forward to your reply with pricing, lead times, and delivery terms to Mexico.",
      "",
      "Kind regards,",
    ].join("\n");
  }

  if (catalog === "htl") {
    return [
      "Estimado equipo HTL,",
      "",
      "Solicito una cotización formal para el/los producto(s) seleccionado(s) del catálogo HTL Components.",
      "",
      "Quedo atento(a) a su respuesta con precio, tiempos y condiciones de entrega a México.",
      "",
      "Saludos cordiales,",
    ].join("\n");
  }
  if (catalog === "mixed") {
    return [
      "Estimado equipo HTL,",
      "",
      "Solicito una cotización formal para el/los producto(s) seleccionado(s) a través de HTL Electronics (catálogo HTL Components y/o TME).",
      "",
      "Quedo atento(a) a su respuesta con precio, tiempos y condiciones de entrega a México.",
      "",
      "Saludos cordiales,",
    ].join("\n");
  }
  return [
    "Estimado equipo HTL,",
    "",
    "Solicito una cotización formal de importación para el/los componente(s) TME seleccionado(s) a través de HTL Electronics.",
    "",
    "Quedo atento(a) a su respuesta con precio, tiempos y condiciones de entrega a México.",
    "",
    "Saludos cordiales,",
  ].join("\n");
}
