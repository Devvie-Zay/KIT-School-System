"use client";

import * as React from "react";
import { Button, Select, StatusBadge } from "@/components/common";
import type { HrmsRole } from "@/types/contracts";
import {
  MODULE_PERMISSIONS,
  ORGANIZATIONAL_SCOPES,
  type AdminDirectoryRecord,
} from "./admin-data";

interface EditAdminRoleDrawerProps {
  admin: AdminDirectoryRecord | null;
  isCurrentUser: boolean;
  onClose: () => void;
  onSave: (updated: {
    adminId: string;
    role: HrmsRole;
    roleLabel: string;
    scope: string;
    permissions: string[];
  }) => void;
}

const ROLE_OPTIONS: { value: HrmsRole; label: string }[] = [
  { value: "superAdmin", label: "Super Admin" },
  { value: "hrAdmin", label: "HR Admin" },
  { value: "admin", label: "Administrator" },
  { value: "departmentHead", label: "Department Head" },
  { value: "payrollOfficer", label: "Payroll Officer" },
];

const SCOPE_OPTIONS = ORGANIZATIONAL_SCOPES.map((s) => ({ value: s, label: s }));

function EditAdminRoleForm({
  admin,
  isCurrentUser,
  onClose,
  onSave,
}: {
  admin: AdminDirectoryRecord;
  isCurrentUser: boolean;
  onClose: () => void;
  onSave: EditAdminRoleDrawerProps["onSave"];
}) {
  const [role, setRole] = React.useState<HrmsRole>(admin.role);
  const [scope, setScope] = React.useState<string>(admin.scope);
  const [permissions, setPermissions] = React.useState<string[]>(admin.permissions);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const togglePermission = (perm: string) => {
    setPermissions((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isCurrentUser && role !== "superAdmin") {
      setError("You cannot downgrade your own Super Admin role.");
      return;
    }
    if (permissions.length === 0) {
      setError("At least one module permission must remain assigned.");
      return;
    }
    const roleLabel = ROLE_OPTIONS.find((r) => r.value === role)?.label ?? admin.roleLabel;
    onSave({
      adminId: admin.adminId,
      role,
      roleLabel,
      scope,
      permissions,
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-admin-role-title"
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[var(--color-border-default)] bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[var(--color-border-default)] px-6 py-5">
          <div>
            <div className="flex items-center gap-2">
              <h2
                id="edit-admin-role-title"
                className="font-[var(--font-heading)] text-lg font-bold text-[#00302A]"
              >
                Edit Role &amp; Permissions
              </h2>
              <StatusBadge status={admin.status} />
            </div>
            <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
              {admin.fullName} · {admin.email}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close drawer"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5 text-[var(--color-text-muted)] hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text-primary)]"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            {isCurrentUser ? (
              <div className="rounded-xl border border-amber-200 bg-[var(--color-status-warning-bg)] p-3 text-xs text-[var(--color-status-warning)]">
                Safety rule (BR-014): You cannot remove your own Super Admin role.
              </div>
            ) : null}

            <Select
              label="Assigned Role"
              options={ROLE_OPTIONS}
              value={role}
              disabled={isCurrentUser}
              onChange={(e) => setRole(e.target.value as HrmsRole)}
            />

            <Select
              label="Organizational Scope"
              options={SCOPE_OPTIONS}
              value={scope}
              onChange={(e) => setScope(e.target.value)}
            />

            <div>
              <p className="mb-2 text-sm font-medium text-[var(--color-text-primary)]">
                Module Permissions ({permissions.length} selected)
              </p>
              <div className="flex flex-wrap gap-2">
                {MODULE_PERMISSIONS.map((perm) => {
                  const active = permissions.includes(perm);
                  return (
                    <button
                      key={perm}
                      type="button"
                      onClick={() => togglePermission(perm)}
                      aria-pressed={active}
                      className={[
                        "cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors",
                        active
                          ? "border-transparent bg-[var(--color-brand-accent)] text-[#00302A]"
                          : "border-[var(--color-border-default)] bg-white text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-muted)]",
                      ].join(" ")}
                    >
                      {perm}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-[var(--color-border-default)] bg-[var(--color-bg-canvas)] p-3 text-xs text-[var(--color-text-muted)]">
              Saving will record an <span className="font-mono font-semibold text-[#00302A]">ADMIN_ROLE_UPDATED</span> entry in the audit log (FR-ADM-006).
            </div>

            {error ? (
              <p role="alert" className="text-xs font-medium text-[var(--color-status-danger)]">
                {error}
              </p>
            ) : null}
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[var(--color-border-default)] bg-[var(--color-bg-canvas)] px-6 py-4">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save &amp; Log Audit
            </Button>
          </div>
        </form>
      </aside>
    </div>
  );
}

export function EditAdminRoleDrawer({
  admin,
  isCurrentUser,
  onClose,
  onSave,
}: EditAdminRoleDrawerProps) {
  if (!admin) return null;
  return (
    <EditAdminRoleForm
      key={admin.adminId}
      admin={admin}
      isCurrentUser={isCurrentUser}
      onClose={onClose}
      onSave={onSave}
    />
  );
}
