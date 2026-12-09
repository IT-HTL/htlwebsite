import { NextResponse } from "next/server";

import { getCommerceService, getQuotationById } from "@/lib/commerce-quotes";
import { buildPurchaseOrderPdf } from "@/lib/purchase-order-pdf";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export async function GET(request: Request, { params }: Params) {
  const { id } = await params;
  const inline = new URL(request.url).searchParams.get("view") === "1";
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
  const { data: purchase } = await db
    .from("customer_purchases")
    .select("id, public_code, user_id, quotation_id, status, created_at")
    .eq("id", id)
    .maybeSingle();
  if (!purchase || purchase.user_id !== user.id) {
    return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
  }
  const quote = await getQuotationById(db, purchase.quotation_id);
  if (!quote) {
    return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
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
  const paid = purchase.status === "in_delivery";
  const pdf = await buildPurchaseOrderPdf({
    purchaseCode: purchase.public_code,
    createdAt: purchase.created_at,
    documentTitle: paid ? "Confirmación de orden" : undefined,
    statusLabel:
      purchase.status === "verifying"
        ? "Verificación en curso"
        : purchase.status === "in_delivery"
          ? "Pago recibido"
          : "Pendiente a pagar",
    paid,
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
  });

  return new NextResponse(new Blob([new Uint8Array(pdf)], { type: "application/pdf" }), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${paid ? `confirmacion-${purchase.public_code}` : purchase.public_code}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
