/**
 * Proxy de clics (correos antiguos ya enviados con href reescrito).
 * Los envíos nuevos no envuelven enlaces; este handler sigue redirigiendo
 * al destino original cuando llega ?u=.
 */

import { NextResponse } from "next/server";

import { recordStaffEmailClick } from "@/lib/staff-email-open-record";
import { trackingTargetFromRequest } from "@/lib/staff-email-tracking-target";

export const runtime = "nodejs";

export async function GET(
  request: Request,
  context: { params: Promise<{ token: string }> },
) {
  const { token } = await context.params;
  const target = trackingTargetFromRequest(request);
  await recordStaffEmailClick(token);
  if (!target) {
    return NextResponse.redirect("https://www.htlelectronics.com/", 302);
  }
  return NextResponse.redirect(target, 302);
}
