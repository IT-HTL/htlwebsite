"use client";

import Link from "next/link";

import { blogAdminTouchLinkClass } from "@/components/admin/blog-admin-styles";
import { BlogAdminExitButton } from "@/components/admin/BlogAdminExitButton";

export function BlogAdminHeaderActions() {
  return (
    <>
      <Link
        href="/admin/blog/nueva"
        className={`${blogAdminTouchLinkClass} text-accent-glow hover:underline`}
      >
        Nueva
      </Link>
      <BlogAdminExitButton
        redirectTo="/blog"
        headline="Abriendo el blog"
        submessage="Al salir de la interfaz de nueva publicación, la sesión se cierra automáticamente por seguridad. En unos segundos verás el blog público."
      >
        Ver blog
      </BlogAdminExitButton>
      <BlogAdminExitButton
        redirectTo="/admin/blog/login"
        headline="Cerrando sesión"
        submessage="Al salir de la interfaz de nueva publicación, la sesión se cierra automáticamente por seguridad. Volverás al acceso de editores."
      >
        Salir
      </BlogAdminExitButton>
    </>
  );
}
