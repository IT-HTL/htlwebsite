/**
 * GET /api/staff/dashboard/summary
 */

import { NextResponse } from "next/server";

import { auditSeverity } from "@/lib/staff-audit";
import { isAdminUser } from "@/lib/staff-role";
import { requireStaffSession } from "@/lib/staff-session";
import { createClient } from "@/lib/supabase/server";

function daysFromNow(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

export async function GET() {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json(
      { ok: false, error: "supabase_not_configured" },
      { status: 503 },
    );
  }

  const auth = await requireStaffSession(supabase);
  if (!auth.ok) return auth.response;
  const { user } = auth;

  const isAdmin = isAdminUser(user);
  const now = new Date().toISOString();
  const in14 = daysFromNow(14);

  const [
    pendingCustomers,
    activeOffers,
    expiringOffers,
    activeCodes,
    expiringCodes,
    newLeads,
    auditRes,
    emailRes,
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("*", { count: "exact", head: true })
      .eq("account_status", "pending"),
    supabase
      .from("offers")
      .select("*", { count: "exact", head: true })
      .eq("active", true),
    supabase
      .from("offers")
      .select("*", { count: "exact", head: true })
      .eq("active", true)
      .not("expires_at", "is", null)
      .gte("expires_at", now)
      .lte("expires_at", in14),
    supabase
      .from("discount_codes")
      .select("*", { count: "exact", head: true })
      .eq("active", true),
    supabase
      .from("discount_codes")
      .select("*", { count: "exact", head: true })
      .eq("active", true)
      .not("expires_at", "is", null)
      .gte("expires_at", now)
      .lte("expires_at", in14),
    supabase
      .from("staff_leads")
      .select("*", { count: "exact", head: true })
      .eq("status", "new"),
    supabase
      .from("security_audit_events")
      .select("id, event_type, created_at, meta")
      .order("created_at", { ascending: false })
      .limit(30),
    isAdmin
      ? supabase
          .from("staff_email_template_sends")
          .select("id, recipient_email, subject, created_at, delivery_status")
          .order("created_at", { ascending: false })
          .limit(5)
      : Promise.resolve({ data: [], error: null }),
  ]);

  const auditRows = (auditRes.data ?? []).filter(
    (row) => auditSeverity(String(row.event_type)) === "critical",
  ).slice(0, 5);

  return NextResponse.json({
    ok: true,
    pendingCustomers: pendingCustomers.count ?? 0,
    activeOffers: activeOffers.count ?? 0,
    expiringOffers: expiringOffers.count ?? 0,
    activeCodes: activeCodes.count ?? 0,
    expiringCodes: expiringCodes.count ?? 0,
    newLeads: newLeads.count ?? 0,
    criticalAudit: auditRows,
    recentEmailSends: isAdmin ? (emailRes.data ?? []) : [],
  });
}
