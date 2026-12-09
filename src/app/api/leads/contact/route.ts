/**
 * POST /api/leads/contact
 * Registra una solicitud de contacto en el sitio y deja el registro para HTL.
 */

import { NextResponse } from "next/server";

import { clientIpFromRequest, rateLimit } from "@/lib/api-rate-limit";
import { tooManyRequests } from "@/lib/api-request";
import { buildContactLeadEmail } from "@/lib/contact-lead-email";
import { CONTACT_LEAD_EMAILS } from "@/lib/constants";
import { sendResendEmail } from "@/lib/resend-mail";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const LIMIT = 8;
const WINDOW_MS = 15 * 60 * 1000;
const DUP_MS = 2 * 60 * 1000;

const recent = new Map<string, number>();

function text(value: unknown, max = 500): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length < 180;
}

function duplicateKey(email: string, interest: string, message: string, page: string): string {
  return `${email.toLowerCase()}|${interest}|${message.slice(0, 240)}|${page}`;
}

function pageLocation(value: unknown, max = 900): string {
  if (typeof value !== "string") return "";
  const raw = value.trim().slice(0, max);
  if (!raw) return "";
  if (raw.startsWith("/") && !raw.startsWith("//")) return raw;
  try {
    const url = new URL(raw);
    if (url.protocol !== "http:" && url.protocol !== "https:") return "";
    return url.toString().slice(0, max);
  } catch {
    return "";
  }
}

function seenRecently(key: string): boolean {
  const prev = recent.get(key);
  return typeof prev === "number" && Date.now() - prev < DUP_MS;
}

function markRecent(key: string) {
  const now = Date.now();
  recent.set(key, now);
  if (recent.size > 500) {
    for (const [k, at] of recent) {
      if (now - at >= DUP_MS) recent.delete(k);
      if (recent.size <= 400) break;
    }
  }
}

export async function POST(request: Request) {
  const ip = clientIpFromRequest(request);
  const limited = rateLimit(`contact:${ip}`, LIMIT, WINDOW_MS);
  if (!limited.ok) return tooManyRequests(limited.retryAfterSec);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }
  if (!body || typeof body !== "object") {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }
  const raw = body as Record<string, unknown>;
  const locale = raw.locale === "en" ? "en" : "es";
  const name = text(raw.name, 120);
  const email = text(raw.email, 180);
  const phone = text(raw.phone, 40);
  const company = text(raw.company, 160);
  const interest = text(raw.interest, 40);
  const message = text(raw.message, 4000);
  const pagePath = pageLocation(raw.pagePath);
  const pageUrl = pageLocation(raw.pageUrl);
  const channel = raw.channel === "floating" ? "floating" : "page";

  if (!name || !isEmail(email)) {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }

  const key = duplicateKey(email, interest, message, pageUrl || pagePath);
  if (seenRecently(key)) {
    return NextResponse.json({ ok: true, duplicate: true });
  }

  const { insertStaffLead } = await import("@/lib/staff-leads");
  const lead = await insertStaffLead({
    source: "contact",
    customer_name: name,
    customer_email: email,
    customer_phone: phone || null,
    company: company || null,
    subject: locale === "es" ? `Contacto — ${name}` : `Contact — ${name}`,
    summary: message || interest || null,
    payload: {
      locale,
      interest,
      message,
      pagePath,
      pageUrl: pageUrl || null,
      channel,
    },
  });

  if (!lead.ok) {
    return NextResponse.json({ ok: false, error: "save" }, { status: 500 });
  }

  markRecent(key);

  try {
    const mail = await buildContactLeadEmail({
      locale,
      name,
      email,
      phone,
      company,
      interest,
      message,
      pagePath,
      pageUrl,
      channel,
    });
    const sent = await sendResendEmail({
      to: [...CONTACT_LEAD_EMAILS],
      replyTo: email,
      subject: mail.subject,
      html: mail.html,
      attachments: mail.attachments,
    });
    if (sent.sent && sent.id) {
      const { createServiceClient } = await import("@/lib/supabase/service-client");
      const supabase = createServiceClient();
      if (supabase) {
        await supabase
          .from("staff_leads")
          .update({ resend_message_id: sent.id })
          .eq("id", lead.id);
      }
    }
  } catch (error) {
    console.error("[contact-lead] email", error);
  }

  try {
    const { logStaffActivity } = await import("@/lib/staff-activity");
    await logStaffActivity({
      actionType: "lead_received",
      entityType: "staff_lead",
      entityId: lead.id,
      summary: `Contacto · ${name}`,
    });
  } catch {
    /* el registro de la solicitud ya existe */
  }

  return NextResponse.json({ ok: true, id: lead.id });
}
