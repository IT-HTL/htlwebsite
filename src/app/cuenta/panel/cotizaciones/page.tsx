"use client";

import { Suspense } from "react";

import { CustomerQuotationsSection } from "@/components/account/CustomerQuotationsSection";

export default function CustomerQuotesPage() {
  return (
    <Suspense fallback={null}>
      <CustomerQuotationsSection />
    </Suspense>
  );
}
