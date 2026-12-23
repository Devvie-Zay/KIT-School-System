"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/common/Button";
import { Input, Select } from "@/components/common/Input";
import { useAuth } from "@/lib/auth-context";
import { canAccessHrmsRoute, HRMS_ROUTES } from "@/lib/routes";
import type { HrmsRole } from "@/types/contracts";

const SSO_ROLE_REDIRECTS: { role: HrmsRole; label: string; destination: string }[] = [
  { role: "superAdmin", label: "Super Admin → Admin Hub", destination: HRMS_ROUTES.DASHBOARD },
  { role: "hrAdmin", label: "HR Admin → Employee Directory", destination: HRMS_ROUTES.EMPLOYEES },
  {
    role: "departmentHead",
    label: "Department Head → Lecturer Profiles",
    destination: HRMS_ROUTES.LECTURERS,
  },
  {
    role: "employee",
    label: "Employee → Self-Service / Restricted",
    destination: HRMS_ROUTES.ADMIN_ACCOUNTS,
  },
];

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
  const [selectedRole, setSelectedRole] = React.useState<HrmsRole>("superAdmin");
  const [error, setError] = React.useState<string | null>(null);

  const safeNext = getSafeNextPath(searchParams.get("next"));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid KIT university email.");
      return;
    }
    setError(null);
    signInAsRole(selectedRole);

    if (safeNext && canAccessHrmsRoute([selectedRole], safeNext)) {
      router.push(safeNext);
      return;
    }

    const mapped = SSO_ROLE_REDIRECTS.find((item) => item.role === selectedRole);
    router.push(mapped?.destination ?? HRMS_ROUTES.DASHBOARD);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--color-bg-canvas)] p-4">
      <div className="w-full max-w-md rounded-2xl border border-[var(--color-border-default)] bg-white p-8 shadow-xs">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex items-center gap-2.5">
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

          <h1 className="mt-2 font-[var(--font-heading)] text-xl font-bold text-[#00302A]">
            Sign in with University SSO
          </h1>
          <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-[var(--color-text-muted)]">
            Reuses existing KIT identity provider and redirects based on your assigned role (SRS
            §2.4).
          </p>
        </div>

        {safeNext ? (
          <p className="mb-4 rounded-xl bg-[var(--color-brand-tint)] px-3 py-2 text-center text-xs text-[var(--color-brand-primary)]">
            Continue to <span className="font-mono font-semibold">{safeNext}</span> after sign-in.
          </p>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="KIT University Email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@kit.edu.kh"
            error={error ?? undefined}
          />
          <Select
            label="Simulate Redirect Role"
            options={SSO_ROLE_REDIRECTS.map((r) => ({ value: r.role, label: r.label }))}
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value as HrmsRole)}
          />

          <Button type="submit" variant="primary" className="mt-2 w-full">
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
              <polyline points="10 17 15 12 10 7" />
              <line x1="15" y1="12" x2="3" y2="12" />
            </svg>
            Continue with KIT SSO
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
