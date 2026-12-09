import type { Metadata } from "next";
import { Suspense } from "react";

import { AuthConfirmClient } from "@/components/account/AuthConfirmClient";

export const metadata: Metadata = {
  title: "Confirmar enlace | HTL Electronics",
  robots: { index: false, follow: false },
};

export default function AuthConfirmPage() {
  return (
    <main className="relative min-h-[70vh] overflow-hidden px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgb(var(--accent-rgb)/0.12),transparent_55%)]"
        aria-hidden
      />
      <div className="relative mx-auto w-full max-w-md">
        <Suspense fallback={null}>
          <AuthConfirmClient />
        </Suspense>
      </div>
    </main>
  );
}
