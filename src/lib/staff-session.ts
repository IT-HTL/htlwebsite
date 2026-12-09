/**
 * Validación de sesión staff (AAL2 + tope 8 h + MFA fresco 4 h).
 */

import { NextResponse } from "next/server";
import type { SupabaseClient, User } from "@supabase/supabase-js";

import { isAdminUser, isStaffUser } from "@/lib/staff-role";
import {
  isStaffAbsoluteExpired,
  isStaffMfaFresh,
  STAFF_CONSOLE_MFA_MS,
} from "@/lib/staff-session-policy";

export type StaffSessionFail =
  | "unauthorized"
  | "forbidden"
  | "session_expired"
  | "mfa_required"
  | "mfa_stale";

export type StaffSessionResult =
  | { ok: true; user: User }
  | { ok: false; error: StaffSessionFail };

const FAIL_STATUS: Record<StaffSessionFail, number> = {
  unauthorized: 401,
  forbidden: 403,
  session_expired: 401,
  mfa_required: 401,
  mfa_stale: 401,
};

export async function getValidStaffUser(
  supabase: SupabaseClient,
  opts?: { admin?: boolean },
): Promise<StaffSessionResult> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "unauthorized" };
  if (!isStaffUser(user)) return { ok: false, error: "forbidden" };
  if (opts?.admin && !isAdminUser(user)) {
    return { ok: false, error: "forbidden" };
  }
  if (isStaffAbsoluteExpired(user.last_sign_in_at)) {
    return { ok: false, error: "session_expired" };
  }

  const { data: aal, error: aalError } =
    await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aalError || !aal) {
    return { ok: false, error: "mfa_required" };
  }
  if (aal.currentLevel !== "aal2") {
    return { ok: false, error: "mfa_required" };
  }
  if (!isStaffMfaFresh(aal.currentAuthenticationMethods, STAFF_CONSOLE_MFA_MS)) {
    return { ok: false, error: "mfa_stale" };
  }

  return { ok: true, user };
}

export async function requireStaffSession(
  supabase: SupabaseClient,
  opts?: { admin?: boolean },
): Promise<{ ok: true; user: User } | { ok: false; response: NextResponse }> {
  const result = await getValidStaffUser(supabase, opts);
  if (result.ok) return result;
  return {
    ok: false,
    response: NextResponse.json(
      { ok: false, error: result.error },
      { status: FAIL_STATUS[result.error] },
    ),
  };
}
