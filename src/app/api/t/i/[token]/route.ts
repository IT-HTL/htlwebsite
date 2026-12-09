/**
 * Proxy de imágenes del HTML: registra apertura y sirve el recurso original.
 * GET /api/t/i/[token]?u=
 */

import { NextResponse } from "next/server";

import { recordStaffEmailOpen } from "@/lib/staff-email-open-record";
import { isSafeExternalHttpUrl } from "@/lib/staff-email-tracking-html";
import { trackingTargetFromRequest } from "@/lib/staff-email-tracking-target";

export const runtime = "nodejs";

const MAX_BYTES = 8_000_000;

function targetFrom(request: Request): string | null {
  return trackingTargetFromRequest(request);
}

async function fetchSafeImage(url: string, hops = 0): Promise<Response | null> {
  if (hops > 3 || !isSafeExternalHttpUrl(url)) return null;
  const res = await fetch(url, {
    redirect: "manual",
    headers: { Accept: "image/avif,image/webp,image/gif,image/jpeg,image/png,image/*,*/*;q=0.8" },
    signal: AbortSignal.timeout(8_000),
    cache: "no-store",
  });
  if (res.status >= 300 && res.status < 400) {
    const loc = res.headers.get("location");
    if (!loc) return null;
    try {
      return fetchSafeImage(new URL(loc, url).toString(), hops + 1);
    } catch {
      return null;
    }
  }
  return res.ok ? res : null;
}

export async function GET(
  request: Request,
  context: { params: Promise<{ token: string }> },
) {
  const { token } = await context.params;
  const target = targetFrom(request);
  await recordStaffEmailOpen(token);
  if (!target) {
    const PIXEL = Buffer.from(
      "R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7",
      "base64",
    );
    return new NextResponse(PIXEL, {
      status: 200,
      headers: {
        "Content-Type": "image/gif",
        "Cache-Control": "no-store, no-cache, must-revalidate, private, max-age=0",
      },
    });
  }

  try {
    const upstream = await fetchSafeImage(target);
    if (!upstream) return NextResponse.redirect(target, 302);
    const contentType = upstream.headers.get("content-type") ?? "";
    const mime = contentType.split(";")[0]?.trim().toLowerCase() ?? "";
    if (mime && !mime.startsWith("image/") && mime !== "application/octet-stream") {
      return NextResponse.redirect(target, 302);
    }
    const buf = await upstream.arrayBuffer();
    if (buf.byteLength === 0 || buf.byteLength > MAX_BYTES) {
      return NextResponse.redirect(target, 302);
    }
    return new NextResponse(buf, {
      status: 200,
      headers: {
        "Content-Type": mime.startsWith("image/") ? mime : "application/octet-stream",
        "Cache-Control": "private, max-age=300",
      },
    });
  } catch {
    return NextResponse.redirect(target, 302);
  }
}
