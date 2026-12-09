"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

import { useBlogAdminUpload } from "@/components/admin/blog-admin-upload-context";
import { BlogAdminRoboticsLoader } from "@/components/admin/BlogAdminRoboticsLoader";

const SESSION_URL = "/api/blog/admin/session";

type Props = {
  children: ReactNode;
};

type GateStatus = "checking" | "ok" | "redirecting";

type VerifyOptions = {
  force?: boolean;
  /** Si es false y ya había sesión OK, no desmonta el editor ante un fallo puntual. */
  strict?: boolean;
};

/** Comprueba sesión antes de mostrar el editor; invalida al volver sin cookie. */
export function BlogAdminAuthGate({
  children,
  loginPath = "/admin/blog/login",
}: Props & { loginPath?: string }) {
  const router = useRouter();
  const { isUploading } = useBlogAdminUpload();
  const [status, setStatus] = useState<GateStatus>("checking");
  const okRef = useRef(false);
  const initialCheckRef = useRef(true);

  const verifySession = useCallback(
    async ({ force = false, strict = true }: VerifyOptions = {}) => {
      if (!force && okRef.current) return true;
      if (isUploading()) return okRef.current;

      try {
        const res = await fetch(SESSION_URL, {
          cache: "no-store",
          credentials: "same-origin",
        });
        const data = (await res.json()) as { ok?: boolean };

        if (!data.ok) {
          okRef.current = false;
          if (strict || initialCheckRef.current) {
            setStatus("redirecting");
            router.replace(loginPath);
          }
          return false;
        }

        okRef.current = true;
        initialCheckRef.current = false;
        setStatus("ok");
        return true;
      } catch {
        if ((strict || initialCheckRef.current) && !okRef.current) {
          setStatus("redirecting");
          router.replace(loginPath);
        }
        return okRef.current;
      }
    },
    [router, isUploading, loginPath],
  );

  useEffect(() => {
    void verifySession({ force: true, strict: true });

    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted && !isUploading()) {
        void verifySession({ force: true, strict: true });
      }
    };

    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, [verifySession, isUploading]);

  if (status === "checking") {
    return (
      <BlogAdminRoboticsLoader
        message="Verificando sesión"
        submessage="Comprobando acceso al editor…"
        className="min-h-[min(50vh,360px)]"
      />
    );
  }

  if (status === "redirecting") {
    return (
      <BlogAdminRoboticsLoader
        message="Sesión finalizada"
        submessage="Redirigiendo al acceso de editores…"
        className="min-h-[min(50vh,360px)]"
      />
    );
  }

  return children;
}
