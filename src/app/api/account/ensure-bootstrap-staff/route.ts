/**
 * POST /api/account/ensure-bootstrap-staff
 * Si la sesión es de un correo HTL bootstrap y aún no es staff → admin.
 * El cliente debe refreshSession() si promoted=true para renovar el JWT.
 */

import { NextResponse } from "next/server";

import { ensureBootstrapStaffRole } from "@/lib/staff-bootstrap";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json(
      { ok: false, error: "supabase_not_configured" },
      { status: 503 },
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  const result = await ensureBootstrapStaffRole(user);
  return NextResponse.json({
    ok: true,
    promoted: result.promoted,
    role: result.role,
  });
}
