import { NextResponse } from "next/server";

import { verifyBlogWriteAuth } from "@/lib/blog-api-auth";
import { translateEsToEn } from "@/lib/blog-translate";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const authError = await verifyBlogWriteAuth(request);
  if (authError) return authError;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "JSON inválido." },
      { status: 400 },
    );
  }

  const text =
    body && typeof body === "object" && "text" in body
      ? String((body as { text: unknown }).text)
      : "";

  if (!text.trim()) {
    return NextResponse.json({ ok: true, translated: "" });
  }

  if (text.length > 12_000) {
    return NextResponse.json(
      { ok: false, error: "Texto demasiado largo para traducir automáticamente." },
      { status: 400 },
    );
  }

  try {
    const translated = await translateEsToEn(text);
    return NextResponse.json({ ok: true, translated });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Error al traducir.";
    return NextResponse.json({ ok: false, error: message }, { status: 502 });
  }
}
