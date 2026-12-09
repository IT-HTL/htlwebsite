"use client";

import type { ReactNode } from "react";

import { StaffConsoleGate } from "@/components/staff/StaffConsoleGate";
import { StaffConsoleShell } from "@/components/staff/StaffConsoleShell";
import { BlogAdminDirtyProvider } from "@/contexts/blog-admin-dirty-context";
import { StaffToastProvider } from "@/contexts/staff-toast-context";

export default function AdminHtlLayout({ children }: { children: ReactNode }) {
  return (
    <StaffConsoleGate>
      <StaffToastProvider>
        <BlogAdminDirtyProvider>
          <StaffConsoleShell>{children}</StaffConsoleShell>
        </BlogAdminDirtyProvider>
      </StaffToastProvider>
    </StaffConsoleGate>
  );
}
