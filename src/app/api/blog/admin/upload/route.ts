import { NextResponse } from "next/server";

import { verifyBlogWriteAuth } from "@/lib/blog-api-auth";
import { saveBlogMedia, validateBlogMediaFile } from "@/lib/blog-image-upload";
import { getMultipartImageFile } from "@/lib/blog-upload-file";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  const authError = await verifyBlogWriteAuth(request);
  if (authError) return authError;

  let form: FormData;
  try {
    form = await request.formData();
  } catch (err) {
    const detail = err instanceof Error ? err.message : "";
    const tooLarge =
      detail.includes("body") ||
      detail.includes("size") ||
      detail.includes("limit");
    return NextResponse.json(
      {
        ok: false,
        error: tooLarge
          ? "El archivo es demasiado pesado para el servidor."
          : "No se recibió el archivo. Vuelve a intentarlo.",
      },
      { status: tooLarge ? 413 : 400 },
    );
  }

  const file = getMultipartImageFile(form);
  if (!file) {
    return NextResponse.json(
      { ok: false, error: "Selecciona un archivo válido." },
      { status: 400 },
    );
  }

  const validationError = validateBlogMediaFile(file);
  if (validationError) {
    return NextResponse.json({ ok: false, error: validationError }, { status: 400 });
  }

  try {
    const { mediaUrl, filename, kind } = await saveBlogMedia(file);
    return NextResponse.json({
      ok: true,
      mediaUrl,
      imageUrl: kind === "image" ? mediaUrl : undefined,
      videoUrl: kind === "video" ? mediaUrl : undefined,
      kind,
      filename,
      size: file.size,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error al subir.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
