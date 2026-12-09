"use client";

import { Suspense } from "react";
import { Loader2 } from "lucide-react";

import { StaffPurchasesConsole } from "@/components/staff/StaffPurchasesConsole";

export default function AdminPurchasesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-20">
          <Loader2 className="h-7 w-7 animate-spin text-accent" />
        </div>
      }
    >
      <StaffPurchasesConsole />
    </Suspense>
  );
}
