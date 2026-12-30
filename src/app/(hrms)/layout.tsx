import * as React from "react";
import { AppShell } from "@/components/common/AppShell";
import { RoleGuard } from "@/components/common/RoleGuard";

export default function HrmsLayout({ children }: { children: React.ReactNode }) {
  return (
    <React.Suspense
      fallback={
        <div className="flex min-h-screen bg-[var(--color-bg-canvas)] text-sm text-[var(--color-text-muted)]">
          <div className="hidden w-64 shrink-0 border-r border-[var(--color-border-default)] bg-white lg:block" />
          <div className="flex-1 p-6">Loading workspace...</div>
        </div>
      }
    >
      <AppShell>
        <RoleGuard>{children}</RoleGuard>
      </AppShell>
    </React.Suspense>
  );
}
