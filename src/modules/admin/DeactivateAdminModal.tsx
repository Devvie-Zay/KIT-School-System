"use client";

import * as React from "react";
import { Button, Input, StatusBadge } from "@/components/common";
import type { AdminDirectoryRecord } from "./admin-data";

interface DeactivateAdminModalProps {
  admin: AdminDirectoryRecord | null;
  onClose: () => void;
  onConfirm: (adminId: string, nextStatus: "Deactivated" | "Active", reason: string) => void;
}

function DeactivateAdminContent({
  admin,
  onClose,
  onConfirm,
}: {
  admin: AdminDirectoryRecord;
  onClose: () => void;
  onConfirm: DeactivateAdminModalProps["onConfirm"];
}) {
  const isReactivating = admin.status === "Deactivated";
  const [reason, setReason] = React.useState("");

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm(
      admin.adminId,
      isReactivating ? "Active" : "Deactivated",
      reason.trim() || (isReactivating ? "Access restored by Super Admin" : "Revoked by Super Admin")
    );
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="deactivate-admin-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]"
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[var(--color-border-default)] bg-white shadow-xl">
        <div className="flex items-start justify-between border-b border-[var(--color-border-default)] px-6 py-5">
          <div>
            <h2
              id="deactivate-admin-title"
              className="font-[var(--font-heading)] text-lg font-bold text-[#00302A]"
            >
              {isReactivating ? "Reactivate Administrator" : "Deactivate Administrator"}
            </h2>
            <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
              Soft-disable only — historical audit records are preserved (FR-ADM-005, BR-016).
            </p>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5 text-[var(--color-text-muted)] hover:bg-[var(--color-bg-muted)]"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4 px-6 py-5">
            <div className="flex items-center justify-between rounded-xl border border-[var(--color-border-default)] bg-[var(--color-bg-canvas)] p-3.5">
              <div>
                <p className="text-sm font-semibold text-[var(--color-text-primary)]">
                  {admin.fullName}
                </p>
                <p className="text-xs text-[var(--color-text-muted)]">
                  {admin.roleLabel} · {admin.email}
                </p>
              </div>
              <StatusBadge status={admin.status} />
            </div>

            <Input
              label={isReactivating ? "Reactivation Note (optional)" : "Reason for Deactivation"}
              placeholder={
                isReactivating
                  ? "e.g. Returned from sabbatical"
                  : "e.g. Role rotated / left department"
              }
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[var(--color-border-default)] bg-[var(--color-bg-canvas)] px-6 py-4">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <button
              type="submit"
              className={[
                "inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-xl px-4 text-sm font-semibold text-white transition-colors",
                isReactivating
                  ? "bg-[var(--color-brand-primary)] hover:bg-[var(--color-brand-primary-hover)]"
                  : "bg-[var(--color-status-danger)] hover:bg-red-800",
              ].join(" ")}
            >
              {isReactivating ? "Confirm Reactivation" : "Confirm Deactivate"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function DeactivateAdminModal({
  admin,
  onClose,
  onConfirm,
}: DeactivateAdminModalProps) {
  if (!admin) return null;
  return (
    <DeactivateAdminContent
      key={admin.adminId}
      admin={admin}
      onClose={onClose}
      onConfirm={onConfirm}
    />
  );
}
