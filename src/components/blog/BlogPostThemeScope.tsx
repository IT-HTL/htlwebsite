"use client";

import type { ReactNode } from "react";

import type { BlogPostAccentMode, BlogPostThemeMode } from "@/data/blog-types";

type Props = {
  themeMode?: BlogPostThemeMode;
  accentMode?: BlogPostAccentMode;
  children: ReactNode;
  className?: string;
};

/** Aplica tema y acento solo al contenido de la publicación. */
export function BlogPostThemeScope({
  themeMode,
  accentMode,
  children,
  className = "",
}: Props) {
  if (!themeMode && !accentMode) {
    return <>{children}</>;
  }

  const attrs: Record<string, string> = {
    className: `blog-post-theme-scope min-h-full ${className}`.trim(),
  };
  if (themeMode === "light") attrs["data-theme"] = "light";
  if (accentMode === "neon") attrs["data-accent"] = "neon";

  return <div {...attrs}>{children}</div>;
}
