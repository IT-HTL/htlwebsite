import { readBlobStream } from "@/lib/vercel-blob-access";

export const runtime = "nodejs";

const ALLOWED_PREFIX = "blog/uploads/";

export async function GET(
  _request: Request,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path } = await context.params;
  const pathname = path.join("/");

  if (!pathname.startsWith(ALLOWED_PREFIX)) {
    return new Response("Not found", { status: 404 });
  }

  const payload = await readBlobStream(pathname);
  if (!payload) {
    return new Response("Not found", { status: 404 });
  }

  return new Response(payload.stream, {
    headers: {
      "Content-Type": payload.contentType,
      "Cache-Control": "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
