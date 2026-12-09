/**
 * Consola staff — detalle de un cliente.
 */

"use client";

import { use } from "react";

import { StaffCustomerDetail } from "@/components/staff/StaffCustomerDetail";

export default function AdminHtlClienteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return <StaffCustomerDetail customerId={id} />;
}
