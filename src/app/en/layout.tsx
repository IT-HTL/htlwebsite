import type { ReactNode } from "react";

import SetLocaleEn from "@/components/i18n/SetLocale";

/** Locale EN: el shell (html, navbar, fuentes) vive en `app/layout.tsx`. */
export default function EnLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SetLocaleEn />
      {children}
    </>
  );
}
