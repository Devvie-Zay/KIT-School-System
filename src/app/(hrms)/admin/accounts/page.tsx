"use client";

import Link from "next/link";
import { RoleGuard } from "@/components/common/RoleGuard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { PUBLIC_ROUTES } from "@/lib/routes";

export default function AdminAccountsPage() {
  return (
    <RoleGuard allowedRoles={["superAdmin"]}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[var(--color-text-muted)]">
              Admin &amp; People / Admin Accounts
            </p>
            <h1 className="mt-1 text-2xl font-bold text-[var(--color-text-primary)]">
              Administrator Accounts
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge status="Active" />
            <Link
              href={PUBLIC_ROUTES.ACTIVATE}
              className="inline-flex min-h-[44px] items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-brand-primary)] bg-[var(--color-brand-tint)] px-4 text-sm font-semibold text-[var(--color-brand-primary)] hover:bg-[var(--color-brand-subtle)]"
            >
              Preview Activation Link
            </Link>
          </div>
        </div>

        <div className="rounded-[var(--radius-lg)] border border-dashed border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] p-8 text-center">
          <p className="text-sm font-semibold text-[var(--color-text-primary)]">
            Admin Management Table &amp; Invite Modal — Waiting for Person 1 Figma
          </p>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
            Route guard (`FR-ADM-007`) is active: only Super Admin can access this screen.
          </p>
        </div>
      </div>
    </RoleGuard>
  );
}
