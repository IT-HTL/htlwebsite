"use client";

import { Suspense } from "react";

import { CustomerPurchasesSection } from "@/components/account/CustomerPurchasesSection";

export default function CustomerPurchasesPage() {
  return (
    <Suspense fallback={null}>
      <CustomerPurchasesSection />
    </Suspense>
  );
}