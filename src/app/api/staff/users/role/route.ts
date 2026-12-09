/**
 * POST /api/staff/users/role
 * Admin + MFA — promover (ops/admin) o revocar staff.
 */

import { NextResponse } from "next/server";

import { clientIpFromRequest, rateLimit } from "@/lib/api-rate-limit";
import { readJsonBody, tooManyRequests } from "@/lib/api-request";
import { verifyStaffMfaTotp } from "@/lib/staff-mfa";
import type { StaffRole } from "@/lib/staff-role";
import { countStaffAdmins, getStaffUserAuth, setStaffUserRole } from "@/lib/staff-users";
import { requireStaffSession } from "@/lib/staff-session";
import { createClient } from "@/lib/supabase/server";

type RoleBody = {
  userId?: string;
  role?: StaffRole | null;
  code?: string;
};

function clientMeta(request: Request) {
  return {
    ip: clientIpFromRequest(request) ?? undefined,
    userAgent: request.headers.get("user-agent")?.slice(0, 220) ?? undefined,
  };
}

export async function POST(request: Request) {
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
  const limited = rateLimit(
    `staff-users-role:${user.id}:${ip}`,
    12,
    10 * 60 * 1000,
  );
  if (!limited.ok) return tooManyRequests(limited.retryAfterSec);

  const bodyResult = await readJsonBody<RoleBody>(request);
  if (!bodyResult.ok) return bodyResult.response;

  const targetUserId = (bodyResult.data.userId ?? "").trim();
  const roleRaw = bodyResult.data.role;
  const role =
    roleRaw === "ops" || roleRaw === "admin"
      ? roleRaw
      : roleRaw === null
        ? null
        : undefined;

  if (!targetUserId || role === undefined) {
    return NextResponse.json(
      { ok: false, error: "invalid_payload" },
      { status: 400 },
    );
  }

  if (targetUserId === user.id && role !== "admin") {
    return NextResponse.json(
      { ok: false, error: "cannot_change_own_role" },
      { status: 400 },
    );
  }

  const mfa = await verifyStaffMfaTotp(supabase, bodyResult.data.code ?? "");
  if (!mfa.ok) {
    return NextResponse.json(
      { ok: false, error: mfa.error },
      { status: mfa.status },
    );
  }

  const { user: targetUser, error: lookupErr } =
    await getStaffUserAuth(targetUserId);
  if (lookupErr || !targetUser) {
    return NextResponse.json(
      { ok: false, error: lookupErr ?? "user_not_found" },
      { status: lookupErr === "service_not_configured" ? 503 : 404 },
    );
  }

  const previousRole =
    targetUser.app_metadata?.role === "ops" ||
    targetUser.app_metadata?.role === "admin"
      ? targetUser.app_metadata.role
      : null;

  if (previousRole === "admin" && role !== "admin") {
    const admins = await countStaffAdmins();
    if (admins <= 1) {
      return NextResponse.json(
        { ok: false, error: "last_admin_protected" },
        { status: 409 },
      );
    }
  }

  const result = await setStaffUserRole(targetUserId, role);
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: result.error },
      { status: 400 },
    );
  }

  const meta = clientMeta(request);
  const auditType = role ? "staff_role_granted" : "staff_role_revoked";
  await supabase.rpc("log_security_event", {
    p_event_type: auditType,
    p_meta: {
      target_user_id: targetUserId,
      target_email: result.email,
      previous_role: result.previousRole,
      new_role: role,
    },
    p_ip: meta.ip ?? null,
    p_user_agent: meta.userAgent ?? null,
  });

  return NextResponse.json({
    ok: true,
    userId: targetUserId,
    previousRole: result.previousRole,
    role,
  });
}
