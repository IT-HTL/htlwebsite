/**
 * Pixel GIF de apertura. GET/HEAD /api/t/o/[token]  (token puede terminar en .gif)
 */

import { NextResponse } from "next/server";

import { recordStaffEmailOpen } from "@/lib/staff-email-open-record";

export const runtime = "nodejs";

const PIXEL = Buffer.from(
  "R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7",
  "base64",
);

const PIXEL_HEADERS = {
  "Content-Type": "image/gif",
  "Cache-Control": "no-store, no-cache, must-revalidate, private, max-age=0",
  Pragma: "no-cache",
  Expires: "0",
};

function pixelResponse() {
  return new NextResponse(PIXEL, { status: 200, headers: PIXEL_HEADERS });
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ token: string }> },
) {
  const { token } = await context.params;
  await recordStaffEmailOpen(token);
  return pixelResponse();
}

export async function HEAD(
  _request: Request,
  context: { params: Promise<{ token: string }> },
) {
  const { token } = await context.params;
  await recordStaffEmailOpen(token);
  return pixelResponse();
}
