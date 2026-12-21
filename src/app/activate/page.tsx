"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/common/Button";
import { Input } from "@/components/common/Input";
import { StatusBadge } from "@/components/common/StatusBadge";
import { PUBLIC_ROUTES } from "@/lib/routes";

function ActivateAccountContent() {
  const searchParams = useSearchParams();
  const initialState = searchParams.get("state") === "expired" ? "expired" : "valid";
  const [linkState, setLinkState] = React.useState<"valid" | "expired" | "activated">(
    initialState
  );
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);

  const handleActivate = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setError(null);
    setLinkState("activated");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--color-bg-canvas)] p-4">
      <div className="w-full max-w-md rounded-[var(--radius-lg)] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)] p-8 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-xl font-bold text-[var(--color-text-primary)]">
            Admin Account Activation
          </h1>
          <StatusBadge
            status={
              linkState === "activated"
                ? "Active"
                : linkState === "expired"
                ? "Expired"
                : "Pending"
            }
          />
        </div>

        {linkState === "expired" ? (
          <div className="space-y-4">
            <p className="text-sm text-[var(--color-text-secondary)]">
              This invitation link is invalid or has expired. For security reasons, administrator
              activation links cannot be reused after expiration (FR-ADM-004).
            </p>
            <div className="flex flex-wrap gap-3">
              <Button variant="secondary" onClick={() => setLinkState("valid")}>
                Preview Valid Link
              </Button>
              <Link
                href={PUBLIC_ROUTES.LOGIN}
                className="inline-flex min-h-[44px] items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-brand-primary)] px-4 text-sm font-semibold text-white hover:bg-[var(--color-brand-primary-hover)]"
              >
                Back to Sign In
              </Link>
            </div>
          </div>
        ) : linkState === "activated" ? (
          <div className="space-y-4">
            <p className="text-sm text-[var(--color-text-secondary)]">
              Your administrator account is now active and your activation event has been recorded
              in the audit log.
            </p>
            <Link
              href={PUBLIC_ROUTES.LOGIN}
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-brand-primary)] px-4 text-sm font-semibold text-white hover:bg-[var(--color-brand-primary-hover)]"
            >
              Proceed to Sign In
            </Link>
          </div>
        ) : (
          <form onSubmit={handleActivate} className="space-y-4">
            <p className="text-sm text-[var(--color-text-secondary)]">
              Set your password to activate your invited KIT HRMS administrator account.
            </p>
            <Input
              label="New Password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              helperText="Minimum 8 characters."
            />
            <Input
              label="Confirm Password"
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              error={error ?? undefined}
            />
            <div className="flex flex-col gap-2 pt-1">
              <Button type="submit" variant="primary" className="w-full">
                Activate Administrator Account
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setLinkState("expired")}
              >
                Preview Expired Link State
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default function ActivatePage() {
  return (
    <React.Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-sm text-[var(--color-text-muted)]">
          Validating invitation link...
        </div>
      }
    >
      <ActivateAccountContent />
    </React.Suspense>
  );
}
