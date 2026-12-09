/**
 * POST /api/staff/customers/[id]/activate — MFA + activar cuenta pending.
 */

import { NextResponse } from "next/server";

import { clientIpFromRequest, rateLimit } from "@/lib/api-rate-limit";
import { readJsonBody, tooManyRequests } from "@/lib/api-request";
import { activateCustomerByStaff } from "@/lib/staff-customer-actions";
import { verifyStaffMfaTotp } from "@/lib/staff-mfa";
import { requireStaffSession } from "@/lib/staff-session";
import { createClient } from "@/lib/supabase/server";

type Body = { code?: string };

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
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

  const ip = clientIpFromRequest(request);
  const limited = rateLimit(
    `staff-customer-activate:${user.id}:${ip}`,
    20,
    10 * 60 * 1000,
  );
  if (!limited.ok) return tooManyRequests(limited.retryAfterSec);

  const bodyResult = await readJsonBody<Body>(request);
  if (!bodyResult.ok) return bodyResult.response;

  const mfa = await verifyStaffMfaTotp(supabase, bodyResult.data.code ?? "");
  if (!mfa.ok) {
    return NextResponse.json(
      { ok: false, error: mfa.error },
      { status: mfa.status },
    );
  }

  const { id } = await context.params;
  const result = await activateCustomerByStaff(id);
  if (!result.ok) {
    const status =
      result.error === "user_not_found"
        ? 404
        : result.error === "already_active"
          ? 409
          : 400;
    return NextResponse.json({ ok: false, error: result.error }, { status });
  }

  return NextResponse.json({ ok: true, userId: id, email: result.email });
}
