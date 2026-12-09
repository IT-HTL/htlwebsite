import { NextResponse } from "next/server";

import { getCommerceService, getQuotationById } from "@/lib/commerce-quotes";
import { buildPurchaseOrderPdf } from "@/lib/purchase-order-pdf";
import { formatQuoteDeadline } from "@/lib/quote-validity";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  const { id } = await params;
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, error: "config" }, { status: 503 });
  }
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  const db = getCommerceService();
  if (!db) {
    return NextResponse.json({ ok: false, error: "config" }, { status: 503 });
  }
  const quote = await getQuotationById(db, id);
  if (!quote || quote.userId !== user.id) {
    return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
  }
  if (quote.status !== "attended") {
    return NextResponse.json({ ok: false, error: "not_ready" }, { status: 409 });
  }
  const { data: profile } = await db
    .from("profiles")
    .select(
      "first_name, last_name, company_name, legal_name, email, tax_id, phone, corporate_phone",
    )
    .eq("id", user.id)
    .maybeSingle();
  const { data: pay } = await db
    .from("commerce_payment_settings")
    .select("clabe, bank_name, account_holder, reference_hint")
    .eq("id", 1)
    .maybeSingle();

  const person = [profile?.first_name, profile?.last_name].filter(Boolean).join(" ");
  const pdf = await buildPurchaseOrderPdf({
    documentTitle: "Cotización",
    purchaseCode: quote.publicCode,
    createdAt: quote.respondedAt || quote.createdAt,
    statusLabel: "Atendida",
    quote,
    customer: {
      name: person || quote.customerName || "Cliente",
      email: profile?.email || quote.customerEmail,
      company: profile?.legal_name || profile?.company_name || "",
      taxId: profile?.tax_id || "",
      phone: profile?.corporate_phone || profile?.phone || "",
    },
    clabe: pay?.clabe || "XXXXXXXXXXXXXXXXXX",
    bankName: pay?.bank_name || "",
    accountHolder: pay?.account_holder || "",
    referenceHint: pay?.reference_hint || "",
    validUntilLabel: formatQuoteDeadline(quote.respondedAt, quote.locale),
  });

  return new NextResponse(new Blob([new Uint8Array(pdf)], { type: "application/pdf" }), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${quote.publicCode}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
