/**
 * Estado de entrega de plantillas HTML (eventos Resend + pixel HTL).
 * «delivered» = el servidor aceptó el mensaje; «opened»/«clicked» = lectura / clic.
 */

export const EMAIL_DELIVERY_STATUSES = [
  "queued",
  "sent",
  "delayed",
  "delivered",
  "opened",
  "clicked",
  "complained",
  "bounced",
  "failed",
] as const;

export type EmailDeliveryStatus = (typeof EMAIL_DELIVERY_STATUSES)[number];

export type DeliveryEventSource = "resend" | "pixel" | "poll";

export type DeliveryEvent = {
  type: string;
  at: string;
  source: DeliveryEventSource;
};

const STATUS_RANK: Record<EmailDeliveryStatus, number> = {
  queued: 10,
  sent: 20,
  delayed: 30,
  delivered: 40,
  opened: 45,
  clicked: 48,
  complained: 50,
  bounced: 60,
  failed: 70,
};

const OPEN_LOOKUP_MAX_MS = 14 * 24 * 60 * 60 * 1000;
const EVENT_DEDUPE_MS = 12_000;
const MAX_EVENTS = 24;

export type StaffEmailDeliveryPatch = {
  last_event: string;
  last_event_at: string;
  delivery_checked_at: string;
  events: DeliveryEvent[];
  delivery_status?: EmailDeliveryStatus;
  delivery_status_at?: string;
  failure_reason?: string | null;
  open_count?: number;
  click_count?: number;
  first_opened_at?: string;
};

export function parseEmailDeliveryStatus(
  value: unknown,
): EmailDeliveryStatus {
  if (
    typeof value === "string" &&
    (EMAIL_DELIVERY_STATUSES as readonly string[]).includes(value)
  ) {
    return value as EmailDeliveryStatus;
  }
  return "sent";
}

export function parseDeliveryEvents(value: unknown): DeliveryEvent[] {
  if (!Array.isArray(value)) return [];
  const out: DeliveryEvent[] = [];
  for (const row of value) {
    if (!row || typeof row !== "object") continue;
    const rec = row as Record<string, unknown>;
    if (typeof rec.type !== "string" || typeof rec.at !== "string") continue;
    const source: DeliveryEventSource =
      rec.source === "pixel" || rec.source === "resend" || rec.source === "poll"
        ? rec.source
        : "poll";
    out.push({ type: rec.type, at: rec.at, source });
  }
  return out;
}

export function isPendingDelivery(
  status: EmailDeliveryStatus,
  lastEvent?: string | null,
): boolean {
  if (lastEvent === "unavailable") return false;
  return status === "queued" || status === "sent" || status === "delayed";
}

/** Envíos entregados recientes, aún sin open/click. */
export function shouldLookupOpenStatus(
  status: EmailDeliveryStatus,
  createdAt?: string | null,
  lastEvent?: string | null,
): boolean {
  if (lastEvent === "unavailable") return false;
  if (status !== "delivered") return false;
  if (!createdAt) return true;
  const created = Date.parse(createdAt);
  if (!Number.isFinite(created)) return true;
  return Date.now() - created < OPEN_LOOKUP_MAX_MS;
}

export function needsDeliveryWatch(
  status: EmailDeliveryStatus,
  createdAt?: string | null,
  lastEvent?: string | null,
): boolean {
  return (
    isPendingDelivery(status, lastEvent) ||
    shouldLookupOpenStatus(status, createdAt, lastEvent)
  );
}

export function mapResendEventToStatus(
  event: string,
): EmailDeliveryStatus | null {
  const normalized = event.trim().toLowerCase().replace(/^email\./, "");
  switch (normalized) {
    case "queued":
      return "queued";
    case "sent":
      return "sent";
    case "delivery_delayed":
    case "delayed":
      return "delayed";
    case "delivered":
      return "delivered";
    case "opened":
      return "opened";
    case "clicked":
      return "clicked";
    case "complained":
      return "complained";
    case "bounced":
      return "bounced";
    case "failed":
    case "suppressed":
      return "failed";
    default:
      return null;
  }
}

export function normalizeResendEventName(event: string): string {
  return event.trim().toLowerCase().replace(/^email\./, "");
}

function shouldAppendEvent(
  events: DeliveryEvent[],
  type: string,
  at: string,
  source: DeliveryEventSource,
): boolean {
  if (source === "poll") {
    if (events.some((row) => row.type === type)) return false;
  }
  const last = [...events].reverse().find((row) => row.type === type);
  if (!last) return true;
  const prev = Date.parse(last.at);
  const next = Date.parse(at);
  if (!Number.isFinite(prev) || !Number.isFinite(next)) return true;
  return next - prev > EVENT_DEDUPE_MS;
}

/** La consulta a Resend solo reporta last_event; no hay que repetir ese snapshot. */
export function compactDeliveryEvents(events: DeliveryEvent[]): DeliveryEvent[] {
  const seenPoll = new Set<string>();
  const out: DeliveryEvent[] = [];
  for (const event of events) {
    if (event.source === "poll") {
      if (seenPoll.has(event.type)) continue;
      seenPoll.add(event.type);
    }
    out.push(event);
  }
  return out;
}

function countsFromEvents(events: DeliveryEvent[]): {
  opens: number;
  clicks: number;
  firstOpenedAt: string | null;
} {
  const trackedOpens = events.filter(
    (e) => e.type === "opened" && e.source !== "poll",
  ).length;
  const trackedClicks = events.filter(
    (e) => e.type === "clicked" && e.source !== "poll",
  ).length;
  const hasOpen =
    trackedOpens > 0 || events.some((e) => e.type === "opened" || e.type === "clicked");
  const hasClick = trackedClicks > 0 || events.some((e) => e.type === "clicked");
  const first = events.find((e) => e.type === "opened" || e.type === "clicked");
  return {
    opens: trackedOpens > 0 ? trackedOpens : hasOpen ? 1 : 0,
    clicks: trackedClicks > 0 ? trackedClicks : hasClick ? 1 : 0,
    firstOpenedAt: first?.at ?? null,
  };
}

export function applyDeliveryEvent(opts: {
  currentStatus: EmailDeliveryStatus;
  event: string;
  at?: string;
  source: DeliveryEventSource;
  events?: unknown;
  openCount?: number;
  clickCount?: number;
  firstOpenedAt?: string | null;
  failureReason?: string | null;
}): StaffEmailDeliveryPatch | null {
  const incoming = mapResendEventToStatus(opts.event);
  if (!incoming) return null;
  const now = opts.at ?? new Date().toISOString();
  const type = normalizeResendEventName(opts.event);
  const events = compactDeliveryEvents(parseDeliveryEvents(opts.events));
  const append = shouldAppendEvent(events, type, now, opts.source);
  if (append) {
    events.push({ type, at: now, source: opts.source });
    if (events.length > MAX_EVENTS) events.splice(0, events.length - MAX_EVENTS);
  }

  const patch: StaffEmailDeliveryPatch = {
    last_event: type,
    last_event_at: now,
    delivery_checked_at: now,
    events,
  };

  if (STATUS_RANK[incoming] > STATUS_RANK[opts.currentStatus]) {
    patch.delivery_status = incoming;
    patch.delivery_status_at = now;
  }

  const counts = countsFromEvents(events);
  if (incoming === "opened" || incoming === "clicked") {
    counts.opens = Math.max(counts.opens, 1);
  }
  if (incoming === "clicked") {
    counts.clicks = Math.max(counts.clicks, 1);
  }
  if (counts.opens > 0) {
    patch.open_count = counts.opens;
    patch.first_opened_at = opts.firstOpenedAt || counts.firstOpenedAt || now;
  }
  if (counts.clicks > 0) {
    patch.click_count = counts.clicks;
  }

  if (
    (incoming === "bounced" || incoming === "failed") &&
    opts.failureReason?.trim()
  ) {
    patch.failure_reason = opts.failureReason.trim().slice(0, 500);
  }

  return patch;
}

/** @deprecated usar applyDeliveryEvent */
export function buildDeliveryUpdate(
  current: EmailDeliveryStatus,
  event: string,
  extra?: { at?: string; failureReason?: string | null },
): StaffEmailDeliveryPatch | null {
  return applyDeliveryEvent({
    currentStatus: current,
    event,
    at: extra?.at,
    source: "poll",
    failureReason: extra?.failureReason,
  });
}

export function coreDeliveryPatch(patch: StaffEmailDeliveryPatch) {
  return {
    last_event: patch.last_event,
    last_event_at: patch.last_event_at,
    delivery_checked_at: patch.delivery_checked_at,
    ...(patch.delivery_status ? { delivery_status: patch.delivery_status } : {}),
    ...(patch.delivery_status_at
      ? { delivery_status_at: patch.delivery_status_at }
      : {}),
    ...(patch.failure_reason !== undefined
      ? { failure_reason: patch.failure_reason }
      : {}),
  };
}

export function extraDeliveryPatch(patch: StaffEmailDeliveryPatch) {
  const extra: Record<string, unknown> = { events: patch.events };
  if (patch.open_count !== undefined) extra.open_count = patch.open_count;
  if (patch.click_count !== undefined) extra.click_count = patch.click_count;
  if (patch.first_opened_at !== undefined) {
    extra.first_opened_at = patch.first_opened_at;
  }
  return extra;
}

export function timelineForSend(row: {
  created_at: string;
  delivery_status: EmailDeliveryStatus | null;
  delivery_status_at: string | null;
  last_event_at: string | null;
  first_opened_at: string | null;
  events: unknown;
}): DeliveryEvent[] {
  const stored = compactDeliveryEvents(parseDeliveryEvents(row.events));
  if (stored.length > 0) return stored;
  const status = parseEmailDeliveryStatus(row.delivery_status);
  const at = row.delivery_status_at || row.last_event_at || row.created_at;
  const out: DeliveryEvent[] = [
    { type: "sent", at: row.created_at, source: "poll" },
  ];
  if (
    status === "delivered" ||
    status === "opened" ||
    status === "clicked" ||
    status === "complained"
  ) {
    out.push({ type: "delivered", at, source: "poll" });
  }
  if (status === "opened" || status === "clicked") {
    out.push({
      type: "opened",
      at: row.first_opened_at || at,
      source: "poll",
    });
  }
  if (status === "clicked") {
    out.push({ type: "clicked", at, source: "poll" });
  }
  if (status === "bounced" || status === "failed" || status === "delayed") {
    out.push({ type: status, at, source: "poll" });
  }
  return out;
}

export type EngagementCounts = { opens: number; clicks: number; firstOpenedAt: string | null };

/** Aperturas/clics coherentes con la línea de tiempo (no solo las columnas). */
export function engagementCounts(row: {
  created_at: string;
  delivery_status: EmailDeliveryStatus | null;
  delivery_status_at: string | null;
  last_event_at: string | null;
  first_opened_at: string | null;
  events: unknown;
  open_count?: number | null;
  click_count?: number | null;
}): EngagementCounts {
  const timeline = timelineForSend(row);
  const status = parseEmailDeliveryStatus(row.delivery_status);
  const counts = countsFromEvents(timeline);
  if (status === "opened" || status === "clicked") {
    counts.opens = Math.max(counts.opens, 1);
  }
  if (status === "clicked") {
    counts.clicks = Math.max(counts.clicks, 1);
  }
  return {
    opens: counts.opens,
    clicks: counts.clicks,
    firstOpenedAt: row.first_opened_at || counts.firstOpenedAt,
  };
}
