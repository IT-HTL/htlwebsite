import { NextResponse } from "next/server";

import { getCommerceService, listQuotationsForUser } from "@/lib/commerce-quotes";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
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
  const quotations = await listQuotationsForUser(db, user.id);
  return NextResponse.json({ ok: true, quotations });
}
