import { NextResponse } from "next/server";

import { localBlogPosts } from "@/data/blog-posts";
import { revalidatePath } from "next/cache";

import { verifyBlogApiAuth, verifyBlogWriteAuth, getStaffBlogWriterId } from "@/lib/blog-api-auth";
import {
  buildBlogPostFromInput,
  validateCreateBlogPostInput,
} from "@/lib/blog-api-validation";
import { appendBlogStorePost, readBlogStorePosts } from "@/lib/blog-store";
import { requireStaffMfaForBlogWrite } from "@/lib/blog-staff-mfa";
import { logStaffActivity } from "@/lib/staff-activity";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const authError = verifyBlogApiAuth(request);
  if (authError) return authError;

  const store = await readBlogStorePosts();
  return NextResponse.json({
    static: localBlogPosts.length,
    store: store.length,
    posts: store,
  });
}

export async function POST(request: Request) {
  const authError = await verifyBlogWriteAuth(request);
  if (authError) return authError;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "JSON inválido. Usa Content-Type: application/json." },
      { status: 400 },
    );
  }

  const mfaResult = await requireStaffMfaForBlogWrite(body);
  if (!mfaResult.ok) return mfaResult.response;

  const validated = validateCreateBlogPostInput(mfaResult.payload);
  if (!validated.ok) {
    return NextResponse.json({ ok: false, error: validated.error }, { status: 400 });
  }

  const post = buildBlogPostFromInput(validated.data);

  try {
    await appendBlogStorePost(post);
  } catch (err) {
    const message = err instanceof Error ? err.message : "";
    if (message.startsWith("DUPLICATE_ID:")) {
      return NextResponse.json(
        { ok: false, error: `Ya existe una publicación con id ${post.id}` },
        { status: 409 },
      );
    }
    return NextResponse.json(
      { ok: false, error: "No se pudo guardar la publicación en el servidor." },
      { status: 500 },
    );
  }

  revalidatePath("/blog");
  revalidatePath("/en/blog");
  revalidatePath(`/blog/${post.id}`);
  revalidatePath(`/en/blog/${post.id}`);

  const actorId = await getStaffBlogWriterId();
  if (actorId) {
    await logStaffActivity({
      actorId,
      actionType: "blog_post_published",
      entityType: "blog_post",
      entityId: post.id,
      summary: post.title.es || post.title.en,
    });
  }

  return NextResponse.json(
    {
      ok: true,
      post,
      detailUrl: `/blog/${post.id}`,
      detailUrlEn: `/en/blog/${post.id}`,
      note:
        "Con BLOB_READ_WRITE_TOKEN en Vercel, la publicación queda guardada en Blob sin redeploy.",
    },
    { status: 201 },
  );
}
