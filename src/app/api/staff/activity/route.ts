/**
 * GET /api/staff/activity — auditoría operativa
 * POST — registrar evento (staff autenticado)
 * DELETE — eliminar registros con verificación MFA (admin)
 */

import { NextResponse } from "next/server";

import {
  isStaffActivityType,
  listStaffActivity,
  logStaffActivity,
  type StaffActivityType,
} from "@/lib/staff-activity";
import { verifyStaffMfaTotp } from "@/lib/staff-mfa";
import { requireStaffSession } from "@/lib/staff-session";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service-client";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, error: "config" }, { status: 503 });
  }

  const auth = await requireStaffSession(supabase);
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const actionType = url.searchParams.get("action") ?? "all";
  const q = url.searchParams.get("q") ?? "";
  const from = url.searchParams.get("from") ?? "";
  const to = url.searchParams.get("to") ?? "";
  const page = Math.max(0, Number(url.searchParams.get("page") ?? "0") || 0);

  try {
    const result = await listStaffActivity(supabase, {
      actionType:
        actionType !== "all" && isStaffActivityType(actionType)
          ? actionType
          : "all",
      q,
      from: from || undefined,
      to: to || undefined,
      page,
    });
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    console.error("[api/staff/activity GET]", err);
    return NextResponse.json({ ok: false, error: "load_failed" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, error: "config" }, { status: 503 });
  }

  const auth = await requireStaffSession(supabase);
  if (!auth.ok) return auth.response;
  const { user } = auth;

  let body: {
    actionType?: string;
    entityType?: string;
    entityId?: string;
    summary?: string;
    meta?: Record<string, unknown>;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  if (!body.actionType || !isStaffActivityType(body.actionType)) {
    return NextResponse.json({ ok: false, error: "invalid_action" }, { status: 400 });
  }

  await logStaffActivity({
    actorId: user!.id,
    actionType: body.actionType as StaffActivityType,
    entityType: body.entityType ?? null,
    entityId: body.entityId ?? null,
    summary: body.summary ?? null,
    meta: body.meta,
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, error: "config" }, { status: 503 });
  }

  const auth = await requireStaffSession(supabase, { admin: true });
  if (!auth.ok) return auth.response;

  let body: { ids?: string[]; all?: boolean; mfaCode?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  const code = typeof body.mfaCode === "string" ? body.mfaCode : "";
  if (!code) {
    return NextResponse.json({ ok: false, error: "mfa_code_required" }, { status: 400 });
  }

  const mfa = await verifyStaffMfaTotp(supabase, code);
  if (!mfa.ok) {
    return NextResponse.json({ ok: false, error: mfa.error }, { status: mfa.status });
  }

  const admin = createServiceClient();
  if (!admin) {
    return NextResponse.json({ ok: false, error: "config" }, { status: 503 });
  }

  try {
    let deleted = 0;

    if (body.all === true) {
      const { count, error } = await admin
        .from("staff_activity_log")
        .delete({ count: "exact" })
        .neq("id", "00000000-0000-0000-0000-000000000000");
      if (error) throw error;
      deleted = count ?? 0;
    } else if (Array.isArray(body.ids) && body.ids.length > 0) {
      const ids = body.ids
        .filter((v): v is string => typeof v === "string")
        .slice(0, 500);
      if (ids.length === 0) {
        return NextResponse.json({ ok: false, error: "ids_required" }, { status: 400 });
      }
      const { count, error } = await admin
        .from("staff_activity_log")
        .delete({ count: "exact" })
        .in("id", ids);
      if (error) throw error;
      deleted = count ?? 0;
    } else {
      return NextResponse.json(
        { ok: false, error: "ids_or_all_required" },
        { status: 400 },
      );
    }

    return NextResponse.json({ ok: true, deleted });
  } catch (err) {
    console.error("[api/staff/activity DELETE]", err);
    return NextResponse.json({ ok: false, error: "delete_failed" }, { status: 500 });
  }
}
