import * as React from "react";
import { AppShell } from "@/components/common/AppShell";
import { RoleGuard } from "@/components/common/RoleGuard";

export default function HrmsLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard>
      <AppShell>{children}</AppShell>
    </RoleGuard>
  );
}
