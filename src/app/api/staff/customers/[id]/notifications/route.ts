/**
 * GET /api/staff/customers/[id]/notifications
 */

import { NextResponse } from "next/server";

import { requireStaffSession } from "@/lib/staff-session";
import { createClient } from "@/lib/supabase/server";
import { createClient as createServiceClient } from "@supabase/supabase-js";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json(
      { ok: false, error: "supabase_not_configured" },
      { status: 503 },
    );
  }

  const auth = await requireStaffSession(supabase);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) {
    return NextResponse.json(
      { ok: false, error: "service_not_configured" },
      { status: 503 },
    );
  }

  const admin = createServiceClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data, error } = await admin
    .from("notifications")
    .select("id, title, message, created_at, read")
    .eq("user_id", id)
    .order("created_at", { ascending: false })
    .limit(12);

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }

  const rows = (data ?? []).map((row) => ({
    id: row.id as string,
    title: row.title as string,
    body: (row.message as string | null) ?? null,
    created_at: row.created_at as string,
    read_at: row.read ? null : null,
    unread: !(row.read as boolean),
  }));

  return NextResponse.json({ ok: true, rows });
}
