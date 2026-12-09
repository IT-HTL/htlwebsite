/**
 * GET /api/staff/users/list — roster completo staff.
 */

import { NextResponse } from "next/server";

import { listStaffMembers } from "@/lib/staff-users";
import { requireStaffSession } from "@/lib/staff-session";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json(
      { ok: false, error: "supabase_not_configured" },
      { status: 503 },
    );
  }

  const auth = await requireStaffSession(supabase, { admin: true });
  if (!auth.ok) return auth.response;

  const rows = await listStaffMembers();
  return NextResponse.json({ ok: true, rows, count: rows.length });
}
