/**
 * GET /api/staff/users/search?q=
 * Admin — busca usuarios por email para promover/revocar staff.
 */

import { NextResponse } from "next/server";

import { clientIpFromRequest, rateLimit } from "@/lib/api-rate-limit";
import { searchStaffUserCandidates } from "@/lib/staff-users";
import { requireStaffSession } from "@/lib/staff-session";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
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

  const ip = clientIpFromRequest(request);
  const limited = rateLimit(`staff-users-search:${user.id}:${ip}`, 30, 60_000);
  if (!limited.ok) {
    return NextResponse.json(
      { ok: false, error: "rate_limited", retryAfterSec: limited.retryAfterSec },
      { status: 429 },
    );
  }

  const url = new URL(request.url);
  const q = url.searchParams.get("q") ?? "";
  if (q.trim().length < 2) {
    return NextResponse.json({ ok: true, rows: [] });
  }

  try {
    const rows = await searchStaffUserCandidates(q);
    return NextResponse.json({ ok: true, rows });
  } catch (e) {
    const message = e instanceof Error ? e.message : "search_failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
