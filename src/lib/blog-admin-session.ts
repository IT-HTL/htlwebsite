import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/**
 * @deprecated Cookie legacy del editor /admin/blog (pre-consola HTL).
 * El blog staff usa sesión Supabase en /admin/htl/blog.
 * BLOG_API_SECRET queda solo para integraciones externas (ver docs/BLOG_API.md).
 */
export const BLOG_ADMIN_COOKIE = "htl_blog_admin";

const SESSION_MARK = "htl-blog-admin-v1";

function sessionToken(secret: string): string {
  return createHmac("sha256", secret).update(SESSION_MARK).digest("base64url");
}

export function isBlogAdminConfigured(): boolean {
  return Boolean(process.env.BLOG_API_SECRET?.trim());
}

export async function isBlogAdminAuthenticated(): Promise<boolean> {
  /** @deprecated Usar isStaffBlogWriter() — siempre false en consola HTL. */
  return false;
}

export async function setBlogAdminSession(): Promise<void> {
  const secret = process.env.BLOG_API_SECRET?.trim();
  if (!secret) throw new Error("BLOG_API_SECRET no configurado");

  const jar = await cookies();
  jar.set(BLOG_ADMIN_COOKIE, sessionToken(secret), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    // Sin maxAge: cookie de sesión; se borra al salir de /admin/* (BlogAdminSessionGuard).
  });
}

export async function clearBlogAdminSession(): Promise<void> {
  const jar = await cookies();
  jar.set(BLOG_ADMIN_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export function verifyBlogAdminPassword(password: string): boolean {
  const secret = process.env.BLOG_API_SECRET?.trim();
  if (!secret) return false;
  try {
    const a = Buffer.from(password.trim());
    const b = Buffer.from(secret);
    return a.length === b.length && timingSafeEqual(a, b);
  } catch {
    return false;
  }
}
