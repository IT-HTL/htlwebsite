"use client";

import { Suspense } from "react";
import { Loader2 } from "lucide-react";

import { StaffSpecialDiscountsList } from "@/components/staff/StaffSpecialDiscountsList";

export default function AdminHtlEspecialesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-20">
          <Loader2 className="h-7 w-7 animate-spin text-accent" />
        </div>
      }
    >
      <StaffSpecialDiscountsList />
    </Suspense>
  );
}
