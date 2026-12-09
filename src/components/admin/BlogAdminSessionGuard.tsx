"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const LOGOUT_URL = "/api/blog/admin/logout";

/**
 * Cierra la cookie legacy del blog solo al salir de `/admin/blog/*`.
 * La consola staff (`/admin/htl/blog`) usa sesión Supabase; no aplica aquí.
 */
function endLegacyBlogSession() {
  if (typeof navigator !== "undefined" && navigator.sendBeacon) {
    navigator.sendBeacon(LOGOUT_URL, "");
    return;
  }
  void fetch(LOGOUT_URL, { method: "POST", keepalive: true });
}

export function BlogAdminSessionGuard() {
  const pathname = usePathname();
  const wasInLegacyBlogRef = useRef(false);

  useEffect(() => {
    const inLegacyBlog = pathname.startsWith("/admin/blog");
    if (wasInLegacyBlogRef.current && !inLegacyBlog) {
      endLegacyBlogSession();
    }
    wasInLegacyBlogRef.current = inLegacyBlog;
  }, [pathname]);

  return null;
}
