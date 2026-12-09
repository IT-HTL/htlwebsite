/**
 * GET /api/staff/roster — lista mínima de staff para asignación de leads
 */

import { NextResponse } from "next/server";

import { listStaffMembers } from "@/lib/staff-users";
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

  try {
    const rows = await listStaffMembers();
    return NextResponse.json({
      ok: true,
      rows: rows.map((r) => ({
        id: r.id,
        label: r.label,
        email: r.email,
        role: r.role,
      })),
    });
  } catch (err) {
    console.error("[api/staff/roster]", err);
    return NextResponse.json({ ok: false, error: "load_failed" }, { status: 500 });
  }
}
