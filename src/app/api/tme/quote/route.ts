/**
 * POST /api/tme/quote
 * Envía cotización TME al admin HTL (Resend).
 * Exige sesión y constancia de situación fiscal activa.
 */

import { NextResponse } from "next/server";

import { rateLimit } from "@/lib/api-rate-limit";
import { tooManyRequests } from "@/lib/api-request";
import { fetchAddresses, pickCartShippingAddress } from "@/lib/account-service";
import { getActiveFiscalConstancia } from "@/lib/fiscal-constancia-service";
import { insertCustomerQuotation } from "@/lib/commerce-quotes";
import { getQuoteAdminEmail, resolveQuoteAdminEmails } from "@/lib/quote-admin";
import { sendQuoteReceivedEmail } from "@/lib/quote-received-email";
import { sendResendEmail } from "@/lib/resend-mail";
import { createClient } from "@/lib/supabase/server";
import {
  buildTmeQuoteEmailPayload,
  buildTmeQuoteEmailSubject,
  resolveQuoteMessageCatalog,
  type QuoteEmailLine,
  type QuoteEmailShipping,
} from "@/lib/tme-quote-email";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const LIMIT = 8;
const WINDOW_MS = 15 * 60 * 1000;
const MAX_LINES = 40;
const MAX_MESSAGE = 4000;

type Body = {
  locale?: string;
  message?: string;
  customerName?: string;
  customerEmail?: string;
  lines?: Array<{
    name?: string;
    mpn?: string;
    sku?: string;
    brand?: string;
    qty?: number;
    stockQuantity?: number | null;
    stockLabel?: string;
    tmeSource?: boolean;
    imageUrl?: string | null;
  }>;
};

function normalizeLines(raw: Body["lines"]): QuoteEmailLine[] | null {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > MAX_LINES) {
    return null;
  }
  const lines: QuoteEmailLine[] = [];
  for (const item of raw) {
    const name = String(item?.name ?? "").trim().slice(0, 240);
    const mpn = String(item?.mpn ?? "").trim().slice(0, 120);
    if (!name || !mpn) return null;
    const qty = Math.max(1, Math.min(99999, Math.floor(Number(item?.qty) || 1)));
    const stockRaw = item?.stockQuantity;
    const stockQuantity =
      typeof stockRaw === "number" && Number.isFinite(stockRaw)
        ? Math.max(0, Math.floor(stockRaw))
        : null;
    lines.push({
      name,
      mpn,
      sku: String(item?.sku ?? "").trim().slice(0, 120),
      brand: String(item?.brand ?? "").trim().slice(0, 120),
      qty,
      stockQuantity,
      stockLabel: String(item?.stockLabel ?? "—").trim().slice(0, 80) || "—",
      tmeSource: Boolean(item?.tmeSource),
      imageUrl: String(item?.imageUrl ?? "").trim().slice(0, 500) || null,
    });
  }
  return lines;
}

export async function POST(request: Request) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  const lines = normalizeLines(body.lines);
  if (!lines) {
    return NextResponse.json({ ok: false, error: "invalid_lines" }, { status: 400 });
  }

  const message = String(body.message ?? "").trim().slice(0, MAX_MESSAGE);
  if (message.length < 12) {
    return NextResponse.json({ ok: false, error: "message_too_short" }, { status: 400 });
  }

  const locale = body.locale === "en" ? "en" : "es";
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.id || !user.email) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  const sessionEmail = user.email;
  const sessionUserId = user.id;
  const sessionName =
    (typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : null) ||
    (typeof user.user_metadata?.name === "string"
      ? user.user_metadata.name
      : null);

  const limited = rateLimit(`tme-quote:user:${user.id}`, LIMIT, WINDOW_MS);
  if (!limited.ok) {
    return tooManyRequests(limited.retryAfterSec);
  }

  const fiscal = await getActiveFiscalConstancia(supabase, user.id);
  if (!fiscal) {
    return NextResponse.json(
      { ok: false, error: "fiscal_required" },
      { status: 403 },
    );
  }

  const customerEmail = sessionEmail;
  const customerName = sessionName;

  const resolved = await resolveQuoteAdminEmails();
  const recipients = resolved.emails;
  if (recipients.length === 0) {
    return NextResponse.json(
      { ok: false, error: "no_admin_recipients" },
      { status: 503 },
    );
  }

  let shipping: QuoteEmailShipping | null = null;
  if (supabase && sessionUserId) {
    try {
      const addresses = await fetchAddresses(supabase, sessionUserId);
      const addr = pickCartShippingAddress(addresses);
      if (addr) {
        shipping = {
          fullName: addr.full_name,
          label: addr.label,
          street: addr.street,
          exteriorNumber: addr.exterior_number,
          interiorNumber: addr.interior_number,
          neighborhood: addr.neighborhood,
          city: addr.city,
          postalCode: addr.postal_code,
          country: addr.country,
          isDefault: addr.is_default,
          visibleInCart: addr.visible_in_cart,
        };
      }
    } catch (err) {
      console.warn("[api/tme/quote] shipping lookup failed", err);
    }
  }

  const saved = await insertCustomerQuotation({
    userId: sessionUserId,
    customerEmail,
    customerName,
    customerMessage: message,
    locale,
    shipping,
    lines,
  });
  if (!saved.ok) {
    return NextResponse.json({ ok: false, error: saved.error }, { status: 503 });
  }

  let customerEmailSent = false;
  try {
    customerEmailSent = await sendQuoteReceivedEmail({
      publicCode: saved.quote.publicCode,
      customerEmail,
      customerName,
      locale,
      lines,
    });
  } catch (err) {
    console.error("[api/tme/quote] customer confirmation", err);
  }

  const payload = await buildTmeQuoteEmailPayload({
    lines,
    customerMessage: message,
    customerEmail,
    customerName,
    locale,
    shipping,
  });

  try {
    const result = await sendResendEmail({
      to: recipients,
      subject: buildTmeQuoteEmailSubject(
        locale,
        lines.length,
        resolveQuoteMessageCatalog(lines),
      ),
      html: payload.html,
      replyTo: customerEmail || undefined,
      attachments: payload.attachments,
    });
    if (!result.sent) {
      return NextResponse.json({
        ok: true,
        emailSent: false,
        customerEmailSent,
        quotationId: saved.quote.id,
        publicCode: saved.quote.publicCode,
        recipientCount: recipients.length,
        sources: resolved.sources,
        adminTo: recipients[0] ?? getQuoteAdminEmail(),
        lineCount: lines.length,
      });
    }
    console.info("[api/tme/quote] sent", {
      id: result.id,
      recipientCount: recipients.length,
      sources: resolved.sources,
      domains: recipients.map((e) => e.split("@")[1] ?? "?"),
    });

    const { insertStaffLead } = await import("@/lib/staff-leads");
    const { logStaffActivity } = await import("@/lib/staff-activity");
    const subject = buildTmeQuoteEmailSubject(
      locale,
      lines.length,
      resolveQuoteMessageCatalog(lines),
    );
    const leadResult = await insertStaffLead({
      source: "tme_quote",
      customer_name: customerName,
      customer_email: customerEmail,
      subject,
      summary: message.slice(0, 500),
      resend_message_id: result.id ?? null,
      payload: {
        lineCount: lines.length,
        locale,
        lines: lines.map((l) => ({
          name: l.name,
          mpn: l.mpn,
          qty: l.qty,
          brand: l.brand,
        })),
        shipping: shipping ?? null,
        userId: sessionUserId,
      },
    });
    if (leadResult.ok) {
      await logStaffActivity({
        actionType: "lead_received",
        entityType: "staff_lead",
        entityId: leadResult.id,
        summary: subject,
        meta: { source: "tme_quote", customer_email: customerEmail },
      });
    }
  } catch (err) {
    console.error("[api/tme/quote]", err);
    return NextResponse.json({
      ok: true,
      emailSent: false,
      customerEmailSent,
      quotationId: saved.quote.id,
      publicCode: saved.quote.publicCode,
      lineCount: lines.length,
    });
  }

  return NextResponse.json({
    ok: true,
    emailSent: true,
    customerEmailSent,
    quotationId: saved.quote.id,
    publicCode: saved.quote.publicCode,
    recipientCount: recipients.length,
    sources: resolved.sources,
    /** Compat: primer destinatario (puede ser fallback info@) */
    adminTo: recipients[0] ?? getQuoteAdminEmail(),
    lineCount: lines.length,
  });
}
