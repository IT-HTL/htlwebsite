"use client";

import { Suspense } from "react";
import { Loader2 } from "lucide-react";

import { StaffQuotesConsole } from "@/components/staff/StaffQuotesConsole";

export default function AdminQuotesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-20">
          <Loader2 className="h-7 w-7 animate-spin text-accent" />
        </div>
      }
    >
      <StaffQuotesConsole />
    </Suspense>
  );
}
