import { NextResponse } from "next/server";

import { getCommerceService, getPurchaseRecord } from "@/lib/commerce-quotes";
import { requireStaffSession } from "@/lib/staff-session";
import { createClient } from "@/lib/supabase/server";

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
  const db = getCommerceService();
  if (!db) {
    return NextResponse.json({ ok: false, error: "config" }, { status: 503 });
  }
  const purchase = await getPurchaseRecord(db, id);
  if (!purchase) {
    return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, purchase });
}
