/**
 * GET /api/staff/leads — listado bandeja leads
 */

import { NextResponse } from "next/server";

import {
  listStaffLeads,
  STAFF_LEAD_SOURCES,
  STAFF_LEAD_STATUSES,
  type StaffLeadSource,
  type StaffLeadStatus,
} from "@/lib/staff-leads";
import { requireStaffSession } from "@/lib/staff-session";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, error: "config" }, { status: 503 });
  }

  const auth = await requireStaffSession(supabase);
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const statusParam = url.searchParams.get("status") ?? "all";
  const sourceParam = url.searchParams.get("source") ?? "all";
  const assignedParam = url.searchParams.get("assigned") ?? "all";
  const q = url.searchParams.get("q") ?? "";
  const page = Math.max(0, Number(url.searchParams.get("page") ?? "0") || 0);

  const status = STAFF_LEAD_STATUSES.includes(statusParam as StaffLeadStatus)
    ? (statusParam as StaffLeadStatus)
    : "all";
  const source = STAFF_LEAD_SOURCES.includes(sourceParam as StaffLeadSource)
    ? (sourceParam as StaffLeadSource)
    : "all";

  try {
    const result = await listStaffLeads(supabase, {
      status,
      source,
      q,
      assignedTo: assignedParam as "all" | "unassigned" | string,
      page,
    });
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    console.error("[api/staff/leads]", err);
    return NextResponse.json({ ok: false, error: "load_failed" }, { status: 500 });
  }
}
