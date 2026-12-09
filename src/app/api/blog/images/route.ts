import { NextResponse } from "next/server";

import { verifyBlogApiAuth } from "@/lib/blog-api-auth";
import { saveBlogImage, validateBlogImageFile } from "@/lib/blog-image-upload";
import { getMultipartImageFile } from "@/lib/blog-upload-file";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const authError = verifyBlogApiAuth(request);
  if (authError) return authError;

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Se esperaba multipart/form-data con el campo file." },
      { status: 400 },
    );
  }

  const file = getMultipartImageFile(form);
  if (!file) {
    return NextResponse.json(
      { error: 'Incluye el campo "file" con la imagen.' },
      { status: 400 },
    );
  }

  const validationError = validateBlogImageFile(file);
  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400 });
  }

  try {
    const { imageUrl, filename } = await saveBlogImage(file);
    return NextResponse.json(
      {
        ok: true,
        imageUrl,
        filename,
        size: file.size,
        mimeType: file.type,
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      { error: "No se pudo guardar la imagen." },
      { status: 500 },
    );
  }
}
