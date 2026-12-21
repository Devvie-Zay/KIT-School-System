"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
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
  const { user, isLoading } = useAuth();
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
    return (
      <section
        role="alert"
        className="mx-auto mt-12 max-w-lg rounded-[var(--radius-lg)] border border-red-200 bg-[var(--color-bg-surface)] p-6 shadow-sm"
      >
        <div className="mb-3 inline-flex items-center rounded-full bg-[var(--color-status-danger-bg)] px-3 py-1 text-xs font-semibold text-[var(--color-status-danger)]">
          403 · Access Restricted
        </div>
        <h1 className="text-xl font-bold text-[var(--color-text-primary)]">
          You do not have permission to view this page
        </h1>
        <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
          This area is restricted by KIT HRMS role-based access control. Contact a Super Admin if
          you need elevated privileges.
        </p>
        <div className="mt-5">
          <Button
            variant="primary"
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
