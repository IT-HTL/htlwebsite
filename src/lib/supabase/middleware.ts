/**
 * Refresco de sesión Supabase en el middleware de Next.js.
 * Solo llama a Auth cuando hay cookies de sesión (evita egress en tráfico anónimo).
 * Staff: cierra sesión si pasó el tope de 8 h o 30 min sin actividad en rutas protegidas.
 */

import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { isStaffUser } from "@/lib/staff-role";
import { isStaffAbsoluteExpired, STAFF_IDLE_MS, STAFF_SEEN_COOKIE } from "@/lib/staff-session-policy";
import { getSupabasePublicConfig } from "@/lib/supabase/config";

/** Cookies `sb-<ref>-auth-token` (y chunks `.0`, `.1`, …). */
function hasSupabaseAuthCookie(request: NextRequest): boolean {
  return request.cookies
    .getAll()
    .some(({ name }) => /^sb-.*-auth-token(?:\.\d+)?$/.test(name));
}

function staffSeenCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}

function copyCookies(from: NextResponse, to: NextResponse) {
  from.cookies.getAll().forEach((cookie) => {
    to.cookies.set(cookie);
  });
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });
  const { url, anonKey, isConfigured } = getSupabasePublicConfig();
  if (!isConfigured) return supabaseResponse;

  // Sin sesión: no hay JWT que refrescar → no llamar a Auth (bots / anónimos / prefetch).
  if (!hasSupabaseAuthCookie(request)) {
    return supabaseResponse;
  }

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          supabaseResponse.cookies.set(name, value, options);
        });
      },
    },
  });

  // Importante: getUser() refresca el JWT; no usar getSession() aquí.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isStaffUser(user)) {
    if (request.cookies.has(STAFF_SEEN_COOKIE)) {
      supabaseResponse.cookies.set(
        STAFF_SEEN_COOKIE,
        "",
        staffSeenCookieOptions(0),
      );
    }
    return supabaseResponse;
  }

  const seenRaw = request.cookies.get(STAFF_SEEN_COOKIE)?.value;
  const seenAt = seenRaw ? Number(seenRaw) : null;
  const idleExpired =
    seenAt != null && Number.isFinite(seenAt) && Date.now() - seenAt >= STAFF_IDLE_MS;
  const absoluteExpired = isStaffAbsoluteExpired(user.last_sign_in_at);

  if (idleExpired || absoluteExpired) {
    await supabase.auth.signOut({ scope: "local" });
    const login = request.nextUrl.clone();
    login.pathname = "/cuenta/login";
    login.search = "";
    if (request.nextUrl.pathname.startsWith("/admin/htl")) {
      login.searchParams.set("next", request.nextUrl.pathname);
    }
    const redirect = NextResponse.redirect(login);
    copyCookies(supabaseResponse, redirect);
    redirect.cookies.set(STAFF_SEEN_COOKIE, "", staffSeenCookieOptions(0));
    return redirect;
  }

  supabaseResponse.cookies.set(
    STAFF_SEEN_COOKIE,
    String(Date.now()),
    staffSeenCookieOptions(400 * 24 * 60 * 60),
  );

  return supabaseResponse;
}
