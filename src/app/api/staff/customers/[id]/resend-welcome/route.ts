/**
 * POST /api/staff/customers/[id]/resend-welcome
 */

import { NextResponse } from "next/server";

import { clientIpFromRequest, rateLimit } from "@/lib/api-rate-limit";
import { tooManyRequests } from "@/lib/api-request";
import { getCustomerProfileEmail } from "@/lib/staff-customer-actions";
import { requireStaffSession } from "@/lib/staff-session";
import { sendWelcomeEmailViaResend } from "@/lib/welcome-onboarding";
import { createClient } from "@/lib/supabase/server";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(_request: Request, context: RouteContext) {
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

  const ip = clientIpFromRequest(_request);
  const limited = rateLimit(
    `staff-customer-welcome:${user.id}:${ip}`,
    15,
    10 * 60 * 1000,
  );
  if (!limited.ok) return tooManyRequests(limited.retryAfterSec);

  const { id } = await context.params;
  const email = await getCustomerProfileEmail(id);
  if (!email) {
    return NextResponse.json({ ok: false, error: "user_not_found" }, { status: 404 });
  }

  try {
    const sent = await sendWelcomeEmailViaResend(email);
    if (!sent.sent) {
      return NextResponse.json(
        { ok: false, error: sent.reason ?? "email_failed" },
        { status: 503 },
      );
    }
    return NextResponse.json({ ok: true, email });
  } catch (e) {
    const message = e instanceof Error ? e.message : "email_failed";
    return NextResponse.json({ ok: false, error: message }, { status: 502 });
  }
}
