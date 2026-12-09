import { NextResponse } from "next/server";

import { getValidStaffUser } from "@/lib/staff-session";
import { createClient } from "@/lib/supabase/server";

const HEADER = "authorization";

/** Sesión staff Supabase con rol ops/admin y política de sesión válida. */
export async function isStaffBlogWriter(): Promise<boolean> {
  const supabase = await createClient();
  if (!supabase) return false;
  const result = await getValidStaffUser(supabase);
  return result.ok;
}

/** ID del actor staff para auditoría operativa del blog. */
export async function getStaffBlogWriterId(): Promise<string | null> {
  const supabase = await createClient();
  if (!supabase) return null;
  const result = await getValidStaffUser(supabase);
  return result.ok ? result.user.id : null;
}

/** Sesión staff o Bearer / x-api-key (Postman, scripts). */
export async function verifyBlogWriteAuth(
  request: Request,
): Promise<NextResponse | null> {
  if (await isStaffBlogWriter()) return null;
  return verifyBlogApiAuth(request);
}

export function verifyBlogApiAuth(
  request: Request,
): NextResponse | null {
  const secret = process.env.BLOG_API_SECRET?.trim();
  if (!secret) {
    return NextResponse.json(
      {
        error:
          "BLOG_API_SECRET no está configurado en el servidor. Contacta al equipo de desarrollo.",
      },
      { status: 503 },
    );
  }

  const header = request.headers.get(HEADER);
  const token = header?.startsWith("Bearer ")
    ? header.slice(7).trim()
    : request.headers.get("x-api-key")?.trim();

  if (!token || token !== secret) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  return null;
}
