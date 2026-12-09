/**
 * Consola staff — listado de clientes.
 */

"use client";

import { Suspense } from "react";
import { Loader2 } from "lucide-react";

import { StaffCustomersList } from "@/components/staff/StaffCustomersList";

export default function AdminHtlClientesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-20">
          <Loader2 className="h-7 w-7 animate-spin text-accent" />
        </div>
      }
    >
      <StaffCustomersList />
    </Suspense>
  );
}
