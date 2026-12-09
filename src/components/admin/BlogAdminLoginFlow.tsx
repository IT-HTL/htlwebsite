"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { BLOG_ADMIN_LOADER_DELAY_MS } from "@/components/admin/blog-admin-loader-constants";
import { BlogAdminLoginForm } from "@/components/admin/BlogAdminLoginForm";
import { BlogAdminRoboticsLoader } from "@/components/admin/BlogAdminRoboticsLoader";

const SESSION_URL = "/api/blog/admin/session";

type Phase = "checking" | "login" | "validating";

type Props = {
  configured: boolean;
};

async function verifyAdminSession(): Promise<boolean> {
  const res = await fetch(SESSION_URL, {
    cache: "no-store",
    credentials: "same-origin",
  });
  const data = (await res.json()) as { ok?: boolean };
  return Boolean(data.ok);
}

export function BlogAdminLoginFlow({ configured }: Props) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("checking");

  const enterEditor = useCallback(async () => {
    setPhase("validating");
    const [ok] = await Promise.all([
      verifyAdminSession(),
      new Promise<void>((resolve) =>
        setTimeout(resolve, BLOG_ADMIN_LOADER_DELAY_MS),
      ),
    ]);

    if (ok) {
      router.replace("/admin/blog/nueva");
      router.refresh();
      return;
    }

    setPhase("login");
  }, [router]);

  useEffect(() => {
    void (async () => {
      const ok = await verifyAdminSession();
      if (ok) {
        await enterEditor();
      } else {
        setPhase("login");
      }
    })();
  }, [enterEditor]);

  if (phase === "checking" || phase === "validating") {
    return (
      <BlogAdminRoboticsLoader
        message={phase === "checking" ? "Iniciando panel" : "Acceso autorizado"}
        submessage={
          phase === "checking"
            ? "Comprobando sesión del editor…"
            : "Preparando el formulario de publicación…"
        }
        className="min-h-[min(68vh,480px)]"
      />
    );
  }

  return (
    <div>
      <h1 className="font-display text-xl font-semibold tracking-tight text-heading sm:text-2xl">
        Acceso editores
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-steel">
        Usa la clave que te entregó el administrador del sitio.
      </p>
      <p className="mt-2 text-xs text-steel/80">
        Por seguridad, la sesión se cierra al salir del panel (otra página, «Ver
        blog», «Salir» o al cerrar la pestaña). Tendrás que volver a introducir
        la clave para publicar de nuevo.
      </p>
      {!configured ? (
        <p className="mt-6 rounded-lg border border-ember/30 bg-ember/10 px-4 py-3 text-sm text-ember">
          El servidor aún no tiene configurada la variable BLOG_API_SECRET.
          Contacta al equipo técnico.
        </p>
      ) : (
        <div className="mt-6 sm:mt-8">
          <BlogAdminLoginForm onSuccess={enterEditor} />
        </div>
      )}
    </div>
  );
}
