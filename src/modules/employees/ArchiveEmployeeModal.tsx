"use client";

import * as React from "react";
import { Button, StatusBadge } from "@/components/common";
import type { EmployeeDirectoryRecord } from "./employee-data";

type TargetStatus = "Active" | "Deactivated" | "Archived";

interface ArchiveEmployeeModalProps {
  employee: EmployeeDirectoryRecord | null;
  isSubmitting?: boolean;
  onClose: () => void;
  onConfirm: (
    employeeId: string,
    nextStatus: TargetStatus,
    reason: string,
    unlinkSso: boolean
  ) => void | Promise<void>;
}

interface StatusChoice {
  value: TargetStatus;
  title: string;
  description: string;
}

function getStatusChoices(currentStatus: EmployeeDirectoryRecord["status"]): StatusChoice[] {
  if (currentStatus === "Deactivated") {
    return [
      {
        value: "Archived",
        title: "Archive Record",
        description: "Move to historical archive after final clearance and offboarding.",
      },
      {
        value: "Active",
        title: "Reactivate Profile",
        description: "Restore active employment status and enable future SSO access.",
      },
    ];
  }
  if (currentStatus === "Archived") {
    return [
      {
        value: "Active",
        title: "Restore & Reactivate",
        description: "Return this archived employee record to Active employment status.",
      },
    ];
  }
  return [
    {
      value: "Deactivated",
      title: "Deactivate",
      description: "Suspend active employment and access; can be reactivated later.",
    },
    {
      value: "Archived",
      title: "Archive",
      description: "Move to permanent historical archive after exit or contract end.",
    },
  ];
}

function ArchiveEmployeeForm({
  employee,
  isSubmitting = false,
  onClose,
  onConfirm,
}: Omit<ArchiveEmployeeModalProps, "employee"> & { employee: EmployeeDirectoryRecord }) {
  const choices = React.useMemo(
    () => getStatusChoices(employee.status),
    [employee.status]
  );
  const [nextStatus, setNextStatus] = React.useState<TargetStatus>(choices[0].value);
  const [reason, setReason] = React.useState("");
  const [unlinkSso, setUnlinkSso] = React.useState(Boolean(employee.linkedUserId));
  const [confirmedAudit, setConfirmedAudit] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, isSubmitting]);

  const isDestructiveTarget = nextStatus === "Deactivated" || nextStatus === "Archived";

  const confirmLabel =
    nextStatus === "Deactivated"
      ? "Confirm Deactivation"
      : nextStatus === "Archived"
        ? "Confirm Archive"
        : "Reactivate Employee";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedReason = reason.trim();
    if (trimmedReason.length < 5) {
      setError("Please enter a reason or administrative note (at least 5 characters).");
      return;
    }
    if (isDestructiveTarget && !confirmedAudit) {
      setError("Please confirm that this status change will be logged in the audit trail.");
      return;
    }
    setError(null);
    void onConfirm(
      employee.employeeId,
      nextStatus,
      trimmedReason,
      isDestructiveTarget ? unlinkSso : false
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="archive-employee-modal-title"
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]"
    >
      <div
        className="fixed inset-0"
        onClick={() => {
          if (!isSubmitting) onClose();
        }}
        aria-hidden="true"
      />
      <div className="relative z-10 flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-[var(--color-border-default)] bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[var(--color-border-default)] px-6 py-5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="archive-employee-modal-title"
                className="font-[var(--font-heading)] text-lg font-bold text-[#00302A]"
              >
                {employee.status === "Archived"
                  ? "Restore Employee Profile"
                  : "Deactivate / Archive Employee"}
              </h2>
              <StatusBadge status={employee.status} />
            </div>
            <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
              {employee.fullName} · <span className="font-mono">{employee.employeeId}</span>
            </p>
          </div>
          <button
            type="button"
            disabled={isSubmitting}
            aria-label="Close modal"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5 text-[var(--color-text-muted)] hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text-primary)] disabled:opacity-50"
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
            {/* Soft-delete preservation warning (BR-006) */}
            <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-[var(--color-status-warning-bg)] p-3.5 text-xs text-[var(--color-status-warning)]">
              <svg
                className="mt-0.5 h-4 w-4 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                aria-hidden="true"
              >
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <p>
                <span className="font-semibold">Soft-delete policy (BR-006):</span> Historical
                employment records, contracts, leave/attendance logs, uploaded documents, and audit
                entries are preserved and never permanently deleted.
              </p>
            </div>

            {/* Target status choices */}
            <fieldset className="space-y-2.5">
              <legend className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                Select Target Status
              </legend>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {choices.map((choice) => {
                  const selected = nextStatus === choice.value;
                  return (
                    <label
                      key={choice.value}
                      className={[
                        "flex cursor-pointer items-start gap-2.5 rounded-xl border p-3.5 transition-colors",
                        selected
                          ? choice.value === "Active"
                            ? "border-[var(--color-brand-primary)] bg-[var(--color-brand-tint)]/70"
                            : "border-red-300 bg-[var(--color-status-danger-bg)]/50"
                          : "border-[var(--color-border-default)] bg-white hover:bg-[var(--color-bg-canvas)]",
                      ].join(" ")}
                    >
                      <input
                        type="radio"
                        name="targetStatus"
                        value={choice.value}
                        checked={selected}
                        onChange={() => {
                          setNextStatus(choice.value);
                          setError(null);
                        }}
                        className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[var(--color-brand-primary)]"
                      />
                      <div>
                        <p className="text-xs font-bold text-[#00302A]">{choice.title}</p>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--color-text-muted)]">
                          {choice.description}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {/* Optional SSO unlink */}
            {isDestructiveTarget && employee.linkedUserId ? (
              <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[var(--color-border-default)] bg-[var(--color-bg-canvas)] p-3.5 text-xs text-[var(--color-text-secondary)]">
                <input
                  type="checkbox"
                  checked={unlinkSso}
                  onChange={(e) => setUnlinkSso(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded accent-[var(--color-brand-primary)]"
                />
                <span>
                  Also unlink KIT University SSO account (
                  <span className="font-mono font-semibold text-[#00302A]">
                    {employee.ssoEmail ?? employee.linkedUserId}
                  </span>
                  ) to revoke system sign-in access.
                </span>
              </label>
            ) : null}

            {/* Reason textarea */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="archive-employee-reason"
                className="text-sm font-medium text-[var(--color-text-primary)]"
              >
                Reason / Administrative Note{" "}
                <span aria-hidden="true" className="text-[var(--color-status-danger)]">
                  *
                </span>
              </label>
              <textarea
                id="archive-employee-reason"
                rows={3}
                value={reason}
                onChange={(e) => {
                  setReason(e.target.value);
                  if (error) setError(null);
                }}
                placeholder={
                  isDestructiveTarget
                    ? "e.g. Contract concluded on 2026-12-31; HR clearance completed."
                    : "e.g. Returning for Spring 2027 academic term."
                }
                className="w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-white px-3.5 py-2.5 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-brand-primary)] focus:outline-none focus:ring-[3px] focus:ring-[var(--color-brand-accent)]/35"
              />
            </div>

            {/* Safety confirmation checkbox */}
            {isDestructiveTarget ? (
              <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[var(--color-text-secondary)]">
                <input
                  type="checkbox"
                  checked={confirmedAudit}
                  onChange={(e) => {
                    setConfirmedAudit(e.target.checked);
                    if (error) setError(null);
                  }}
                  className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded accent-[var(--color-brand-primary)]"
                />
                <span>
                  I confirm this status change will be recorded in the HRMS audit log (FR-EMP-006).
                </span>
              </label>
            ) : null}

            {error ? (
              <p
                role="alert"
                className="rounded-lg border border-red-200 bg-[var(--color-status-danger-bg)] px-3 py-2 text-xs font-medium text-[var(--color-status-danger)]"
              >
                {error}
              </p>
            ) : null}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 border-t border-[var(--color-border-default)] bg-[var(--color-bg-canvas)] px-6 py-4">
            <Button
              type="button"
              variant="secondary"
              disabled={isSubmitting}
              onClick={onClose}
            >
              Cancel
            </Button>
            {isDestructiveTarget ? (
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-status-danger)] px-4 text-sm font-semibold text-white transition-colors hover:bg-red-800 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-red-300 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  <span
                    aria-hidden="true"
                    className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
                  />
                ) : null}
                <span>{confirmLabel}</span>
              </button>
            ) : (
              <Button type="submit" variant="primary" isLoading={isSubmitting}>
                {confirmLabel}
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

export function ArchiveEmployeeModal({
  employee,
  isSubmitting,
  onClose,
  onConfirm,
}: ArchiveEmployeeModalProps) {
  if (!employee) return null;
  return (
    <ArchiveEmployeeForm
      key={`${employee.employeeId}-${employee.status}`}
      employee={employee}
      isSubmitting={isSubmitting}
      onClose={onClose}
      onConfirm={onConfirm}
    />
  );
}
