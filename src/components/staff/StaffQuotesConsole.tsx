"use client";

import { CheckCircle2, Loader2, RefreshCw, UserRound } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { ProductThumb } from "@/components/commerce/ProductThumb";
import { StaffQuoteProductSheet } from "@/components/staff/StaffQuoteProductSheet";
import type { QuotationRecord } from "@/lib/commerce-quotes";
import { useLanguage } from "@/contexts/language-context";
import { availableTotal, formatMoney, formatQuoteDeadline } from "@/lib/quote-validity";
import { createClient } from "@/lib/supabase/client";

type DraftLine = {
  id: string;
  unitPrice: string;
  availability: "available" | "unavailable";
  adminNote: string;
};

function RegisteredReply({
  quote,
  es,
  emailSent,
}: {
  quote: QuotationRecord;
  es: boolean;
  emailSent: boolean | null;
}) {
  const total = availableTotal(quote.lines);
  const until = formatQuoteDeadline(quote.respondedAt, es ? "es" : "en");
  const when = quote.respondedAt
    ? new Date(quote.respondedAt).toLocaleString(es ? "es-MX" : "en-US", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "—";
  const mailNote =
    emailSent === false
      ? es
        ? "La respuesta quedó registrada, pero el correo al cliente no salió."
        : "The reply is recorded, but the customer email did not send."
      : es
        ? "Esta respuesta ya está registrada. No se puede enviar otra vez."
        : "This reply is already recorded. It cannot be sent again.";

  return (
    <div className="mt-4 overflow-hidden rounded-2xl border border-[#bbf7d0]">
      <div className="flex items-start gap-3 bg-[#f0fdf4] px-4 py-3.5">
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#16a34a] text-white text-keep-white">
          <CheckCircle2 className="h-5 w-5" aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#166534]">
            {es ? "Respuesta registrada" : "Reply recorded"}
          </p>
          <p className="mt-0.5 text-sm font-semibold leading-snug text-[#141820]">{mailNote}</p>
        </div>
      </div>
      <div className="grid gap-px bg-black/8 sm:grid-cols-3">
        <div className="bg-white px-4 py-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-steel">
            {es ? "Atendió" : "Answered by"}
          </p>
          <div className="mt-1.5 flex items-center gap-2">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f4f6f8] text-[#141820]">
              <UserRound className="h-4 w-4" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[#141820]">
                {quote.respondedByName || quote.respondedByEmail || "—"}
              </p>
              {quote.respondedByName && quote.respondedByEmail ? (
                <p className="truncate text-xs text-steel">{quote.respondedByEmail}</p>
              ) : null}
            </div>
          </div>
        </div>
        <div className="bg-white px-4 py-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-steel">
            {es ? "Enviada" : "Sent"}
          </p>
          <p className="mt-1.5 text-sm font-semibold text-[#141820]">{when}</p>
        </div>
        <div className="bg-white px-4 py-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-steel">
            {es ? "A transferir" : "To transfer"}
          </p>
          <p className="mt-1.5 font-mono text-sm font-semibold text-[#141820]">
            {formatMoney(total.amount, total.currency)}
          </p>
          {quote.lines.length > 0 &&
          quote.lines.every((line) => line.availability !== "available") ? (
            <p className="mt-0.5 text-xs leading-relaxed text-steel">
              {es
                ? "Nada disponible. El correo no pide una transferencia."
                : "Nothing is available. The email does not ask for a transfer."}
            </p>
          ) : until ? (
            <p className="mt-0.5 text-xs leading-relaxed text-steel">
              {es ? `Vigente hasta ${until}` : `Valid until ${until}`}
            </p>
          ) : null}
        </div>
      </div>
      {quote.status === "converted" ? (
        <p className="border-t border-black/8 bg-white px-4 py-2.5 text-xs font-medium text-[#141820]">
          {es
            ? "El cliente ya convirtió esta cotización en una compra."
            : "The customer already turned this quote into a purchase."}
        </p>
      ) : null}
    </div>
  );
}

function draftsFrom(quote: QuotationRecord): DraftLine[] {
  return quote.lines.map((line) => ({
    id: line.id,
    unitPrice: line.unitPrice == null ? "" : String(line.unitPrice),
    availability: line.availability ?? "available",
    adminNote: line.adminNote ?? "",
  }));
}

export function StaffQuotesConsole() {
  const { locale } = useLanguage();
  const es = locale !== "en";
  const [quotes, setQuotes] = useState<QuotationRecord[]>([]);
  const [emailsText, setEmailsText] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<DraftLine[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingInbox, setSavingInbox] = useState(false);
  const [sending, setSending] = useState(false);
  const [replyMail, setReplyMail] = useState<{ id: string; sent: boolean } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inboxReady = useRef(false);
  const [sheetLineId, setSheetLineId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [quotesRes, inboxRes] = await Promise.all([
      fetch("/api/staff/quotations", { cache: "no-store" }),
      fetch("/api/staff/quote-inbox", { cache: "no-store" }),
    ]);
    const quotesJson = (await quotesRes.json()) as {
      ok?: boolean;
      quotations?: QuotationRecord[];
    };
    const inboxJson = (await inboxRes.json()) as { ok?: boolean; emails?: string[] };
    if (quotesRes.ok && quotesJson.ok) setQuotes(quotesJson.quotations ?? []);
    if (inboxRes.ok && inboxJson.ok && !inboxReady.current) {
      setEmailsText((inboxJson.emails ?? []).join("\n"));
      inboxReady.current = true;
    }
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        await load();
      } finally {
        if (alive) setLoading(false);
      }
    })();
    const timer = window.setInterval(() => {
      void load();
    }, 12000);
    const supabase = createClient();
    const channel = supabase
      ?.channel("staff-quotations")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "customer_quotations" },
        () => {
          void load();
        },
      )
      .subscribe();
    return () => {
      alive = false;
      window.clearInterval(timer);
      if (supabase && channel) void supabase.removeChannel(channel);
    };
  }, [load]);

  const active = quotes.find((quote) => quote.id === selected) ?? null;

  useEffect(() => {
    if (active) setDrafts(draftsFrom(active));
    setSheetLineId(null);
  }, [active?.id, active?.respondedAt]);

  useEffect(() => {
    setReplyMail(null);
  }, [active?.id]);

  async function saveInbox() {
    setSavingInbox(true);
    setError(null);
    setNotice(null);
    try {
      const emails = emailsText
        .split(/[\n,;]+/)
        .map((item) => item.trim())
        .filter(Boolean);
      const res = await fetch("/api/staff/quote-inbox", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emails }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(es ? "No se guardó la lista de correos." : "Could not save the inbox.");
        return;
      }
      setNotice(es ? "Lista de correos actualizada." : "Inbox updated.");
    } finally {
      setSavingInbox(false);
    }
  }

  async function respond() {
    if (!active) return;
    setSending(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/staff/quotations/${active.id}/respond`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lines: drafts.map((line) => ({
            id: line.id,
            availability: line.availability,
            unitPrice:
              line.availability === "available" && line.unitPrice.trim()
                ? Number(line.unitPrice)
                : null,
            adminNote: line.adminNote,
          })),
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        emailSent?: boolean;
        quotation?: QuotationRecord;
      };
      if (data.error === "already_answered" || data.error === "already_purchased") {
        setNotice(
          es
            ? "Esta cotización ya tenía respuesta. No se envió otra vez."
            : "This quote already had a reply. It was not sent again.",
        );
        await load();
        return;
      }
      if (!res.ok || !data.ok || !data.quotation) {
        setError(
          es
            ? "Revisa precio y disponibilidad de cada producto disponible."
            : "Check price and availability for every available product.",
        );
        return;
      }
      setQuotes((current) =>
        current.map((quote) => (quote.id === data.quotation!.id ? data.quotation! : quote)),
      );
      setReplyMail({ id: data.quotation.id, sent: Boolean(data.emailSent) });
      setNotice(
        data.emailSent
          ? es
            ? "Respuesta registrada y correo enviado al cliente."
            : "Reply recorded and email sent to the customer."
          : es
            ? "Respuesta registrada. El correo al cliente no salió."
            : "Reply recorded. The customer email did not send.",
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold text-heading">
            {es ? "Cotizaciones" : "Quotes"}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-steel">
            {es
              ? "La lista se actualiza sola. Al responder queda tu nombre y se envía el correo al cliente."
              : "The list refreshes on its own. Replying records your name and emails the customer."}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-onSurface/15 px-3 text-sm font-semibold"
        >
          <RefreshCw className="h-4 w-4" />
          {es ? "Actualizar" : "Refresh"}
        </button>
      </header>

      <section className="rounded-2xl border border-onSurface/10 bg-graphite p-4 shadow-glass sm:p-5">
        <h2 className="font-display text-base font-semibold text-heading">
          {es ? "Correos que reciben cotizaciones" : "Quote inbox"}
        </h2>
        <p className="mt-1 text-sm text-steel">
          {es
            ? "Un correo por línea. Si guardas al menos uno, solo esa lista recibe las solicitudes nuevas. Si la dejas vacía, vuelven los correos automáticos del sitio."
            : "One email per line. Once you save at least one, only that list receives new requests. An empty list restores the site’s automatic recipients."}
        </p>
        <textarea
          value={emailsText}
          onChange={(event) => setEmailsText(event.target.value)}
          rows={4}
          className="mt-3 w-full rounded-xl border border-onSurface/15 bg-white px-3 py-2 text-sm text-[#141820]"
          placeholder="compras@empresa.com"
        />
        <button
          type="button"
          onClick={() => void saveInbox()}
          disabled={savingInbox}
          className="mt-3 inline-flex min-h-10 items-center rounded-xl bg-accent px-4 text-sm font-bold text-void disabled:opacity-60"
        >
          {savingInbox ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {es ? "Guardar correos" : "Save emails"}
        </button>
      </section>

      {notice ? <p className="text-sm font-medium text-heading">{notice}</p> : null}
      {error ? <p className="text-sm font-medium text-red-700">{error}</p> : null}

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-7 w-7 animate-spin text-accent" />
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[minmax(16rem,0.8fr)_minmax(0,1.4fr)]">
          <ul className="space-y-2">
            {quotes.length === 0 ? (
              <li className="rounded-2xl border border-onSurface/10 p-4 text-sm text-steel">
                {es ? "Aún no hay cotizaciones." : "No quotes yet."}
              </li>
            ) : null}
            {quotes.map((quote) => (
              <li key={quote.id}>
                <button
                  type="button"
                  onClick={() => setSelected(quote.id)}
                  className={`w-full rounded-2xl border p-3 text-left ${
                    selected === quote.id
                      ? "border-accent bg-white"
                      : "border-onSurface/10 bg-graphite"
                  }`}
                >
                  <p className="font-mono text-[11px] font-semibold text-heading">
                    {quote.publicCode}
                  </p>
                  <p className="mt-1 truncate text-sm text-steel">{quote.customerEmail}</p>
                  <div className="mt-2 flex gap-1.5 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {quote.lines.map((line) => (
                      <ProductThumb key={line.id} src={line.imageUrl} alt={line.name} size="sm" />
                    ))}
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-accent-glow">
                      {quote.status === "pending"
                        ? es
                          ? "Pendiente"
                          : "Pending"
                        : quote.status === "attended"
                          ? es
                            ? "Atendida"
                            : "Answered"
                          : es
                            ? "Convertida"
                            : "Converted"}
                    </p>
                    {quote.respondedByName || quote.respondedByEmail ? (
                      <p className="min-w-0 truncate text-[11px] font-semibold text-heading">
                        {quote.respondedByName || quote.respondedByEmail}
                      </p>
                    ) : (
                      <p className="text-[11px] text-steel">{es ? "Sin respuesta" : "No reply"}</p>
                    )}
                  </div>
                </button>
              </li>
            ))}
          </ul>

          {active ? (
            <section className="rounded-2xl border border-onSurface/10 bg-white p-4 shadow-[0_12px_32px_rgba(15,21,32,0.05)] sm:p-5">
              <p className="font-mono text-[11px] text-steel">{active.publicCode}</p>
              <h2 className="mt-1 font-display text-xl font-semibold text-[#141820]">
                {active.customerName || active.customerEmail}
              </h2>
              <p className="text-sm text-steel">{active.customerEmail}</p>
              {active.status === "pending" ? (
                <div className="mt-3 rounded-2xl border border-dashed border-black/15 px-3 py-2.5 text-sm text-steel">
                  {es ? "Nadie ha respondido esta cotización." : "Nobody has answered this quote yet."}
                </div>
              ) : (
                <RegisteredReply quote={active} es={es} emailSent={replyMail?.id === active.id ? replyMail.sent : null} />
              )}
              {active.customerMessage ? (
                <p className="mt-3 text-sm leading-relaxed text-steel">{active.customerMessage}</p>
              ) : null}
              <div className="mt-4 space-y-3">
                {active.lines.map((line) => {
                  const draft = drafts.find((item) => item.id === line.id);
                  if (active.status !== "pending") {
                    const available = line.availability === "available" && line.unitPrice != null;
                    return (
                      <article
                        key={line.id}
                        className="rounded-xl border border-black/10 bg-[#fbfcfd] p-3 sm:p-4"
                      >
                        <div className="flex items-start gap-3">
                          <ProductThumb src={line.imageUrl} alt="" />
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-[#141820]">{line.name}</p>
                            <p className="mt-0.5 break-all font-mono text-[11px] text-steel">
                              {line.mpn} · {line.qty} uds
                              {line.tmeSource ? " · TME" : ""}
                            </p>
                          </div>
                        </div>
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                          <span
                            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                              available
                                ? "bg-[#dcfce7] text-[#166534]"
                                : "bg-[#f1f5f9] text-[#475569]"
                            }`}
                          >
                            {available
                              ? es
                                ? "Disponible"
                                : "Available"
                              : es
                                ? "No disponible"
                                : "Unavailable"}
                          </span>
                          <p className="font-mono text-sm font-semibold text-[#141820]">
                            {available ? formatMoney(line.unitPrice ?? 0, line.currency) : "—"}
                          </p>
                        </div>
                        {line.adminNote ? (
                          <p className="mt-3 rounded-lg bg-white px-3 py-2 text-sm leading-relaxed text-[#141820]">
                            {line.adminNote}
                          </p>
                        ) : null}
                      </article>
                    );
                  }
                  if (!draft) return null;
                  return (
                    <article
                      key={line.id}
                      className="rounded-xl border border-black/10 p-3 sm:p-4"
                    >
                      <button
                        type="button"
                        onClick={() => setSheetLineId(line.id)}
                        className="flex w-full items-start gap-3 rounded-lg text-left transition hover:bg-black/[0.03]"
                      >
                        <ProductThumb src={line.imageUrl} alt="" />
                        <span className="min-w-0">
                          <span className="block font-semibold text-[#141820]">{line.name}</span>
                          <span className="mt-0.5 block break-all font-mono text-[11px] text-steel">
                            {line.mpn} · {line.qty} uds
                            {line.tmeSource ? " · TME" : ""}
                          </span>
                          <span className="mt-1 block text-[11px] font-semibold text-accent-glow">
                            {es ? "Ver ficha y calcular precio" : "Open sheet and calculate price"}
                          </span>
                        </span>
                      </button>
                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        <label className="text-xs font-semibold text-steel">
                          {es ? "Disponibilidad" : "Availability"}
                          <select
                            value={draft.availability}
                            onChange={(event) =>
                              setDrafts((current) =>
                                current.map((item) =>
                                  item.id === line.id
                                    ? {
                                        ...item,
                                        availability: event.target.value as DraftLine["availability"],
                                      }
                                    : item,
                                ),
                              )
                            }
                            className="mt-1 w-full rounded-lg border border-black/15 bg-white px-2 py-2 text-sm text-[#141820]"
                          >
                            <option value="available">{es ? "Disponible" : "Available"}</option>
                            <option value="unavailable">
                              {es ? "No disponible" : "Unavailable"}
                            </option>
                          </select>
                        </label>
                        <label className="text-xs font-semibold text-steel">
                          {es ? "Precio unitario USD" : "Unit price USD"}
                          <input
                            inputMode="decimal"
                            value={draft.unitPrice}
                            disabled={draft.availability !== "available"}
                            onChange={(event) =>
                              setDrafts((current) =>
                                current.map((item) =>
                                  item.id === line.id
                                    ? { ...item, unitPrice: event.target.value }
                                    : item,
                                ),
                              )
                            }
                            className="mt-1 w-full rounded-lg border border-black/15 px-2 py-2 text-sm text-[#141820] disabled:bg-black/5"
                          />
                        </label>
                      </div>
                      <label className="mt-2 block text-xs font-semibold text-steel">
                        {es ? "Nota (opcional)" : "Note (optional)"}
                        <textarea
                          value={draft.adminNote}
                          maxLength={500}
                          rows={2}
                          onChange={(event) =>
                            setDrafts((current) =>
                              current.map((item) =>
                                item.id === line.id
                                  ? { ...item, adminNote: event.target.value }
                                  : item,
                              ),
                            )
                          }
                          className="mt-1 w-full rounded-lg border border-black/15 px-2 py-2 text-sm text-[#141820]"
                        />
                      </label>
                    </article>
                  );
                })}
              </div>
              {active.status === "pending" ? (
                <button
                  type="button"
                  onClick={() => void respond()}
                  disabled={sending}
                  className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-accent px-4 text-sm font-bold text-void disabled:opacity-60 sm:w-auto"
                >
                  {sending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  {es ? "Enviar respuesta al cliente" : "Send reply to customer"}
                </button>
              ) : null}
            </section>
          ) : (
            <p className="hidden text-sm text-steel lg:block">
              {es ? "Elige una cotización." : "Choose a quote."}
            </p>
          )}
        </div>
      )}
      <StaffQuoteProductSheet
        line={active?.lines.find((item) => item.id === sheetLineId) ?? null}
        es={es}
        onClose={() => setSheetLineId(null)}
        onApplyPrice={(lineId, price) => {
          setDrafts((current) =>
            current.map((item) => (item.id === lineId ? { ...item, unitPrice: price } : item)),
          );
        }}
      />
    </div>
  );
}
