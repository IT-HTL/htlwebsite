"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { BlogUnsavedLeaveModal } from "@/components/admin/BlogUnsavedLeaveModal";

type BlogAdminDirtyContextValue = {
  dirty: boolean;
  setDirty: (dirty: boolean) => void;
  /** Intercepta navegación interna; devuelve false si se abrió el modal. */
  requestLeave: (href: string) => boolean;
};

const BlogAdminDirtyContext = createContext<BlogAdminDirtyContextValue | null>(
  null,
);

export function BlogAdminDirtyProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [dirty, setDirty] = useState(false);
  const dirtyRef = useRef(false);
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  useEffect(() => {
    dirtyRef.current = dirty;
  }, [dirty]);

  const requestLeave = useCallback((href: string) => {
    if (!dirtyRef.current) return true;
    setPendingHref(href);
    return false;
  }, []);

  const handleStay = useCallback(() => {
    setPendingHref(null);
  }, []);

  const handleLeave = useCallback(() => {
    const href = pendingHref;
    setPendingHref(null);
    setDirty(false);
    if (href) router.push(href);
  }, [pendingHref, router]);

  const value = useMemo(
    () => ({ dirty, setDirty, requestLeave }),
    [dirty, requestLeave],
  );

  return (
    <BlogAdminDirtyContext.Provider value={value}>
      {children}
      <BlogUnsavedLeaveModal
        open={pendingHref !== null}
        onStay={handleStay}
        onLeave={handleLeave}
      />
    </BlogAdminDirtyContext.Provider>
  );
}

export function useBlogAdminDirty() {
  const ctx = useContext(BlogAdminDirtyContext);
  if (!ctx) {
    throw new Error("useBlogAdminDirty must be used within BlogAdminDirtyProvider");
  }
  return ctx;
}

/** Solo en páginas blog; no lanza si el provider no está montado. */
export function useBlogAdminDirtyOptional() {
  return useContext(BlogAdminDirtyContext);
}
