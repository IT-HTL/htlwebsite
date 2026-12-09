import { NextResponse } from "next/server";

import {
  respondToQuotation,
  type LineAvailability,
} from "@/lib/commerce-quotes";
import { buildQuoteResponseEmail } from "@/lib/quote-response-email";
import { availableTotal, formatMoney } from "@/lib/quote-validity";
import { sendResendEmail } from "@/lib/resend-mail";
import { logStaffActivity } from "@/lib/staff-activity";
import { requireStaffSession } from "@/lib/staff-session";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Params) {
  const { id } = await params;
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, error: "config" }, { status: 503 });
  }
  const auth = await requireStaffSession(supabase);
  if (!auth.ok) return auth.response;

  let body: {
    lines?: Array<{
      id?: string;
      unitPrice?: number | null;
      availability?: string;
      adminNote?: string;
    }>;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }
  if (!Array.isArray(body.lines) || body.lines.length === 0) {
    return NextResponse.json({ ok: false, error: "invalid_lines" }, { status: 400 });
  }

  const name =
    (typeof auth.user.user_metadata?.full_name === "string"
      ? auth.user.user_metadata.full_name
      : null) ||
    (typeof auth.user.user_metadata?.name === "string"
      ? auth.user.user_metadata.name
      : null);

  const saved = await respondToQuotation({
    quotationId: id,
    staffId: auth.user.id,
    staffEmail: auth.user.email ?? "",
    staffName: name,
    lines: body.lines.map((line) => ({
      id: String(line.id ?? ""),
      unitPrice:
        line.unitPrice == null || line.unitPrice === ("" as unknown)
          ? null
          : Number(line.unitPrice),
      availability: String(line.availability ?? "") as LineAvailability,
      adminNote: String(line.adminNote ?? ""),
    })),
  });
  if (!saved.ok) {
    const status =
      saved.error === "not_found"
        ? 404
        : saved.error === "already_answered" || saved.error === "already_purchased"
          ? 409
          : 400;
    return NextResponse.json({ ok: false, error: saved.error }, { status });
  }

  const total = availableTotal(saved.quote.lines);
  await logStaffActivity({
    actorId: auth.user.id,
    actionType: "quote_responded",
    entityType: "customer_quotation",
    entityId: saved.quote.id,
    summary: `Cotización atendida ${saved.quote.publicCode} · ${formatMoney(total.amount, total.currency)}`,
    meta: {
      publicCode: saved.quote.publicCode,
      amount: total.amount,
      currency: total.currency,
    },
  });

  const mail = await buildQuoteResponseEmail(saved.quote);
  let emailSent = false;
  try {
    const result = await sendResendEmail({
      to: saved.quote.customerEmail,
      subject: mail.subject,
      html: mail.html,
      replyTo: auth.user.email ?? undefined,
      attachments: mail.attachments,
    });
    emailSent = result.sent;
  } catch (err) {
    console.error("[quote respond email]", err);
  }

  return NextResponse.json({ ok: true, quotation: saved.quote, emailSent });
}
