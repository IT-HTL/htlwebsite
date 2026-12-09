import { NextResponse } from "next/server";

import { getPurchaseReceipt } from "@/lib/commerce-quotes";
import { requireStaffSession } from "@/lib/staff-session";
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
  const auth = await requireStaffSession(supabase);
  if (!auth.ok) return auth.response;

  const receipt = await getPurchaseReceipt(id);
  if (!receipt.ok) {
    return NextResponse.json({ ok: false, error: receipt.error }, { status: 404 });
  }

  const filename = receipt.filename.replace(/["\r\n]/g, "") || "comprobante";
  return new NextResponse(new Blob([new Uint8Array(receipt.bytes)], { type: receipt.contentType }), {
    status: 200,
    headers: {
      "Content-Type": receipt.contentType,
      "Content-Disposition": `inline; filename="${filename}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
