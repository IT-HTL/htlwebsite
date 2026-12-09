/**
 * Vigencia de una cotización atendida. El precio se respeta 7 días
 * desde la respuesta de HTL. Después hay que cotizar de nuevo.
 */

export const QUOTE_VALID_DAYS = 7;

type PricedLine = {
  availability: string | null;
  unitPrice: number | null;
  qty: number;
  currency?: string;
};

export function quoteValidUntil(respondedAt: string | null | undefined): Date | null {
  if (!respondedAt) return null;
  const start = new Date(respondedAt);
  if (Number.isNaN(start.getTime())) return null;
  return new Date(start.getTime() + QUOTE_VALID_DAYS * 24 * 60 * 60 * 1000);
}

export function isQuoteExpired(
  respondedAt: string | null | undefined,
  now = Date.now(),
): boolean {
  const until = quoteValidUntil(respondedAt);
  return until != null && now > until.getTime();
}

export function formatQuoteDeadline(
  respondedAt: string | null | undefined,
  locale: "es" | "en",
): string | null {
  const until = quoteValidUntil(respondedAt);
  if (!until) return null;
  return new Intl.DateTimeFormat(locale === "es" ? "es-MX" : "en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "America/Mexico_City",
  }).format(until);
}

export function availableTotal(lines: PricedLine[]): { amount: number; currency: string } {
  let amount = 0;
  let currency = "USD";
  for (const line of lines) {
    if (line.availability === "available" && line.unitPrice != null) {
      amount += line.unitPrice * line.qty;
      if (line.currency) currency = line.currency;
    }
  }
  return { amount: Math.round(amount * 100) / 100, currency };
}

export function formatMoney(amount: number, currency = "USD"): string {
  return `${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} ${currency}`;
}
