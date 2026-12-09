"use client";

import { useSyncExternalStore } from "react";

type InlineHeadScriptProps = {
  id?: string;
  type?: string;
  html: string;
};

/**
 * Inline `<script>` seguro en React 19 / Next.js 16.
 * Solo se emite en SSR y en el commit de hidratación; en re-renders cliente → null.
 * Evita: "Encountered a script tag while rendering React component".
 */
export function InlineHeadScript({ id, type, html }: InlineHeadScriptProps) {
  const emitScript = useSyncExternalStore(
    () => () => {},
    () => false,
    () => true,
  );

  if (!emitScript) return null;

  return (
    <script
      id={id}
      type={type}
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
