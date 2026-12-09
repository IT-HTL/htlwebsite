/**
 * GET /api/blog/admin/store — listado staff del almacén editable.
 * PUT/DELETE en /api/blog/admin/store/[id]
 */

import { NextResponse } from "next/server";

import { verifyBlogWriteAuth } from "@/lib/blog-api-auth";
import { readBlogStorePosts } from "@/lib/blog-store";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const authError = await verifyBlogWriteAuth(request);
  if (authError) return authError;

  const posts = await readBlogStorePosts();
  const sorted = [...posts].sort((a, b) =>
    b.publishedAt.localeCompare(a.publishedAt),
  );
  return NextResponse.json({
    ok: true,
    count: sorted.length,
    posts: sorted,
  });
}
