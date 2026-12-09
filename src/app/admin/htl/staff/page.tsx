/**
 * Admin — promover y revocar staff.
 */

"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { StaffUsersConsole } from "@/components/staff/StaffUsersConsole";
import { useAuth } from "@/contexts/auth-context";

export default function AdminHtlStaffPage() {
  const { isAdmin, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !isAdmin) {
      router.replace("/admin/htl");
    }
  }, [isAdmin, loading, router]);

  if (loading || !isAdmin) {
    return null;
  }

  return <StaffUsersConsole />;
}
