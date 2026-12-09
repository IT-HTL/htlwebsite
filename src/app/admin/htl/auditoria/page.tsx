/**
 * Consola staff — auditoría de seguridad.
 */

"use client";

import { Suspense } from "react";
import { Loader2 } from "lucide-react";

import { StaffAuditList } from "@/components/staff/StaffAuditList";

export default function AdminHtlAuditoriaPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-20">
          <Loader2 className="h-7 w-7 animate-spin text-accent" />
        </div>
      }
    >
      <StaffAuditList />
    </Suspense>
  );
}
