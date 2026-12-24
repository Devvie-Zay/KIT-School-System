"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/common/Button";
import { Input } from "@/components/common/Input";
import { StatusBadge } from "@/components/common/StatusBadge";
import { HRMS_ROUTES, PUBLIC_ROUTES } from "@/lib/routes";

type ActivationUiState = "valid" | "expired" | "used" | "activated";

function ActivateAccountForm({
  initialState,
  tokenParam,
}: {
  initialState: ActivationUiState;
  tokenParam: string;
}) {
  const [linkState, setLinkState] = React.useState<ActivationUiState>(initialState);
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [showToast, setShowToast] = React.useState(false);
  const [resendRequested, setResendRequested] = React.useState(false);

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
    setShowToast(true);
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[var(--color-bg-canvas)] p-4">
      <div className="w-full max-w-md rounded-2xl border border-[var(--color-border-default)] bg-white p-8 shadow-xs">
        {/* KIT Brand Header */}
        <div className="mb-6 flex items-center justify-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--color-border-default)] bg-white p-1">
            <Image
              src="/Logo 2.jpg"
              alt="KIT Official Logo"
              width={28}
              height={34}
              className="h-auto w-6 object-contain"
            />
          </div>
          <div className="text-left">
            <p className="font-[var(--font-heading)] text-sm font-extrabold leading-tight text-[#00302A]">
              KIT HRMS
            </p>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
              Kirirom Institute of Technology
            </p>
          </div>
        </div>

        {linkState === "activated" ? (
          <div className="flex flex-col items-center text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-brand-accent)] text-[#00302A]">
              <svg
                className="h-6 w-6"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="m9 12 2 2 4-4" />
              </svg>
            </div>
            <h1 className="mt-4 font-[var(--font-heading)] text-xl font-bold text-[#00302A]">
              Account Activated
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-[var(--color-text-muted)]">
              Your HR Admin account (
              <strong className="font-semibold text-[var(--color-text-primary)]">
                sreynich.ly@kit.edu.kh
              </strong>
              ) is now active. Activation has been logged in the audit trail.
            </p>
            <Link
              href={HRMS_ROUTES.ADMIN_ACCOUNTS}
              className="mt-6 inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[var(--color-brand-primary)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-brand-primary-hover)]"
            >
              Go to Admin Console
            </Link>
          </div>
        ) : linkState === "expired" || linkState === "used" ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-xl border border-red-200 bg-[var(--color-status-danger-bg)] p-3.5">
              <div>
                <p className="text-xs font-bold text-[var(--color-status-danger)]">
                  {linkState === "expired" ? "Invitation Link Expired" : "Invitation Already Used"}
                </p>
                <p className="mt-0.5 font-mono text-[11px] text-red-700/80">
                  Token: {tokenParam}
                </p>
              </div>
              <StatusBadge status={linkState === "expired" ? "Expired" : "Deactivated"} />
            </div>

            <h1 className="font-[var(--font-heading)] text-lg font-bold text-[#00302A]">
              Activation Blocked (FR-ADM-004)
            </h1>
            <p className="text-xs leading-relaxed text-[var(--color-text-secondary)]">
              {linkState === "expired"
                ? "This 72-hour secure invitation link has expired. Request a fresh invitation from a Super Admin to complete activation."
                : "This invitation token has already been used to activate an administrator account."}
            </p>

            {linkState === "expired" ? (
              resendRequested ? (
                <div className="rounded-xl border border-emerald-200 bg-[var(--color-brand-tint)] p-3 text-xs font-medium text-[var(--color-brand-primary)]">
                  New invitation request sent to Super Admin. Check your KIT email once reissued.
                </div>
              ) : (
                <Button
                  type="button"
                  variant="primary"
                  className="w-full"
                  onClick={() => setResendRequested(true)}
                >
                  Request New Invitation Link
                </Button>
              )
            ) : null}

            <div className="flex items-center justify-between pt-2 text-xs">
              <button
                type="button"
                onClick={() => setLinkState("valid")}
                className="cursor-pointer font-semibold text-[var(--color-brand-primary)] hover:underline"
              >
                ← Compare Valid State
              </button>
              <Link
                href={PUBLIC_ROUTES.LOGIN}
                className="font-medium text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
              >
                Back to Login
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleActivate} className="space-y-4">
            {/* Valid Token Banner matching Figma */}
            <div className="rounded-xl border border-[#27E0B1] bg-[var(--color-brand-tint)] p-3.5">
              <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#00302A]">
                <span className="inline-flex items-center gap-1.5">
                  <svg
                    className="h-4 w-4 text-[var(--color-brand-primary)]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  >
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    <path d="m9 12 2 2 4-4" />
                  </svg>
                  Valid Invitation Token
                </span>
                <span className="font-mono text-[11px] font-semibold text-[var(--color-brand-primary)]">
                  47h 20m left
                </span>
              </div>
              <p className="mt-1.5 text-xs text-[#00302A]">
                Invited as <strong>HR Admin</strong> · sreynich.ly@kit.edu.kh
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-[var(--color-text-muted)]">
                Token: {tokenParam}
              </p>
            </div>

            <div>
              <h1 className="font-[var(--font-heading)] text-lg font-bold text-[#00302A]">
                Activate Admin Account
              </h1>
              <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                Set a strong password to complete secure onboarding (FR-ADM-004).
              </p>
            </div>

            <Input
              label="New Password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
            />
            <Input
              label="Confirm Password"
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your password"
              error={error ?? undefined}
            />

            <Button type="submit" variant="primary" className="w-full">
              Activate &amp; Sign In
            </Button>

            <div className="flex items-center justify-between pt-2 text-xs">
              <button
                type="button"
                onClick={() => setLinkState("expired")}
                className="cursor-pointer font-semibold text-[var(--color-brand-primary)] hover:underline"
              >
                Compare Expired State →
              </button>
              <Link
                href={PUBLIC_ROUTES.LOGIN}
                className="font-medium text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
              >
                Back to Login
              </Link>
            </div>
          </form>
        )}
      </div>

      {/* Bottom-right dark green toast matching Figma */}
      {showToast ? (
        <div
          role="status"
          className="fixed right-5 bottom-5 z-50 flex items-start gap-3 rounded-xl bg-[#00302A] px-4 py-3.5 text-white shadow-lg"
        >
          <span className="mt-0.5 text-[var(--color-brand-accent)]">
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
              <circle cx="12" cy="12" r="9" />
              <path d="m9 12 2 2 4-4" />
            </svg>
          </span>
          <div className="text-xs">
            <p className="font-semibold text-white">Admin account activated</p>
            <p className="mt-0.5 text-emerald-100/80">
              Sreynich Ly can now sign in with HR Admin scope.
            </p>
          </div>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setShowToast(false)}
            className="ml-2 cursor-pointer text-emerald-200/70 hover:text-white"
          >
            ✕
          </button>
        </div>
      ) : null}
    </div>
  );
}

function ActivateAccountContent() {
  const searchParams = useSearchParams();
  const stateParam = searchParams.get("state");
  const tokenParam = searchParams.get("token") ?? "KIT-INV-9X42-VALID";
  const initialState: ActivationUiState =
    stateParam === "expired" ? "expired" : stateParam === "used" ? "used" : "valid";

  return (
    <ActivateAccountForm
      key={`${initialState}-${tokenParam}`}
      initialState={initialState}
      tokenParam={tokenParam}
    />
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
