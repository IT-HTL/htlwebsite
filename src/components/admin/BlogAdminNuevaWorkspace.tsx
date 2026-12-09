"use client";

import { useCallback, useEffect, useRef } from "react";

import {
  BlogAdminForm,
  type BlogAdminFormHandle,
} from "@/components/admin/BlogAdminForm";
import { BlogAdminWritingChat } from "@/components/admin/BlogAdminWritingChat";
import { useBlogAdminDirty } from "@/contexts/blog-admin-dirty-context";

export function BlogAdminNuevaWorkspace() {
  const formRef = useRef<BlogAdminFormHandle>(null);
  const { setDirty: setContextDirty } = useBlogAdminDirty();

  const syncDirty = useCallback(
    (next: boolean) => {
      setContextDirty(next);
    },
    [setContextDirty],
  );

  useEffect(() => {
    syncDirty(false);
  }, [syncDirty]);

  return (
    <>
      <BlogAdminForm ref={formRef} onDirtyChange={syncDirty} />
      <BlogAdminWritingChat formRef={formRef} />
    </>
  );
}
