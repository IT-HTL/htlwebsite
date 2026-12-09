/**
 * PATCH /api/staff/leads/[id] — estado, asignación, notas
 */

import { NextResponse } from "next/server";

import { logStaffActivity } from "@/lib/staff-activity";
import {
  getStaffLeadById,
  STAFF_LEAD_STATUSES,
  updateStaffLead,
  type StaffLeadStatus,
} from "@/lib/staff-leads";
import { requireStaffSession } from "@/lib/staff-session";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, error: "config" }, { status: 503 });
  }

  const auth = await requireStaffSession(supabase);
  if (!auth.ok) return auth.response;
  const { user } = auth;

  let body: {
    status?: string;
    assigned_to?: string | null;
    staff_notes?: string | null;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  const before = await getStaffLeadById(supabase, id);
  if (!before) {
    return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
  }

  const patch: {
    status?: StaffLeadStatus;
    assigned_to?: string | null;
    staff_notes?: string | null;
  } = {};

  if (body.status !== undefined) {
    if (!STAFF_LEAD_STATUSES.includes(body.status as StaffLeadStatus)) {
      return NextResponse.json({ ok: false, error: "invalid_status" }, { status: 400 });
    }
    patch.status = body.status as StaffLeadStatus;
  }
  if (body.assigned_to !== undefined) {
    patch.assigned_to =
      typeof body.assigned_to === "string" && body.assigned_to.trim()
        ? body.assigned_to.trim()
        : null;
  }
  if (body.staff_notes !== undefined) {
    patch.staff_notes =
      typeof body.staff_notes === "string" ? body.staff_notes : null;
  }

  try {
    const lead = await updateStaffLead(supabase, id, patch);

    if (patch.status && patch.status !== before.status) {
      await logStaffActivity({
        actorId: user!.id,
        actionType: "lead_status_changed",
        entityType: "staff_lead",
        entityId: id,
        summary: `Lead ${id.slice(0, 8)} → ${patch.status}`,
        meta: { from: before.status, to: patch.status, source: before.source },
      });
    }
    if (
      patch.assigned_to !== undefined &&
      patch.assigned_to !== before.assigned_to
    ) {
      await logStaffActivity({
        actorId: user!.id,
        actionType: "lead_assigned",
        entityType: "staff_lead",
        entityId: id,
        summary: patch.assigned_to
          ? `Lead asignado a ${patch.assigned_to.slice(0, 8)}`
          : "Lead sin asignar",
        meta: {
          assigned_to: patch.assigned_to,
          previous: before.assigned_to,
        },
      });
    }

    return NextResponse.json({ ok: true, lead });
  } catch (err) {
    console.error("[api/staff/leads/[id]]", err);
    return NextResponse.json({ ok: false, error: "update_failed" }, { status: 500 });
  }
}
