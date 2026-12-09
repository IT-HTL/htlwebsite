"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { BlogAdminForm } from "@/components/admin/BlogAdminForm";
import { BlogAdminUploadProvider } from "@/components/admin/blog-admin-upload-context";
import { BlogUnsavedLeaveModal } from "@/components/admin/BlogUnsavedLeaveModal";
import type { BlogPost } from "@/data/blog-types";
import { useBlogAdminDirty } from "@/contexts/blog-admin-dirty-context";

export function BlogAdminEditWorkspace({ postId }: { postId: string }) {
  const router = useRouter();
  const { setDirty: setContextDirty } = useBlogAdminDirty();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [dirty, setDirty] = useState(false);
  const [leaveOpen, setLeaveOpen] = useState(false);

  const syncDirty = useCallback(
    (next: boolean) => {
      setDirty(next);
      setContextDirty(next);
    },
    [setContextDirty],
  );

  useEffect(() => {
    syncDirty(false);
  }, [postId, syncDirty]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/blog/admin/store/${postId}`, {
          cache: "no-store",
        });
        const data = (await res.json()) as {
          ok?: boolean;
          post?: BlogPost;
          error?: string;
        };
        if (cancelled) return;
        if (!res.ok || !data.ok || !data.post) {
          setError(data.error ?? "not_found");
          setPost(null);
          return;
        }
        setPost(data.post);
      } catch {
        if (!cancelled) setError("load_failed");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [postId]);

  function handleBack() {
    if (dirty) {
      setLeaveOpen(true);
      return;
    }
    router.push("/admin/htl/blog");
  }

  function handleLeave() {
    setLeaveOpen(false);
    syncDirty(false);
    router.push("/admin/htl/blog");
  }

  if (loading) {
    return <p className="text-sm text-steel">Cargando publicación…</p>;
  }

  if (error || !post) {
    return (
      <p className="text-sm text-ember">
        No se encontró la publicación en el almacén.
      </p>
    );
  }

  return (
    <BlogAdminUploadProvider>
      <button
        type="button"
        className="text-xs font-semibold text-steel hover:text-accent-glow"
        onClick={handleBack}
      >
        ← Volver al listado
      </button>
      <div className="mt-4">
        <BlogAdminForm
          key={post.id}
          editPost={post}
          onDirtyChange={syncDirty}
          loginRedirect={`/cuenta/login?next=/admin/htl/blog/${postId}/editar`}
        />
      </div>
      <BlogUnsavedLeaveModal
        open={leaveOpen}
        onStay={() => setLeaveOpen(false)}
        onLeave={handleLeave}
      />
    </BlogAdminUploadProvider>
  );
}
