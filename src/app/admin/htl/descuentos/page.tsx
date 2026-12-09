/**
 * Consola staff — listado de códigos de descuento.
 */

"use client";

import { Suspense } from "react";
import { Loader2 } from "lucide-react";

import { StaffDiscountCodesList } from "@/components/staff/StaffDiscountCodesList";

export default function AdminHtlDescuentosPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-20">
          <Loader2 className="h-7 w-7 animate-spin text-accent" />
        </div>
      }
    >
      <StaffDiscountCodesList />
    </Suspense>
  );
}
