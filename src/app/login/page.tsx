"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/common/Button";
import { Input, Select } from "@/components/common/Input";
import { ROLE_LABELS, useAuth } from "@/lib/auth-context";
import { canAccessHrmsRoute, getDefaultRouteForRoles } from "@/lib/routes";
import type { HrmsRole } from "@/types/contracts";

const ROLE_OPTIONS = (Object.keys(ROLE_LABELS) as HrmsRole[]).map((role) => ({
  value: role,
  label: ROLE_LABELS[role],
}));

function getSafeNextPath(rawNext: string | null): string | null {
  if (!rawNext || !rawNext.startsWith("/") || rawNext.startsWith("//")) {
    return null;
  }
  return rawNext;
}

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { signInAsRole } = useAuth();
  const [email, setEmail] = React.useState("sokha.chan@kit.edu.kh");
  const [password, setPassword] = React.useState("••••••••");
  const [selectedRole, setSelectedRole] = React.useState<HrmsRole>("superAdmin");
  const [error, setError] = React.useState<string | null>(null);

  const safeNext = getSafeNextPath(searchParams.get("next"));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError("Please enter your KIT university email and password.");
      return;
    }
    setError(null);
    signInAsRole(selectedRole);

    if (safeNext && canAccessHrmsRoute([selectedRole], safeNext)) {
      router.push(safeNext);
    } else {
      router.push(getDefaultRouteForRoles([selectedRole]));
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--color-bg-canvas)] p-4">
      <div className="w-full max-w-md rounded-[var(--radius-lg)] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)] p-8 shadow-sm">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--color-border-default)] bg-white p-1.5">
            <Image
              src="/Logo 2.jpg"
              alt="KIT Official Logo"
              width={36}
              height={42}
              className="h-auto w-8 object-contain"
            />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[var(--color-text-primary)]">
              KIT HRMS Sign In
            </h1>
            <p className="text-xs text-[var(--color-text-muted)]">
              University Identity &amp; Role-Based Redirect
            </p>
          </div>
        </div>

        {safeNext ? (
          <p className="mb-4 rounded-[var(--radius-md)] bg-[var(--color-brand-tint)] px-3 py-2 text-xs text-[var(--color-brand-primary)]">
            Sign in to continue to <span className="font-mono font-semibold">{safeNext}</span>.
          </p>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="University Email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@kit.edu.kh"
          />
          <Input
            label="Password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Select
            label="Dev Role Preview (before SSO integration)"
            options={ROLE_OPTIONS}
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value as HrmsRole)}
            helperText="Redirects automatically based on the selected HRMS role."
          />

          {error ? (
            <p role="alert" className="text-xs font-medium text-[var(--color-status-danger)]">
              {error}
            </p>
          ) : null}

          <Button type="submit" variant="primary" className="w-full">
            Sign In to HRMS
          </Button>
        </form>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <React.Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-sm text-[var(--color-text-muted)]">
          Loading sign-in...
        </div>
      }
    >
      <LoginFormContent />
    </React.Suspense>
  );
}
