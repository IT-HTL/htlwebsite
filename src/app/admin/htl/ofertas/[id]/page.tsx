/**
 * Consola staff — editar oferta.
 */

"use client";

import { use } from "react";

import { StaffOfferForm } from "@/components/staff/StaffOfferForm";

export default function AdminHtlOfertaEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return <StaffOfferForm offerId={id} />;
}
