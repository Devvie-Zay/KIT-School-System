"use client";

import * as React from "react";
import { Button, Input, Select } from "@/components/common";
import type { HrmsRole } from "@/types/contracts";
import {
  MODULE_PERMISSIONS,
  ORGANIZATIONAL_SCOPES,
  type AdminDirectoryRecord,
} from "./admin-data";

interface InviteAdminModalProps {
  isOpen: boolean;
  existingEmails: string[];
  onClose: () => void;
  onInvite: (newAdmin: AdminDirectoryRecord) => void;
}

const ASSIGNABLE_ROLES: { value: HrmsRole; label: string }[] = [
  { value: "hrAdmin", label: "HR Admin" },
  { value: "admin", label: "Administrator" },
  { value: "departmentHead", label: "Department Head" },
  { value: "payrollOfficer", label: "Payroll Officer" },
];

const SCOPE_OPTIONS = ORGANIZATIONAL_SCOPES.map((s) => ({ value: s, label: s }));

export function InviteAdminModal({
  isOpen,
  existingEmails,
  onClose,
  onInvite,
}: InviteAdminModalProps) {
  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [role, setRole] = React.useState<HrmsRole>("hrAdmin");
  const [scope, setScope] = React.useState<string>(ORGANIZATIONAL_SCOPES[0]);
  const [selectedPermissions, setSelectedPermissions] = React.useState<string[]>([
    "Employees",
    "Lecturers",
    "Schedules",
  ]);
  const [copied, setCopied] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const previewToken = "KIT-INV-NEW-72H";
  const previewLink = `https://hrms.kit.edu.kh/activate?token=${previewToken}`;

  const togglePermission = (perm: string) => {
    setSelectedPermissions((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
    );
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(previewLink);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedName || !trimmedEmail) {
      setError("Full name and KIT university email are required.");
      return;
    }
    if (!trimmedEmail.includes("@")) {
      setError("Please enter a valid university email address.");
      return;
    }
    if (existingEmails.some((ex) => ex.toLowerCase() === trimmedEmail)) {
      setError("An administrator account with this email already exists.");
      return;
    }
    if (selectedPermissions.length === 0) {
      setError("Select at least one module permission.");
      return;
    }

    const roleLabel =
      ASSIGNABLE_ROLES.find((r) => r.value === role)?.label ?? "HR Admin";
    const token = `KIT-INV-${Math.random().toString(36).slice(2, 6).toUpperCase()}-72H`;

    onInvite({
      adminId: `adm-${Date.now()}`,
      fullName: trimmedName,
      email: trimmedEmail,
      role,
      roleLabel,
      scope,
      permissions: selectedPermissions,
      status: "Pending",
      lastActiveOrExpiry: "Never signed in · Expires in 72 hours",
      invitationToken: token,
    });

    setFullName("");
    setEmail("");
    setError(null);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="invite-admin-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]"
    >
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--color-border-default)] bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[var(--color-border-default)] px-6 py-5">
          <div>
            <h2
              id="invite-admin-title"
              className="text-lg font-bold text-[var(--color-text-primary)]"
            >
              Create &amp; Invite Administrator
            </h2>
            <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
              Sends a secure 72-hour activation link via KIT university email (FR-ADM-003)
            </p>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5 text-[var(--color-text-muted)] hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text-primary)]"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit}>
          <div className="space-y-5 px-6 py-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Full Name"
                required
                placeholder="e.g. Sokunthea Meas"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
              <Input
                label="University Email"
                type="email"
                required
                placeholder="name@kit.edu.kh"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Select
                label="Assign Role"
                options={ASSIGNABLE_ROLES}
                value={role}
                onChange={(e) => setRole(e.target.value as HrmsRole)}
              />
              <Select
                label="Organizational Scope"
                options={SCOPE_OPTIONS}
                value={scope}
                onChange={(e) => setScope(e.target.value)}
              />
            </div>

            {/* Module Permissions */}
            <div>
              <p className="mb-2 text-sm font-medium text-[var(--color-text-primary)]">
                Module Permissions
              </p>
              <div className="flex flex-wrap gap-2">
                {MODULE_PERMISSIONS.map((perm) => {
                  const active = selectedPermissions.includes(perm);
                  return (
                    <button
                      key={perm}
                      type="button"
                      onClick={() => togglePermission(perm)}
                      aria-pressed={active}
                      className={[
                        "cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors",
                        active
                          ? "border-transparent bg-[var(--color-brand-accent)] text-[#043B2C]"
                          : "border-[var(--color-border-default)] bg-white text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-muted)]",
                      ].join(" ")}
                    >
                      {perm}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Preview Invitation Link */}
            <div className="rounded-xl border border-[var(--color-border-default)] bg-[var(--color-bg-canvas)] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--color-text-primary)]">
                  Preview Invitation Link
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[var(--color-brand-primary)] hover:underline"
                >
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
              <p className="mt-1.5 truncate font-mono text-xs text-[var(--color-text-muted)]">
                {previewLink}
              </p>
            </div>

            {error ? (
              <p role="alert" className="text-xs font-medium text-[var(--color-status-danger)]">
                {error}
              </p>
            ) : null}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 border-t border-[var(--color-border-default)] bg-[var(--color-bg-canvas)] px-6 py-4">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Send Invitation Link
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
