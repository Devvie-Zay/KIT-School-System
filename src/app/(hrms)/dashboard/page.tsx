"use client";

import Link from "next/link";
import { StatusBadge } from "@/components/common";
import { ROLE_LABELS, useAuth } from "@/lib/auth-context";
import { HRMS_ROUTES } from "@/lib/routes";

const CORE_MODULES = [
  {
    title: "Admin Management",
    description:
      "Create/invite admins, assign RBAC roles, preview valid & expired activation links.",
    meta: "3 active",
    href: HRMS_ROUTES.ADMIN_ACCOUNTS,
  },
  {
    title: "Employee Directory",
    description:
      "Search & filter profiles, link KIT SSO accounts, upload documents, archive staff.",
    meta: "10 records",
    href: HRMS_ROUTES.EMPLOYEES,
  },
  {
    title: "Lecturer Profiles",
    description:
      "Academic ranks, qualifications, linked academic IDs, and teaching workload caps.",
    meta: "6 faculty",
    href: HRMS_ROUTES.LECTURERS,
  },
  {
    title: "Organization Setup",
    description:
      "Manage faculties, departments, job positions, and reporting hierarchy chart.",
    meta: "4 faculties · 9 depts",
    href: HRMS_ROUTES.ORGANIZATION,
  },
  {
    title: "HR Settings",
    description:
      "Configure employment types, leave policies, entitlements, and approval chains.",
    meta: "Audited rules",
    href: HRMS_ROUTES.HR_SETTINGS,
  },
  {
    title: "Schedules & Holidays",
    description:
      "Define work shifts, grace periods, official public holidays, and closures.",
    meta: "9 dates",
    href: HRMS_ROUTES.WORK_SCHEDULES,
  },
];

const FACULTY_HEADCOUNT = [
  { code: "FCSE", name: "Faculty of Computer Science & Engineering", count: 55, pct: "88%" },
  { code: "FTH", name: "Faculty of Tourism & Hospitality", count: 33, pct: "54%" },
  { code: "FAD", name: "Faculty of Architecture & Design", count: 16, pct: "28%" },
  { code: "ADM", name: "Administrative Divisions", count: 27, pct: "44%" },
];

const UPCOMING_HOLIDAYS = [
  { date: "2026-01-01", name: "International New Year's Day", type: "Public Holiday" },
  { date: "2026-01-07", name: "Victory Over Genocide Day", type: "Public Holiday" },
  { date: "2026-04-14", name: "Khmer New Year (Chaul Chnam Thmey)", type: "Public Holiday" },
  { date: "2026-05-01", name: "International Labor Day", type: "Public Holiday" },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const primaryRole = user?.roles[0] ?? "employee";

  return (
    <div className="space-y-6">
      {/* Header matching Figma Admin Hub */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-[var(--color-brand-tint)] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-brand-primary)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-brand-accent)]" />
            KIT HRMS · {ROLE_LABELS[primaryRole]}
          </span>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">
            KIT University HRMS Control Center
          </h1>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            Centralized foundation for administrator access, employee records, academic staff
            profiles, institutional structure, and HR policy setup.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={HRMS_ROUTES.ADMIN_ACCOUNTS}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[var(--color-border-strong)] bg-white px-4 text-sm font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-bg-muted)]"
          >
            + Invite Admin
          </Link>
          <Link
            href={HRMS_ROUTES.EMPLOYEES}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[var(--color-brand-primary)] px-4 text-sm font-semibold text-white hover:bg-[var(--color-brand-primary-hover)]"
          >
            Open Directory
          </Link>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl bg-[var(--color-brand-primary)] p-5 text-white shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-100/80">
            Total Staff Records
          </p>
          <p className="mt-2 text-3xl font-bold">10</p>
          <p className="mt-2 text-xs text-emerald-100/85">
            <span className="mr-1.5 rounded-md bg-[var(--color-brand-accent)] px-1.5 py-0.5 font-semibold text-[#043B2C]">
              7 active
            </span>
            7 SSO linked
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--color-border-default)] bg-white p-5 shadow-xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
            Admin Accounts
          </p>
          <p className="mt-2 text-3xl font-bold text-[var(--color-text-primary)]">6</p>
          <p className="mt-2 text-xs text-[var(--color-text-muted)]">
            <span className="mr-1.5 rounded-md bg-[var(--color-brand-tint)] px-1.5 py-0.5 font-semibold text-[var(--color-brand-primary)]">
              2 attention
            </span>
            RBAC enforced
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--color-border-default)] bg-white p-5 shadow-xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
            Academic Lecturers
          </p>
          <p className="mt-2 text-3xl font-bold text-[var(--color-text-primary)]">6</p>
          <p className="mt-2 text-xs text-[var(--color-text-muted)]">
            <span className="mr-1.5 rounded-md bg-[var(--color-status-warning-bg)] px-1.5 py-0.5 font-semibold text-[var(--color-status-warning)]">
              1 overload
            </span>
            Synced with Academic ID
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--color-border-default)] bg-white p-5 shadow-xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
            Org Structure
          </p>
          <p className="mt-2 text-3xl font-bold text-[var(--color-text-primary)]">4 / 9</p>
          <p className="mt-2 text-xs text-[var(--color-text-muted)]">
            <span className="mr-1.5 rounded-md bg-[var(--color-brand-tint)] px-1.5 py-0.5 font-semibold text-[var(--color-brand-primary)]">
              Active
            </span>
            Faculties / Departments
          </p>
        </div>
      </section>

      {/* Core Setup Modules Grid */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-[var(--color-text-primary)]">
          Core Setup Modules
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CORE_MODULES.map((mod) => (
            <Link
              key={mod.title}
              href={mod.href}
              className="group flex flex-col justify-between rounded-2xl border border-[var(--color-border-default)] bg-white p-5 shadow-xs transition-colors hover:border-[var(--color-brand-primary)]"
            >
              <div>
                <h3 className="text-base font-bold text-[var(--color-text-primary)] group-hover:text-[var(--color-brand-primary)]">
                  {mod.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-text-muted)]">
                  {mod.description}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-[var(--color-border-default)] pt-3 text-xs">
                <span className="font-semibold text-[var(--color-text-primary)]">{mod.meta}</span>
                <span className="font-medium text-[var(--color-text-muted)] group-hover:text-[var(--color-brand-primary)]">
                  Open module →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Headcount & Setup Attention Split */}
      <section className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-[var(--color-border-default)] bg-white p-5 shadow-xs lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[var(--color-text-primary)]">
                Headcount by Faculty
              </h2>
              <p className="text-xs text-[var(--color-text-muted)]">
                Active faculty &amp; administrative division staffing
              </p>
            </div>
            <Link
              href={HRMS_ROUTES.ORGANIZATION}
              className="text-xs font-semibold text-[var(--color-brand-primary)] hover:underline"
            >
              Manage Org
            </Link>
          </div>
          <div className="mt-5 space-y-4">
            {FACULTY_HEADCOUNT.map((item) => (
              <div key={item.code}>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--color-text-primary)]">
                    <span className="mr-2 rounded bg-[var(--color-brand-tint)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--color-brand-primary)]">
                      {item.code}
                    </span>
                    {item.name}
                  </span>
                  <span className="font-semibold text-[var(--color-text-secondary)]">
                    {item.count} staff
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--color-bg-muted)]">
                  <div
                    className="h-full rounded-full bg-[var(--color-brand-primary)]"
                    style={{ width: item.pct }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--color-border-default)] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[var(--color-text-primary)]">
              Setup Attention
            </h2>
            <StatusBadge status="Pending" />
          </div>
          <div className="mt-4 space-y-3">
            <Link
              href={HRMS_ROUTES.ADMIN_ACCOUNTS}
              className="flex items-center justify-between rounded-xl border border-[var(--color-border-default)] bg-[var(--color-bg-canvas)] p-3 hover:border-[var(--color-brand-primary)]"
            >
              <div>
                <p className="text-xs font-semibold text-[var(--color-text-primary)]">Sreynich Ly</p>
                <p className="text-[11px] text-[var(--color-text-muted)]">HR Admin · Invite</p>
              </div>
              <StatusBadge status="Pending" />
            </Link>
            <Link
              href={HRMS_ROUTES.ADMIN_ACCOUNTS}
              className="flex items-center justify-between rounded-xl border border-[var(--color-border-default)] bg-[var(--color-bg-canvas)] p-3 hover:border-[var(--color-brand-primary)]"
            >
              <div>
                <p className="text-xs font-semibold text-[var(--color-text-primary)]">
                  Kenji Takahashi
                </p>
                <p className="text-[11px] text-[var(--color-text-muted)]">
                  Payroll Officer · Invite
                </p>
              </div>
              <StatusBadge status="Expired" />
            </Link>
            <div className="rounded-xl border border-amber-200 bg-[var(--color-status-warning-bg)]/50 p-3 text-xs">
              <p className="font-semibold text-[var(--color-text-primary)]">Prof. Hiroshi Sato</p>
              <p className="text-[11px] text-[var(--color-status-warning)]">
                Teaching load 16/14 hrs/wk
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Upcoming Holidays */}
      <section className="rounded-2xl border border-[var(--color-border-default)] bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[var(--color-text-primary)]">
              Upcoming Institutional Holidays &amp; Closures
            </h2>
            <p className="text-xs text-[var(--color-text-muted)]">
              Automatically excluded from attendance &amp; leave duration calculations (FR-SCH-003)
            </p>
          </div>
          <Link
            href={HRMS_ROUTES.WORK_SCHEDULES}
            className="rounded-lg border border-[var(--color-border-default)] px-3 py-1.5 text-xs font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-bg-muted)]"
          >
            Full Calendar
          </Link>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {UPCOMING_HOLIDAYS.map((h) => (
            <div
              key={h.date}
              className="rounded-xl border border-[var(--color-border-default)] bg-[var(--color-bg-canvas)] p-3.5"
            >
              <p className="font-mono text-xs font-semibold text-[var(--color-brand-primary)]">
                {h.date}
              </p>
              <p className="mt-1 text-xs font-semibold text-[var(--color-text-primary)]">
                {h.name}
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--color-text-muted)]">{h.type}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
