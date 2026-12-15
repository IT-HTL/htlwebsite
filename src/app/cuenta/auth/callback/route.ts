/**
 * Callback OAuth / magic link de Supabase Auth.
 * Escribe la sesión en el NextResponse.redirect (mismo host) para no perder cookies.
 */

import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse } from "next/server";

import { clientIpFromRequest } from "@/lib/api-rate-limit";
import { AUTH_NEXT_COOKIE, safeInternalNext } from "@/lib/safe-next-path";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { isProfileComplete, type Profile } from "@/types/user-management";

type CookieToSet = {
  name: string;
  value: string;
  options: CookieOptions;
};

function requestCookies(request: Request) {
  const header = request.headers.get("cookie") ?? "";
  if (!header) return [] as { name: string; value: string }[];
  return header.split("; ").filter(Boolean).map((cookie) => {
    const eq = cookie.indexOf("=");
    return {
      name: eq === -1 ? cookie : cookie.slice(0, eq),
      value: eq === -1 ? "" : cookie.slice(eq + 1),
    };
  });
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const oauthError = searchParams.get("error");
  const oauthDesc = searchParams.get("error_description");

  if (oauthError) {
    const login = new URL("/cuenta/login", origin);
    login.searchParams.set("error", "oauth");
    if (oauthDesc) {
      login.searchParams.set("detail", oauthDesc.slice(0, 180));
    }
    return NextResponse.redirect(login);
  }

  if (!code) {
    const login = new URL("/cuenta/login", origin);
    login.searchParams.set("error", "oauth");
    return NextResponse.redirect(login);
  }

  const { url, anonKey, isConfigured } = getSupabasePublicConfig();
  if (!isConfigured) {
    const login = new URL("/cuenta/login", origin);
    login.searchParams.set("error", "oauth");
    return NextResponse.redirect(login);
  }

  const pendingCookies: CookieToSet[] = [];

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return requestCookies(request);
      },
      setAll(cookiesToSet) {
        pendingCookies.length = 0;
        cookiesToSet.forEach((c) => pendingCookies.push(c));
      },
    },
  });

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    const login = new URL("/cuenta/login", origin);
    login.searchParams.set("error", "oauth");
    login.searchParams.set("detail", error.message.slice(0, 180));
    return NextResponse.redirect(login);
  }

  const cookieNext = requestCookies(request).find(
    (cookie) => cookie.name === AUTH_NEXT_COOKIE,
  )?.value;
  const next =
    safeInternalNext(searchParams.get("next")) ?? safeInternalNext(cookieNext);
  let destination = next || "/";
  const isPasswordRecovery = Boolean(
    next?.startsWith("/cuenta/reestablecer"),
  );

  let {
    data: { user },
  } = await supabase.auth.getUser();

  if (user && !isPasswordRecovery) {
    // Correos HTL bootstrap → admin en app_metadata (si aplica) y refrescar JWT.
    try {
      const { ensureBootstrapStaffRole } = await import(
        "@/lib/staff-bootstrap"
      );
      const boot = await ensureBootstrapStaffRole(user);
      if (boot.promoted) {
        const { data: refreshed } = await supabase.auth.refreshSession();
        if (refreshed.user) user = refreshed.user;
      }
    } catch {
      /* no bloquear el callback */
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();

    if (!isProfileComplete(profile as Profile | null)) {
      destination = next
        ? `/cuenta/completar-registro?next=${encodeURIComponent(next)}`
        : "/cuenta/completar-registro";
    }

    const ip = clientIpFromRequest(request);
    const ua = request.headers.get("user-agent")?.slice(0, 220) ?? null;
    void Promise.resolve(
      supabase.rpc("log_security_event", {
        p_event_type: "login_success",
        p_meta: { method: "oauth" },
        p_ip: ip,
        p_user_agent: ua,
      }),
    ).catch(() => undefined);
  }

  // Importante: mismo `origin` del callback (no forzar www↔apex vía SITE_URL).
  const response = NextResponse.redirect(new URL(destination, origin));
  pendingCookies.forEach(({ name, value, options }) => {
    response.cookies.set(name, value, options);
  });
  response.cookies.set(AUTH_NEXT_COOKIE, "", { path: "/", maxAge: 0 });
  return response;
}
