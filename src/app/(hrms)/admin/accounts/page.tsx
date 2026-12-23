"use client";

import * as React from "react";
import Link from "next/link";
import { Button, RoleGuard, StatusBadge } from "@/components/common";
import { PUBLIC_ROUTES } from "@/lib/routes";
import {
  INITIAL_ADMIN_ACCOUNTS,
  RBAC_MATRIX_ROWS,
  type AdminDirectoryRecord,
} from "@/modules/admin/admin-data";
import { InviteAdminModal } from "@/modules/admin/InviteAdminModal";

type StatusFilter = "All" | "Active" | "Pending" | "Expired" | "Deactivated";
type ActiveTab = "accounts" | "matrix";

const STATUS_FILTERS: StatusFilter[] = ["All", "Active", "Pending", "Expired", "Deactivated"];

function getInitials(name: string): string {
  return name
    .replace(/^(Dr\.|Prof\.)\s+/i, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

function MatrixCell({ allowed }: { allowed: boolean }) {
  return allowed ? (
    <span
      aria-label="Allowed"
      className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[var(--color-brand-accent)] text-[#043B2C]"
    >
      <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
        <polyline points="20 6 9 17 4 12" />
      </svg>
    </span>
  ) : (
    <span
      aria-label="Not allowed"
      className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[var(--color-bg-muted)] text-xs font-semibold text-[var(--color-text-muted)]"
    >
      –
    </span>
  );
}

export default function AdminAccountsPage() {
  const [accounts, setAccounts] = React.useState<AdminDirectoryRecord[]>(INITIAL_ADMIN_ACCOUNTS);
  const [activeTab, setActiveTab] = React.useState<ActiveTab>("accounts");
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>("All");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [isInviteOpen, setIsInviteOpen] = React.useState(false);

  const activeCount = accounts.filter((a) => a.status === "Active").length;
  const pendingCount = accounts.filter((a) => a.status === "Pending").length;
  const expiredCount = accounts.filter((a) => a.status === "Expired").length;

  const filteredAccounts = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return accounts.filter((acc) => {
      if (statusFilter !== "All" && acc.status !== statusFilter) return false;
      if (!q) return true;
      return (
        acc.fullName.toLowerCase().includes(q) ||
        acc.email.toLowerCase().includes(q) ||
        acc.roleLabel.toLowerCase().includes(q) ||
        acc.scope.toLowerCase().includes(q)
      );
    });
  }, [accounts, statusFilter, searchQuery]);

  const handleInvite = (newAdmin: AdminDirectoryRecord) => {
    setAccounts((prev) => [newAdmin, ...prev]);
  };

  const handleResendInvite = (adminId: string) => {
    setAccounts((prev) =>
      prev.map((acc) =>
        acc.adminId === adminId
          ? {
              ...acc,
              status: "Pending",
              isExpiryHighlight: false,
              lastActiveOrExpiry: "Never signed in · Resent (72h valid)",
            }
          : acc
      )
    );
  };

  return (
    <RoleGuard allowedRoles={["superAdmin"]}>
      <div className="space-y-6">
        {/* Header matching Figma */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-[var(--color-brand-tint)] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-brand-primary)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-brand-accent)]" />
              FR-ADM-001 TO FR-ADM-007 · SUPER ADMIN ONLY
            </span>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">
              Admin Management
            </h1>
            <p className="mt-1 text-sm text-[var(--color-text-muted)]">
              Create and invite university administrators, assign scoped RBAC roles, monitor
              invitation expirations, and audit account status changes.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={`${PUBLIC_ROUTES.ACTIVATE}?state=valid`}
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[var(--color-border-strong)] bg-white px-4 text-sm font-semibold text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-bg-muted)]"
            >
              Preview Activation
            </Link>
            <Button variant="primary" onClick={() => setIsInviteOpen(true)}>
              + Invite Admin
            </Button>
          </div>
        </div>

        {/* 4 KPI Cards */}
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl bg-[var(--color-brand-primary)] p-5 text-white shadow-sm">
            <div className="flex items-start justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-100/80">
                Total Admin Accounts
              </p>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-brand-accent)] text-[#043B2C]">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
              </span>
            </div>
            <p className="mt-2 text-3xl font-bold">{accounts.length}</p>
            <p className="mt-2 text-xs text-emerald-100/80">Audit trail enabled</p>
          </div>

          <div className="rounded-2xl border border-[var(--color-border-default)] bg-white p-5 shadow-xs">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
              Active Admins
            </p>
            <p className="mt-2 text-3xl font-bold text-[var(--color-text-primary)]">{activeCount}</p>
            <p className="mt-2 text-xs text-[var(--color-text-muted)]">
              <span className="mr-1.5 rounded-md bg-[var(--color-brand-tint)] px-1.5 py-0.5 font-semibold text-[var(--color-brand-primary)]">
                Verified
              </span>
              SSO + RBAC active
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--color-border-default)] bg-white p-5 shadow-xs">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
              Pending Invitations
            </p>
            <p className="mt-2 text-3xl font-bold text-[var(--color-text-primary)]">{pendingCount}</p>
            <p className="mt-2 text-xs text-[var(--color-text-muted)]">72-hour secure token</p>
          </div>

          <div className="rounded-2xl border border-[var(--color-border-default)] bg-white p-5 shadow-xs">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
              Expired Links
            </p>
            <p className="mt-2 text-3xl font-bold text-[var(--color-text-primary)]">{expiredCount}</p>
            <p className="mt-2 text-xs text-[var(--color-text-muted)]">Requires resend</p>
          </div>
        </section>

        {/* Tabs Row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl border border-[var(--color-border-default)] bg-white p-1">
            <button
              type="button"
              onClick={() => setActiveTab("accounts")}
              className={[
                "cursor-pointer rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors",
                activeTab === "accounts"
                  ? "bg-[var(--color-brand-accent)] text-[#043B2C]"
                  : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]",
              ].join(" ")}
            >
              Admin Accounts ({accounts.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("matrix")}
              className={[
                "cursor-pointer rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors",
                activeTab === "matrix"
                  ? "bg-[var(--color-brand-accent)] text-[#043B2C]"
                  : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]",
              ].join(" ")}
            >
              Role &amp; Permission Matrix
            </button>
          </div>
          <p className="text-xs text-[var(--color-text-muted)]">
            Tip: Change &ldquo;View As&rdquo; in the top bar to test 403 blocking.
          </p>
        </div>

        {/* Tab 1: Admin Accounts Table */}
        {activeTab === "accounts" ? (
          <section className="overflow-hidden rounded-2xl border border-[var(--color-border-default)] bg-white shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border-default)] px-5 py-4">
              <div className="flex flex-wrap items-center gap-1.5">
                {STATUS_FILTERS.map((filter) => {
                  const active = statusFilter === filter;
                  return (
                    <button
                      key={filter}
                      type="button"
                      onClick={() => setStatusFilter(filter)}
                      className={[
                        "cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition-colors",
                        active
                          ? "border-transparent bg-[var(--color-brand-accent)] text-[#043B2C]"
                          : "border-[var(--color-border-default)] bg-white text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-muted)]",
                      ].join(" ")}
                    >
                      {filter}
                    </button>
                  );
                })}
              </div>
              <input
                type="search"
                aria-label="Search administrators"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search admin name, email, role..."
                className="min-h-[38px] w-full rounded-xl border border-[var(--color-border-default)] bg-[var(--color-bg-canvas)] px-3.5 text-xs text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-brand-primary)] focus:outline-none sm:w-64"
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--color-border-default)] bg-[var(--color-bg-canvas)] text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                    <th className="px-5 py-3">Administrator</th>
                    <th className="px-4 py-3">Role &amp; Scope</th>
                    <th className="px-4 py-3">Permissions</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Last Active / Expiry</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border-default)]">
                  {filteredAccounts.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-5 py-10 text-center text-sm text-[var(--color-text-muted)]"
                      >
                        No administrator accounts match the current filter.
                      </td>
                    </tr>
                  ) : (
                    filteredAccounts.map((acc) => {
                      const shownPerms = acc.permissions.slice(0, 3);
                      const extraCount = acc.permissions.length - shownPerms.length;
                      return (
                        <tr key={acc.adminId} className="hover:bg-[var(--color-bg-canvas)]/60">
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <span
                                className={[
                                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                                  acc.status === "Active"
                                    ? "bg-[var(--color-brand-accent)]/25 text-[var(--color-brand-primary)]"
                                    : "bg-[var(--color-bg-muted)] text-[var(--color-text-secondary)]",
                                ].join(" ")}
                              >
                                {getInitials(acc.fullName)}
                              </span>
                              <div>
                                <p className="font-semibold text-[var(--color-text-primary)]">
                                  {acc.fullName}
                                </p>
                                <p className="text-xs text-[var(--color-text-muted)]">{acc.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <p className="font-semibold text-[var(--color-brand-primary)]">
                              {acc.roleLabel}
                            </p>
                            <p className="text-xs text-[var(--color-text-muted)]">{acc.scope}</p>
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex max-w-[220px] flex-wrap gap-1.5">
                              {shownPerms.map((p) => (
                                <span
                                  key={p}
                                  className="rounded-md border border-emerald-200 bg-[var(--color-brand-tint)] px-2 py-0.5 text-[11px] font-medium text-[var(--color-brand-primary)]"
                                >
                                  {p}
                                </span>
                              ))}
                              {extraCount > 0 ? (
                                <span className="rounded-md bg-[var(--color-bg-muted)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-text-muted)]">
                                  +{extraCount}
                                </span>
                              ) : null}
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <StatusBadge status={acc.status} />
                          </td>
                          <td className="px-4 py-4 text-xs">
                            <span
                              className={
                                acc.isExpiryHighlight
                                  ? "font-medium text-[var(--color-status-warning)]"
                                  : "text-[var(--color-text-secondary)]"
                              }
                            >
                              {acc.lastActiveOrExpiry}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-right">
                            <div className="inline-flex items-center gap-2">
                              {acc.status === "Pending" ? (
                                <Link
                                  href={`${PUBLIC_ROUTES.ACTIVATE}?state=valid&token=${acc.invitationToken ?? "KIT-INV-72H"}`}
                                  className="rounded-lg border border-[var(--color-border-strong)] bg-white px-2.5 py-1 text-xs font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-bg-muted)]"
                                >
                                  Open Link
                                </Link>
                              ) : null}
                              {acc.status === "Expired" ? (
                                <>
                                  <Link
                                    href={`${PUBLIC_ROUTES.ACTIVATE}?state=expired&token=${acc.invitationToken ?? "KIT-INV-EXP"}`}
                                    className="text-xs font-semibold text-[var(--color-text-muted)] hover:underline"
                                  >
                                    Expired UI
                                  </Link>
                                  <button
                                    type="button"
                                    onClick={() => handleResendInvite(acc.adminId)}
                                    className="cursor-pointer rounded-lg border border-emerald-200 bg-[var(--color-brand-tint)] px-2.5 py-1 text-xs font-semibold text-[var(--color-brand-primary)] hover:bg-[var(--color-brand-subtle)]"
                                  >
                                    Resend
                                  </button>
                                </>
                              ) : null}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        ) : (
          /* Tab 2: Role & Permission Matrix */
          <section className="overflow-hidden rounded-2xl border border-[var(--color-border-default)] bg-white shadow-xs">
            <div className="border-b border-[var(--color-border-default)] px-6 py-5">
              <h2 className="text-base font-bold text-[var(--color-text-primary)]">
                University HRMS Role-Based Access Control (RBAC) Matrix
              </h2>
              <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                Effective permissions enforced on both UI routes and backend services (SRS §3.1)
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--color-border-default)] bg-[var(--color-bg-canvas)] text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                    <th className="px-6 py-3">Module / Capability</th>
                    <th className="px-4 py-3 text-center text-[var(--color-brand-primary)]">
                      Super Admin
                    </th>
                    <th className="px-4 py-3 text-center">HR Admin</th>
                    <th className="px-4 py-3 text-center">Dept Head</th>
                    <th className="px-4 py-3 text-center">Payroll</th>
                    <th className="px-4 py-3 text-center">Employee</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border-default)]">
                  {RBAC_MATRIX_ROWS.map((row) => (
                    <tr key={row.capability} className="hover:bg-[var(--color-bg-canvas)]/60">
                      <td className="px-6 py-3.5 font-medium text-[var(--color-text-primary)]">
                        {row.capability}
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <MatrixCell allowed={row.superAdmin} />
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <MatrixCell allowed={row.hrAdmin} />
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <MatrixCell allowed={row.deptHead} />
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <MatrixCell allowed={row.payroll} />
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <MatrixCell allowed={row.employee} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        <InviteAdminModal
          isOpen={isInviteOpen}
          existingEmails={accounts.map((a) => a.email)}
          onClose={() => setIsInviteOpen(false)}
          onInvite={handleInvite}
        />
      </div>
    </RoleGuard>
  );
}
