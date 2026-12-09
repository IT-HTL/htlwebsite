import { NextResponse } from "next/server";

import { isStaffBlogWriter } from "@/lib/blog-api-auth";

export const runtime = "nodejs";

export async function GET() {
  const staff = await isStaffBlogWriter();
  return NextResponse.json(
    { ok: staff, source: staff ? "staff" : null },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    },
  );
}
