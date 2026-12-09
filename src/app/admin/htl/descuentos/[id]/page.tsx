/**
 * Consola staff — editar código de descuento.
 */

"use client";

import { use } from "react";

import { StaffDiscountCodeForm } from "@/components/staff/StaffDiscountCodeForm";

export default function AdminHtlDescuentoEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return <StaffDiscountCodeForm codeId={id} />;
}
