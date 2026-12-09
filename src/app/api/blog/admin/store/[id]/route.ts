/**
 * GET/PUT/PATCH/DELETE /api/blog/admin/store/[id]
 */

import { NextResponse } from "next/server";

import { verifyBlogWriteAuth, getStaffBlogWriterId } from "@/lib/blog-api-auth";
import {
  updateBlogPostFromInput,
  validateCreateBlogPostInput,
} from "@/lib/blog-api-validation";
import { requireStaffMfaForBlogWrite } from "@/lib/blog-staff-mfa";
import { logStaffActivity } from "@/lib/staff-activity";
import {
  deleteBlogStorePost,
  getBlogStorePostById,
  updateBlogStorePost,
} from "@/lib/blog-store";

import { revalidateBlogPaths } from "@/lib/blog-revalidate";

export const runtime = "nodejs";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: Request, context: RouteContext) {
  const authError = await verifyBlogWriteAuth(request);
  if (authError) return authError;

  const { id } = await context.params;
  const post = await getBlogStorePostById(id);
  if (!post) {
    return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, post });
}

export async function PUT(request: Request, context: RouteContext) {
  const authError = await verifyBlogWriteAuth(request);
  if (authError) return authError;

  const { id } = await context.params;
  const existing = await getBlogStorePostById(id);
  if (!existing) {
    return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  const mfaResult = await requireStaffMfaForBlogWrite(body);
  if (!mfaResult.ok) return mfaResult.response;

  const payload = { ...mfaResult.payload, id };

  const validated = validateCreateBlogPostInput(payload);
  if (!validated.ok) {
    return NextResponse.json({ ok: false, error: validated.error }, { status: 400 });
  }

  const archived = mfaResult.payload.archived === true;

  const post = updateBlogPostFromInput(existing, {
    ...validated.data,
    id,
    archived,
  });

  try {
    await updateBlogStorePost(post);
  } catch (err) {
    const message = err instanceof Error ? err.message : "update_failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }

  revalidateBlogPaths(id);

  const actorId = await getStaffBlogWriterId();
  if (actorId) {
    await logStaffActivity({
      actorId,
      actionType: "blog_post_updated",
      entityType: "blog_post",
      entityId: post.id,
      summary: post.title.es || post.title.en,
    });
  }

  return NextResponse.json({
    ok: true,
    post,
    detailUrl: `/blog/${post.id}`,
  });
}

export async function DELETE(request: Request, context: RouteContext) {
  const authError = await verifyBlogWriteAuth(request);
  if (authError) return authError;

  const { id } = await context.params;
  let body: unknown = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const mfaResult = await requireStaffMfaForBlogWrite(body);
  if (!mfaResult.ok) return mfaResult.response;

  const removed = await deleteBlogStorePost(id);
  if (!removed) {
    return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
  }

  revalidateBlogPaths(id);

  const actorId = await getStaffBlogWriterId();
  if (actorId) {
    await logStaffActivity({
      actorId,
      actionType: "blog_post_deleted",
      entityType: "blog_post",
      entityId: id,
      summary: id,
    });
  }

  return NextResponse.json({ ok: true, id });
}

export async function PATCH(request: Request, context: RouteContext) {
  const authError = await verifyBlogWriteAuth(request);
  if (authError) return authError;

  const { id } = await context.params;
  const existing = await getBlogStorePostById(id);
  if (!existing) {
    return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  const mfaResult = await requireStaffMfaForBlogWrite(body);
  if (!mfaResult.ok) return mfaResult.response;

  const archived =
    typeof mfaResult.payload.archived === "boolean"
      ? mfaResult.payload.archived
      : undefined;

  if (archived === undefined) {
    return NextResponse.json({ ok: false, error: "archived_required" }, { status: 400 });
  }

  const post = { ...existing, archived };
  await updateBlogStorePost(post);
  revalidateBlogPaths(id);

  const actorId = await getStaffBlogWriterId();
  if (actorId) {
    await logStaffActivity({
      actorId,
      actionType: archived ? "blog_post_archived" : "blog_post_updated",
      entityType: "blog_post",
      entityId: id,
      summary: existing.title.es || existing.title.en,
      meta: { archived },
    });
  }

  return NextResponse.json({ ok: true, post });
}
