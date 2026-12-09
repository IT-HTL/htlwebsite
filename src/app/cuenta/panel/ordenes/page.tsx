import { Suspense } from "react";

import { PurchaseOrdersSection } from "@/components/account/PurchaseOrdersSection";

export default function OrdenesPage() {
  return (
    <Suspense fallback={null}>
      <PurchaseOrdersSection />
    </Suspense>
  );
}
