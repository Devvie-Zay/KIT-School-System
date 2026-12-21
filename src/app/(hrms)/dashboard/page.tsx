"use client";

import Link from "next/link";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ROLE_LABELS, useAuth } from "@/lib/auth-context";
import { HRMS_ROUTES, PUBLIC_ROUTES } from "@/lib/routes";
import type { RecordStatus } from "@/types/contracts";

const STANDARD_STATUSES: RecordStatus[] = [
  "Draft",
  "Pending",
  "Approved",
  "Rejected",
  "Active",
  "Expired",
  "Deactivated",
  "Archived",
];

export default function DashboardPage() {
  const { user } = useAuth();
  const primaryRole = user?.roles[0] ?? "employee";

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-[var(--color-text-muted)]">
          KIT HRMS · Team 9
        </p>
        <h1 className="mt-1 text-2xl font-bold text-[var(--color-text-primary)]">
          Welcome, {user?.fullName ?? "Staff Member"}
        </h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          Signed in as <strong>{ROLE_LABELS[primaryRole]}</strong>. App shell, RBAC route guards,
          and shared primitives are ready while Person 1 finalizes Figma screens.
        </p>
      </div>

      <section className="rounded-[var(--radius-lg)] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)] p-5 shadow-sm">
        <h2 className="text-base font-semibold text-[var(--color-text-primary)]">
          Team 9 Standard Status Tags
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {STANDARD_STATUSES.map((status) => (
            <StatusBadge key={status} status={status} />
          ))}
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          href={HRMS_ROUTES.ADMIN_ACCOUNTS}
          className="rounded-[var(--radius-lg)] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)] p-5 shadow-sm transition-colors hover:border-[var(--color-brand-primary)]"
        >
          <p className="text-xs font-semibold text-[var(--color-brand-primary)]">
            FR-ADM-001..007
          </p>
          <h3 className="mt-1 text-base font-bold text-[var(--color-text-primary)]">
            Admin Management
          </h3>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
            Super Admin only. Switch roles in the top bar to test the 403 route guard.
          </p>
        </Link>

        <Link
          href={PUBLIC_ROUTES.ACTIVATE}
          className="rounded-[var(--radius-lg)] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)] p-5 shadow-sm transition-colors hover:border-[var(--color-brand-primary)]"
        >
          <p className="text-xs font-semibold text-[var(--color-brand-primary)]">FR-ADM-004</p>
          <h3 className="mt-1 text-base font-bold text-[var(--color-text-primary)]">
            Invitation Activation Page
          </h3>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
            Preview both valid and expired administrator activation link flows.
          </p>
        </Link>
      </section>
    </div>
  );
}
