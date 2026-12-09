/**
 * GET /api/staff/email-templates/external-quota
 */

import { NextResponse } from "next/server";

import { getExternalEmailQuota } from "@/lib/staff-email-external";
import { requireStaffSession } from "@/lib/staff-session";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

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
  const { user } = auth;

  try {
    const quota = await getExternalEmailQuota(supabase, user.id);
    return NextResponse.json({ ok: true, ...quota });
  } catch (err) {
    console.error("[api/staff/email-templates/external-quota]", err);
    return NextResponse.json({ ok: false, error: "quota_failed" }, { status: 500 });
  }
}
