"use client";

import { Suspense } from "react";
import { Loader2 } from "lucide-react";

import { StaffEmailTemplatesConsole } from "@/components/staff/StaffEmailTemplatesConsole";

export default function AdminHtlCorreosPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-20">
          <Loader2 className="h-7 w-7 animate-spin text-accent" />
        </div>
      }
    >
      <StaffEmailTemplatesConsole />
    </Suspense>
  );
}
