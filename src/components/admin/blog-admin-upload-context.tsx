"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  type ReactNode,
} from "react";

type UploadContextValue = {
  setUploading: (active: boolean) => void;
  isUploading: () => boolean;
};

const BlogAdminUploadContext = createContext<UploadContextValue | null>(null);

export function BlogAdminUploadProvider({ children }: { children: ReactNode }) {
  const uploadingRef = useRef(false);

  const setUploading = useCallback((active: boolean) => {
    uploadingRef.current = active;
  }, []);

  const isUploading = useCallback(() => uploadingRef.current, []);

  const value = useMemo(
    () => ({ setUploading, isUploading }),
    [setUploading, isUploading],
  );

  return (
    <BlogAdminUploadContext.Provider value={value}>
      {children}
    </BlogAdminUploadContext.Provider>
  );
}

export function useBlogAdminUpload(): UploadContextValue {
  const ctx = useContext(BlogAdminUploadContext);
  if (!ctx) {
    return {
      setUploading: () => {},
      isUploading: () => false,
    };
  }
  return ctx;
}
