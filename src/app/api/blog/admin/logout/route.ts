import { NextResponse } from "next/server";

import { clearBlogAdminSession } from "@/lib/blog-admin-session";

export const runtime = "nodejs";

function redirectTarget(request: Request): URL {
  const url = new URL(request.url);
  const target = url.searchParams.get("redirect") ?? "/admin/blog/login";
  if (target.startsWith("/") && !target.startsWith("//")) {
    return new URL(target, url.origin);
  }
  return new URL("/admin/blog/login", url.origin);
}

export async function GET(request: Request) {
  await clearBlogAdminSession();
  return NextResponse.redirect(redirectTarget(request), 303);
}

export async function POST(request: Request) {
  await clearBlogAdminSession();
  const accept = request.headers.get("accept") ?? "";
  if (accept.includes("application/json")) {
    return NextResponse.json({ ok: true });
  }
  return NextResponse.redirect(redirectTarget(request), 303);
}
