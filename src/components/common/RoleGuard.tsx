"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { ROLE_LABELS, useAuth } from "@/lib/auth-context";
import { canAccessHrmsRoute, getDefaultRouteForRoles, PUBLIC_ROUTES } from "@/lib/routes";
import type { HrmsRole } from "@/types/contracts";
import { Button } from "./Button";

interface RoleGuardProps {
  allowedRoles?: HrmsRole[];
  children: React.ReactNode;
}

/**
 * Enforces client-side login redirects and role-based access boundaries (e.g., FR-ADM-007).
 * Note: Backend services still enforce authoritative RBAC on every API request (NFR-SEC-002).
 */
export function RoleGuard({ allowedRoles, children }: RoleGuardProps) {
  const { user, isLoading, signInAsRole } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  React.useEffect(() => {
    if (!isLoading && !user) {
      router.replace(`${PUBLIC_ROUTES.LOGIN}?next=${encodeURIComponent(pathname)}`);
    }
  }, [isLoading, user, pathname, router]);

  if (isLoading || !user) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center p-8 text-sm text-[var(--color-text-muted)]">
        Checking session...
      </div>
    );
  }

  const isAllowed = allowedRoles
    ? user.roles.some((r) => allowedRoles.includes(r))
    : canAccessHrmsRoute(user.roles, pathname);

  if (!isAllowed) {
    const currentRoleLabel = ROLE_LABELS[user.roles[0] ?? "employee"];
    return (
      <section
        role="alert"
        className="mx-auto mt-12 max-w-lg rounded-2xl border border-red-200 bg-[var(--color-bg-surface)] p-6 shadow-sm"
      >
        <div className="mb-3 inline-flex items-center rounded-full bg-[var(--color-status-danger-bg)] px-3 py-1 text-xs font-semibold text-[var(--color-status-danger)]">
          403 · Access Restricted
        </div>
        <h1 className="text-xl font-bold text-[var(--color-text-primary)]">
          You do not have permission to view this page
        </h1>
        <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
          You are currently viewing as <strong>{currentRoleLabel}</strong>. This area is restricted
          to Super Admin by KIT HRMS RBAC (FR-ADM-007).
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button
            variant="primary"
            onClick={() => signInAsRole("superAdmin")}
          >
            Switch to Super Admin
          </Button>
          <Button
            variant="secondary"
            onClick={() => router.push(getDefaultRouteForRoles(user.roles))}
          >
            Return to my workspace
          </Button>
        </div>
      </section>
    );
  }

  return <>{children}</>;
}
