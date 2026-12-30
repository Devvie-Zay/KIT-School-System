"use client";

import * as React from "react";
import { Button, StatusBadge } from "@/components/common";
import {
  UNIVERSITY_SSO_ACCOUNTS,
  type EmployeeDirectoryRecord,
  type UniversityUserAccount,
} from "./employee-data";

interface AccountLinkPanelProps {
  employee: EmployeeDirectoryRecord;
  allEmployees: EmployeeDirectoryRecord[];
  canManage: boolean;
  onLink: (account: UniversityUserAccount, activateIfPending: boolean) => void;
  onUnlink: () => void;
}

export function AccountLinkPanel({
  employee,
  allEmployees,
  canManage,
  onLink,
  onUnlink,
}: AccountLinkPanelProps) {
  const [accountSearch, setAccountSearch] = React.useState("");
  const [selectedUserId, setSelectedUserId] = React.useState("");
  const [activateIfPending, setActivateIfPending] = React.useState(true);
  const [isConfirmingUnlink, setIsConfirmingUnlink] = React.useState(false);

  const usedUserIds = React.useMemo(
    () =>
      new Set(
        allEmployees
          .filter((emp) => emp.employeeId !== employee.employeeId && Boolean(emp.linkedUserId))
          .map((emp) => emp.linkedUserId as string)
      ),
    [allEmployees, employee.employeeId]
  );

  const availableAccounts = React.useMemo(() => {
    const q = accountSearch.trim().toLowerCase();
    return UNIVERSITY_SSO_ACCOUNTS.filter((acc) => {
      if (usedUserIds.has(acc.userId)) return false;
      if (!q) return true;
      return (
        acc.fullName.toLowerCase().includes(q) ||
        acc.email.toLowerCase().includes(q) ||
        acc.unit.toLowerCase().includes(q)
      );
    });
  }, [usedUserIds, accountSearch]);

  const effectiveSelectedId =
    selectedUserId && availableAccounts.some((acc) => acc.userId === selectedUserId)
      ? selectedUserId
      : (availableAccounts[0]?.userId ?? "");

  const handleConfirmLink = () => {
    const chosen = availableAccounts.find((acc) => acc.userId === effectiveSelectedId);
    if (!chosen) return;
    onLink(chosen, activateIfPending);
    setAccountSearch("");
    setSelectedUserId("");
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-[var(--color-brand-tint)]/70 p-3.5 text-xs text-[var(--color-brand-primary)]">
        <svg
          className="mt-0.5 h-4 w-4 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="16" x2="12" y2="12" />
          <line x1="12" y1="8" x2="12.01" y2="8" />
        </svg>
        <p>
          <span className="font-semibold">Separate Identity Model (BR-001):</span> Personnel
          profiles are stored independently from KIT University SSO login accounts and linked via{" "}
          <span className="font-mono font-semibold">linkedUserId</span>.
        </p>
      </div>

      {employee.linkedUserId ? (
        <div className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-xs">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-brand-accent)]/25 text-[var(--color-brand-primary)]">
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  aria-hidden="true"
                >
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                </svg>
              </span>
              <div>
                <p className="text-sm font-bold text-[#00302A]">University Account Link (FR-EMP-008)</p>
                <p className="mt-0.5 text-xs text-[var(--color-text-secondary)]">
                  Linked to{" "}
                  <span className="font-mono font-semibold text-[var(--color-brand-primary)]">
                    {employee.ssoEmail ?? `sso:${employee.email}`}
                  </span>
                </p>
                <p className="mt-1 font-mono text-[11px] text-[var(--color-text-muted)]">
                  linkedUserId: {employee.linkedUserId}
                </p>
              </div>
            </div>
            <StatusBadge status="Active" />
          </div>

          {canManage ? (
            <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-[var(--color-border-default)] pt-3">
              {isConfirmingUnlink ? (
                <>
                  <span className="mr-auto text-xs font-medium text-[var(--color-status-danger)]">
                    Unlink SSO login access from this profile?
                  </span>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => setIsConfirmingUnlink(false)}
                  >
                    Cancel
                  </Button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsConfirmingUnlink(false);
                      onUnlink();
                    }}
                    className="inline-flex min-h-[36px] cursor-pointer items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-status-danger)] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-red-800 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-red-300"
                  >
                    Confirm Unlink
                  </button>
                </>
              ) : (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setIsConfirmingUnlink(true)}
                >
                  <svg
                    className="h-3.5 w-3.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.1"
                    aria-hidden="true"
                  >
                    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                    <line x1="2" y1="2" x2="22" y2="22" />
                  </svg>
                  <span>Unlink Account</span>
                </Button>
              )}
            </div>
          ) : (
            <p className="mt-3 border-t border-[var(--color-border-default)] pt-3 text-xs text-[var(--color-text-muted)]">
              Read-only view. Only HR Admin and Super Admin can link or unlink SSO accounts.
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-4 rounded-2xl border border-[var(--color-border-default)] bg-white p-4 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-bold text-[#00302A]">No University Account Linked</p>
              <p className="text-xs text-[var(--color-text-muted)]">
                Link an existing KIT SSO account or keep this record in Pending state until invited.
              </p>
            </div>
            <StatusBadge status={employee.status === "Pending" ? "Pending" : employee.status} />
          </div>

          {canManage ? (
            <div className="space-y-3 border-t border-[var(--color-border-default)] pt-3">
              <div className="relative">
                <svg
                  className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--color-text-muted)]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input
                  type="search"
                  aria-label="Search unlinked university accounts"
                  value={accountSearch}
                  onChange={(e) => setAccountSearch(e.target.value)}
                  placeholder="Filter university accounts by name, email, or unit..."
                  className="min-h-[38px] w-full rounded-xl border border-[var(--color-border-default)] bg-[var(--color-bg-canvas)] pr-3 pl-9 text-xs text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-brand-primary)] focus:bg-white focus:outline-none"
                />
              </div>

              {availableAccounts.length === 0 ? (
                <p className="rounded-xl border border-amber-200 bg-[var(--color-status-warning-bg)] px-3 py-2.5 text-xs text-[var(--color-status-warning)]">
                  No available unlinked KIT University SSO accounts match your search.
                </p>
              ) : (
                <>
                  <select
                    aria-label="Select KIT University SSO account"
                    value={effectiveSelectedId}
                    onChange={(e) => setSelectedUserId(e.target.value)}
                    className="min-h-[42px] w-full cursor-pointer rounded-xl border border-[var(--color-border-strong)] bg-white px-3 text-xs font-medium text-[var(--color-text-primary)] focus:border-[var(--color-brand-primary)] focus:outline-none"
                  >
                    {availableAccounts.map((acc) => (
                      <option key={acc.userId} value={acc.userId}>
                        {acc.fullName} — {acc.email} ({acc.unit} · {acc.accountStatus})
                      </option>
                    ))}
                  </select>

                  {employee.status === "Pending" ? (
                    <label className="flex cursor-pointer items-center gap-2 text-xs text-[var(--color-text-secondary)]">
                      <input
                        type="checkbox"
                        checked={activateIfPending}
                        onChange={(e) => setActivateIfPending(e.target.checked)}
                        className="h-4 w-4 cursor-pointer rounded accent-[var(--color-brand-primary)]"
                      />
                      <span>
                        Activate employee profile upon linking (<strong>Pending → Active</strong>)
                      </span>
                    </label>
                  ) : null}

                  <div className="flex justify-end pt-1">
                    <Button type="button" variant="primary" size="sm" onClick={handleConfirmLink}>
                      Link SSO Account
                    </Button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <p className="border-t border-[var(--color-border-default)] pt-3 text-xs text-[var(--color-text-muted)]">
              Read-only view. Only HR Admin and Super Admin can link university accounts.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
