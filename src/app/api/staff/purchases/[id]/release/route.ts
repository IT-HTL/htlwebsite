import { NextResponse } from "next/server";

import { getCommerceService, getQuotationById, releasePurchaseToDelivery } from "@/lib/commerce-quotes";
import { sendPurchasePaidEmail } from "@/lib/purchase-paid-email";
import { availableTotal, formatMoney } from "@/lib/quote-validity";
import { logStaffActivity } from "@/lib/staff-activity";
import { requireStaffSession } from "@/lib/staff-session";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export async function POST(_request: Request, { params }: Params) {
  const { id } = await params;
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, error: "config" }, { status: 503 });
  }
  const auth = await requireStaffSession(supabase);
  if (!auth.ok) return auth.response;

  const result = await releasePurchaseToDelivery(id);
  if (!result.ok) {
    const status = result.error === "not_found" ? 404 : 409;
    return NextResponse.json({ ok: false, error: result.error }, { status });
  }
  const db = getCommerceService();
  if (db) {
    const { data: purchase } = await db
      .from("customer_purchases")
      .select("public_code, quotation_id")
      .eq("id", id)
      .maybeSingle();
    const quote = purchase ? await getQuotationById(db, purchase.quotation_id) : null;
    const total = availableTotal(quote?.lines ?? []);
    await logStaffActivity({
      actorId: auth.user.id,
      actionType: "purchase_payment_released",
      entityType: "customer_purchase",
      entityId: id,
      summary: `Pago confirmado ${purchase?.public_code ?? id} · ${formatMoney(total.amount, total.currency)}`,
      meta: {
        publicCode: purchase?.public_code ?? null,
        amount: total.amount,
        currency: total.currency,
      },
    });
  }
  let emailSent = false;
  try {
    emailSent = await sendPurchasePaidEmail(id);
  } catch (err) {
    console.error("[purchase paid email]", err);
  }
  return NextResponse.json({ ok: true, emailSent });
}
