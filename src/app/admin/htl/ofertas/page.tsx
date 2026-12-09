/**
 * Consola staff — listado de ofertas.
 */

"use client";

import { Suspense } from "react";
import { Loader2 } from "lucide-react";

import { StaffOffersList } from "@/components/staff/StaffOffersList";

export default function AdminHtlOfertasPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-20">
          <Loader2 className="h-7 w-7 animate-spin text-accent" />
        </div>
      }
    >
      <StaffOffersList />
    </Suspense>
  );
}
