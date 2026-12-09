import type { Metadata } from "next";
import { Suspense } from "react";

import { CartPageClient } from "@/components/account/CartPageClient";

export const metadata: Metadata = {
  title: "Carrito | HTL Electronics",
  robots: { index: false, follow: false },
};

export default function CuentaCarritoPage() {
  return (
    <Suspense fallback={<div className="min-h-[50vh]" aria-hidden />}>
      <CartPageClient />
    </Suspense>
  );
}
