"use client";

import { use } from "react";

import { StaffSpecialDiscountForm } from "@/components/staff/StaffSpecialDiscountForm";

export default function AdminHtlEspecialEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return <StaffSpecialDiscountForm specialId={id} />;
}
