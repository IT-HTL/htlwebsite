import { NextResponse } from "next/server";

import { getCommerceService, listQuotationsForStaff } from "@/lib/commerce-quotes";
import { requireStaffSession } from "@/lib/staff-session";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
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
  const quotations = await listQuotationsForStaff(db);
  return NextResponse.json({ ok: true, quotations });
}
