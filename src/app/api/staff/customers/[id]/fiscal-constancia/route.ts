/**
 * GET /api/staff/customers/[id]/fiscal-constancia
 * Metadatos de constancia (staff MFA).
 */

import { NextResponse } from "next/server";

import { clientIpFromRequest, rateLimit } from "@/lib/api-rate-limit";
import { tooManyRequests } from "@/lib/api-request";
import { getActiveFiscalConstanciaAdmin } from "@/lib/fiscal-constancia-service";
import { requireStaffSession } from "@/lib/staff-session";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json(
      { ok: false, error: "supabase_not_configured" },
      { status: 503 },
    );
  }

  const staff = await requireStaffSession(supabase);
  if (!staff.ok) return staff.response;

  const { id: customerId } = await context.params;
  if (!UUID_RE.test(customerId)) {
    return NextResponse.json({ ok: false, error: "bad_id" }, { status: 400 });
  }

  const ip = clientIpFromRequest(request);
  const limited = rateLimit(
    `staff-fiscal-meta:${staff.user.id}:${ip}`,
    40,
    10 * 60 * 1000,
  );
  if (!limited.ok) return tooManyRequests(limited.retryAfterSec);

  const meta = await getActiveFiscalConstanciaAdmin(customerId);
  return NextResponse.json({ ok: true, document: meta });
}
