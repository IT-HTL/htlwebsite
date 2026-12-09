import { NextResponse } from "next/server";

import { submitQuotationPaymentProof } from "@/lib/commerce-quotes";
import { sendPurchaseReceiptEmail } from "@/lib/purchase-receipt-email";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

function normalizeReceiptType(type: string, filename: string): string {
  const raw = type.trim().toLowerCase();
  if (raw === "image/jpg" || raw === "image/pjpeg") return "image/jpeg";
  if (
    raw === "image/jpeg" ||
    raw === "image/png" ||
    raw === "image/webp" ||
    raw === "application/pdf"
  ) {
    return raw;
  }
  const name = filename.toLowerCase();
  if (name.endsWith(".pdf")) return "application/pdf";
  if (name.endsWith(".png")) return "image/png";
  if (name.endsWith(".webp")) return "image/webp";
  if (name.endsWith(".jpg") || name.endsWith(".jpeg")) return "image/jpeg";
  return raw || "application/octet-stream";
}

export async function POST(request: Request, { params }: Params) {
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
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_body" }, { status: 400 });
  }
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ ok: false, error: "invalid_file" }, { status: 400 });
  }
  const bytes = Buffer.from(await file.arrayBuffer());
  const saved = await submitQuotationPaymentProof({
    userId: user.id,
    quotationId: id,
    filename: file.name || "comprobante",
    contentType: normalizeReceiptType(file.type, file.name),
    bytes,
  });
  if (!saved.ok) {
    const status = saved.error === "not_found" ? 404 : saved.error === "expired" ? 409 : 400;
    return NextResponse.json({ ok: false, error: saved.error }, { status });
  }
  let emailSent = false;
  if (!saved.alreadySubmitted) {
    try {
      emailSent = await sendPurchaseReceiptEmail(saved.purchaseId);
    } catch (err) {
      console.error("[purchase receipt email]", err);
    }
  }
  return NextResponse.json({ ok: true, publicCode: saved.publicCode, emailSent });
}
