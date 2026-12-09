/**
 * Middleware Next.js:
 * - 410 Gone para partners retirados del portafolio (Inbolt, etc.).
 * - Refresco de sesión Supabase en rutas de cuenta/staff.
 */

import { type NextRequest, NextResponse } from "next/server";

import {
  LOCALE_COOKIE,
  localeRedirectTarget,
  type Locale,
} from "@/lib/locale-path";
import { GONE_PARTNER_PATHS } from "@/lib/partner-routes";
import { updateSession } from "@/lib/supabase/middleware";

function siteDisabledResponse(request: NextRequest): NextResponse | null {
  if (process.env.SITE_DISABLED !== "true") return null;

  const pathname = request.nextUrl.pathname;
  const acceptsHtml = (request.headers.get("accept") ?? "").includes("text/html");
  if (pathname.startsWith("/api/") || !acceptsHtml) {
    return NextResponse.json(
      { ok: false, error: "site_disabled" },
      {
        status: 503,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="robots" content="noindex, nofollow" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Sitio deshabilitado</title>
</head>
<body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#f7f7f8;color:#1c2430;font-family:Segoe UI,Calibri,sans-serif;">
  <main style="max-width:36rem;margin:0;padding:2.5rem 1.5rem;">
    <p style="margin:0 0 1rem;font-size:0.75rem;letter-spacing:0.14em;text-transform:uppercase;color:#9a1b2e;">Sitio no disponible</p>
    <p style="margin:0;font-size:1.35rem;line-height:1.45;font-weight:650;">Este sitio web se encuentra en mantenimiento. El tiempo estimado de restablecimiento es de 3 a 7 días.</p>
  </main>
</body>
</html>`;

  return new NextResponse(html, {
    status: 503,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Retry-After": "86400",
    },
  });
}

function gonePartnerResponse(): NextResponse {
  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="robots" content="noindex" />
  <title>Contenido retirado | HTL Electronics</title>
</head>
<body style="font-family:system-ui,sans-serif;max-width:40rem;margin:4rem auto;padding:0 1.5rem;color:#1a1a1a;">
  <h1>Contenido retirado</h1>
  <p>Esta página ya no forma parte del portafolio de HTL Electronics.</p>
  <p><a href="/">Volver al inicio</a></p>
</body>
</html>`;

  return new NextResponse(html, {
    status: 410,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}

function preferredLocale(request: NextRequest): Locale | null {
  const value = request.cookies.get(LOCALE_COOKIE)?.value;
  return value === "es" || value === "en" ? value : null;
}

function localeRedirect(request: NextRequest, pathname: string): NextResponse | null {
  if (request.method !== "GET" && request.method !== "HEAD") return null;
  const target = localeRedirectTarget(pathname, preferredLocale(request));
  if (!target) return null;
  const url = request.nextUrl.clone();
  url.pathname = target;
  return NextResponse.redirect(url);
}

function needsSessionRefresh(pathname: string): boolean {
  return (
    pathname === "/cuenta" ||
    pathname.startsWith("/cuenta/") ||
    pathname === "/en/account" ||
    pathname.startsWith("/en/account/") ||
    pathname === "/admin/htl" ||
    pathname.startsWith("/admin/htl/")
  );
}

export async function middleware(request: NextRequest) {
  const disabled = siteDisabledResponse(request);
  if (disabled) return disabled;

  const pathname = request.nextUrl.pathname.replace(/\/$/, "") || "/";

  if ((GONE_PARTNER_PATHS as readonly string[]).includes(pathname)) {
    return gonePartnerResponse();
  }

  const redirected = localeRedirect(request, pathname);
  if (redirected) return redirected;

  if (needsSessionRefresh(pathname)) {
    return updateSession(request);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
