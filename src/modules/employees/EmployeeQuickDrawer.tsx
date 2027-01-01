"use client";

import * as React from "react";
import Link from "next/link";
import { Button, StatusBadge } from "@/components/common";
import { HRMS_ROUTES } from "@/lib/routes";
import type { AuditLogEntry, EmployeeDocument } from "@/types/contracts";
import { AccountLinkPanel } from "./AccountLinkPanel";
import { EmployeeDocumentsPanel } from "./EmployeeDocumentsPanel";
import {
  getEmployeeInitials,
  type EmployeeDirectoryRecord,
  type UniversityUserAccount,
} from "./employee-data";

type DrawerTab = "overview" | "documents" | "account" | "audit";

interface EmployeeQuickDrawerProps {
  employee: EmployeeDirectoryRecord | null;
  allEmployees: EmployeeDirectoryRecord[];
  documents: EmployeeDocument[];
  auditEvents: AuditLogEntry[];
  canManage: boolean;
  isUploadingDocument?: boolean;
  onClose: () => void;
  onLinkSso: (
    employeeId: string,
    account: UniversityUserAccount,
    activateIfPending: boolean
  ) => void;
  onUnlinkSso: (employeeId: string) => void;
  onUploadDocument?: (
    employeeId: string,
    payload: { fileName: string; documentType: string }
  ) => void | Promise<void>;
  onRemoveDocument?: (employeeId: string, documentId: string) => void | Promise<void>;
  onRequestArchive?: (employee: EmployeeDirectoryRecord) => void;
}

function DrawerContent({
  employee,
  allEmployees,
  documents,
  auditEvents,
  canManage,
  isUploadingDocument = false,
  onClose,
  onLinkSso,
  onUnlinkSso,
  onUploadDocument,
  onRemoveDocument,
  onRequestArchive,
}: Omit<EmployeeQuickDrawerProps, "employee"> & { employee: EmployeeDirectoryRecord }) {
  const [activeTab, setActiveTab] = React.useState<DrawerTab>("overview");

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const employeeAudits = React.useMemo(
    () => auditEvents.filter((entry) => entry.targetId === employee.employeeId),
    [auditEvents, employee.employeeId]
  );

  const tabs: { id: DrawerTab; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "documents", label: `Documents (${documents.length})` },
    { id: "account", label: "Account Link" },
    { id: "audit", label: "Audit Log" },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="employee-quick-drawer-title"
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <aside className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-[var(--color-border-default)] bg-white shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[var(--color-border-default)] px-6 py-5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--color-brand-accent)]/25 text-sm font-bold text-[var(--color-brand-primary)]">
              {getEmployeeInitials(employee.fullName)}
            </span>
            <div className="min-w-0">
              <h2
                id="employee-quick-drawer-title"
                className="truncate font-[var(--font-heading)] text-lg font-bold text-[#00302A]"
              >
                {employee.fullName}
              </h2>
              <p className="truncate text-xs text-[var(--color-text-muted)]">
                <span className="font-mono">{employee.employeeId}</span> · {employee.positionTitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close employee drawer"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5 text-[var(--color-text-muted)] hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text-primary)]"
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

        {/* Drawer Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-[var(--color-border-default)] px-6 py-3">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={[
                  "shrink-0 cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
                  active
                    ? "bg-[var(--color-brand-accent)] text-[#043B2C]"
                    : "bg-[var(--color-bg-canvas)] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-muted)]",
                ].join(" ")}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Drawer Body */}
        <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
          {activeTab === "overview" ? (
            <>
              {/* Quick University Account Link Card */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-[var(--color-brand-tint)] px-4 py-3">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#00302A]">
                    University Account Link (FR-EMP-008)
                  </p>
                  <p className="mt-0.5 truncate text-xs text-[var(--color-brand-primary)]">
                    {employee.linkedUserId
                      ? `Linked to ${employee.ssoEmail ?? `sso:${employee.email}`}`
                      : "Unlinked — pending university SSO association"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("account")}
                  className="cursor-pointer rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#00302A] hover:bg-emerald-50"
                >
                  {employee.linkedUserId ? "Manage" : "Link Account"}
                </button>
              </div>

              {/* Contact Cards */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[var(--color-border-default)] bg-white p-3.5">
                  <p className="text-[11px] font-medium text-[var(--color-text-muted)]">Email</p>
                  <p className="mt-1 truncate text-xs font-semibold text-[var(--color-text-primary)]">
                    {employee.email}
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--color-border-default)] bg-white p-3.5">
                  <p className="text-[11px] font-medium text-[var(--color-text-muted)]">Phone</p>
                  <p className="mt-1 text-xs font-semibold text-[var(--color-text-primary)]">
                    {employee.phone}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-[var(--color-border-default)] bg-white p-3.5">
                <p className="text-[11px] font-medium text-[var(--color-text-muted)]">
                  Campus Location
                </p>
                <p className="mt-1 text-xs font-semibold text-[var(--color-text-primary)]">
                  {employee.campusLocation}
                </p>
              </div>

              {/* Key Employment Summary */}
              <dl className="divide-y divide-[var(--color-border-default)] rounded-xl border border-[var(--color-border-default)] bg-white px-4 text-xs">
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-[var(--color-text-muted)]">Status</dt>
                  <dd>
                    <StatusBadge status={employee.status} />
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-[var(--color-text-muted)]">Faculty</dt>
                  <dd className="font-semibold text-[var(--color-text-primary)]">
                    {employee.facultyName}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-[var(--color-text-muted)]">Department</dt>
                  <dd className="font-semibold text-[var(--color-text-primary)]">
                    {employee.departmentName}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-[var(--color-text-muted)]">Employment Type</dt>
                  <dd className="font-semibold text-[var(--color-text-primary)]">
                    {employee.employmentType}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-[var(--color-text-muted)]">Supervisor</dt>
                  <dd className="font-semibold text-[var(--color-text-primary)]">
                    {employee.supervisorName ?? "Unassigned"}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-[var(--color-text-muted)]">Hire Date</dt>
                  <dd className="font-mono font-semibold text-[var(--color-text-primary)]">
                    {employee.startDate}
                  </dd>
                </div>
              </dl>

              {/* Emergency Contact */}
              <div className="rounded-xl border border-[var(--color-border-default)] bg-[var(--color-bg-canvas)] p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                  Emergency Contact
                </p>
                {employee.emergencyContact ? (
                  <div className="mt-1.5 text-xs">
                    <p className="font-semibold text-[var(--color-text-primary)]">
                      {employee.emergencyContact.name} ({employee.emergencyContact.relationship})
                    </p>
                    <p className="mt-0.5 text-[var(--color-text-muted)]">
                      {employee.emergencyContact.phone}
                    </p>
                  </div>
                ) : (
                  <p className="mt-1.5 text-xs text-[var(--color-text-muted)]">
                    No emergency contact recorded yet.
                  </p>
                )}
              </div>
            </>
          ) : null}

          {activeTab === "documents" ? (
            <EmployeeDocumentsPanel
              employee={employee}
              documents={documents}
              canManage={canManage && Boolean(onUploadDocument)}
              compact
              isUploading={isUploadingDocument}
              onUpload={(payload) =>
                onUploadDocument ? onUploadDocument(employee.employeeId, payload) : undefined
              }
              onRemove={
                onRemoveDocument
                  ? (documentId) => onRemoveDocument(employee.employeeId, documentId)
                  : undefined
              }
            />
          ) : null}

          {activeTab === "account" ? (
            <AccountLinkPanel
              employee={employee}
              allEmployees={allEmployees}
              canManage={canManage}
              onLink={(account, activate) => onLinkSso(employee.employeeId, account, activate)}
              onUnlink={() => onUnlinkSso(employee.employeeId)}
            />
          ) : null}

          {activeTab === "audit" ? (
            <div className="space-y-2.5">
              {employeeAudits.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[var(--color-border-strong)] bg-[var(--color-bg-canvas)] p-6 text-center text-xs text-[var(--color-text-muted)]">
                  No audit events recorded for this employee in the current session.
                </div>
              ) : (
                <ul className="space-y-2.5">
                  {employeeAudits.map((entry) => (
                    <li
                      key={entry.auditId}
                      className="rounded-xl border border-[var(--color-border-default)] bg-white p-3.5 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded bg-[var(--color-brand-tint)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--color-brand-primary)]">
                          {entry.action}
                        </span>
                        <span className="font-mono text-[11px] text-[var(--color-text-muted)]">
                          {entry.timestamp.slice(0, 10)}
                        </span>
                      </div>
                      <p className="mt-1.5 text-[var(--color-text-primary)]">{entry.summary}</p>
                      <p className="mt-1 text-[11px] text-[var(--color-text-muted)]">
                        by {entry.actorName}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : null}
        </div>

        {/* Drawer Footer (matching Figma) */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border-default)] bg-[var(--color-bg-canvas)] px-6 py-4">
          {canManage && onRequestArchive ? (
            <button
              type="button"
              onClick={() => onRequestArchive(employee)}
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-white px-3.5 text-xs font-semibold text-[var(--color-text-primary)] transition-colors hover:border-red-200 hover:bg-[var(--color-status-danger-bg)]/60 hover:text-[var(--color-status-danger)]"
            >
              <svg
                className="h-3.5 w-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                <path d="M10 11v6M14 11v6" />
              </svg>
              <span>
                {employee.status === "Deactivated" || employee.status === "Archived"
                  ? "Restore / Status"
                  : "Deactivate / Archive"}
              </span>
            </button>
          ) : (
            <Button type="button" variant="secondary" onClick={onClose}>
              Close
            </Button>
          )}
          <Link
            href={`${HRMS_ROUTES.EMPLOYEES}/${employee.employeeId}`}
            onClick={onClose}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-brand-primary)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-brand-primary-hover)]"
          >
            <span>Open Full Profile &amp; Edit</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </aside>
    </div>
  );
}

export function EmployeeQuickDrawer(props: EmployeeQuickDrawerProps) {
  if (!props.employee) return null;
  return <DrawerContent key={props.employee.employeeId} {...props} employee={props.employee} />;
}
