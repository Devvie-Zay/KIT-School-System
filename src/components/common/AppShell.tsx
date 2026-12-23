"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ROLE_LABELS, useAuth } from "@/lib/auth-context";
import {
  HRMS_NAV_ITEMS,
  hasAnyRole,
  PUBLIC_ROUTES,
  type NavItemConfig,
} from "@/lib/routes";
import type { HrmsRole } from "@/types/contracts";

function NavIcon({ icon }: { icon: NavItemConfig["icon"] }) {
  const cls = "h-4 w-4 shrink-0";
  switch (icon) {
    case "dashboard":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case "shield":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    case "users":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case "academic":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
          <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
          <path d="M6 12v5c3 3 9 3 12 0v-5" />
        </svg>
      );
    case "building":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
          <rect x="4" y="2" width="16" height="20" rx="2" />
          <path d="M9 22v-4h6v4M8 6h.01M16 6h.01M8 10h.01M16 10h.01M8 14h.01M16 14h.01" />
        </svg>
      );
    case "sliders":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
          <line x1="4" y1="21" x2="4" y2="14" />
          <line x1="4" y1="10" x2="4" y2="3" />
          <line x1="12" y1="21" x2="12" y2="12" />
          <line x1="12" y1="8" x2="12" y2="3" />
          <line x1="20" y1="21" x2="20" y2="16" />
          <line x1="20" y1="12" x2="20" y2="3" />
          <line x1="2" y1="14" x2="6" y2="14" />
          <line x1="10" y1="8" x2="14" y2="8" />
          <line x1="18" y1="16" x2="22" y2="16" />
        </svg>
      );
    case "calendar":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      );
    case "clock":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      );
    default:
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
        </svg>
      );
  }
}

function getInitials(name: string): string {
  return name
    .replace(/^(Dr\.|Prof\.)\s+/i, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, signInAsRole, signOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const [isRoleMenuOpen, setIsRoleMenuOpen] = React.useState(false);
  const [isNotifOpen, setIsNotifOpen] = React.useState(false);
  const [globalSearch, setGlobalSearch] = React.useState("");
  const searchInputRef = React.useRef<HTMLInputElement>(null);
  const roleMenuRef = React.useRef<HTMLDivElement>(null);
  const notifMenuRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsMobileMenuOpen(false);
        setIsRoleMenuOpen(false);
        setIsNotifOpen(false);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (roleMenuRef.current && !roleMenuRef.current.contains(e.target as Node)) {
        setIsRoleMenuOpen(false);
      }
      if (notifMenuRef.current && !notifMenuRef.current.contains(e.target as Node)) {
        setIsNotifOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const activeNavItem = React.useMemo(
    () =>
      HRMS_NAV_ITEMS.find(
        (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
      ),
    [pathname]
  );

  const visibleItems = React.useMemo(() => {
    if (!user) return [];
    return HRMS_NAV_ITEMS.filter((item) => hasAnyRole(user.roles, item.allowedRoles));
  }, [user]);

  const sections = React.useMemo(() => {
    const map = new Map<string, NavItemConfig[]>();
    for (const item of visibleItems) {
      const list = map.get(item.section) ?? [];
      list.push(item);
      map.set(item.section, list);
    }
    return Array.from(map.entries());
  }, [visibleItems]);

  const currentRole: HrmsRole = user?.roles[0] ?? "employee";

  const handleSignOut = () => {
    signOut();
    router.push(PUBLIC_ROUTES.LOGIN);
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col border-r border-[var(--color-border-default)] bg-white text-[var(--color-text-primary)]">
      {/* Brand Header matching Figma */}
      <div className="flex h-16 items-center gap-3 border-b border-[var(--color-border-default)] px-5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[var(--color-border-default)] bg-white p-1">
          <Image
            src="/Logo 2.jpg"
            alt="KIT Official Logo"
            width={28}
            height={34}
            className="h-auto w-6 object-contain"
          />
        </div>
        <div className="min-w-0">
          <p className="truncate font-[var(--font-heading)] text-sm font-bold tracking-tight text-[var(--color-text-primary)]">
            KIT HRMS
          </p>
          <p className="truncate text-[10px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
            Admin &amp; People
          </p>
        </div>
      </div>

      {/* Navigation Sections */}
      <nav aria-label="Primary HRMS navigation" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {sections.map(([sectionTitle, items]) => (
          <div key={sectionTitle}>
            <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
              {sectionTitle}
            </p>
            <ul className="space-y-1">
              {items.map((item) => {
                const isActive =
                  pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={[
                        "flex min-h-[40px] items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-sm transition-colors duration-150",
                        isActive
                          ? "bg-[var(--color-brand-accent)] font-semibold text-[#043B2C] shadow-xs"
                          : "font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text-primary)]",
                      ].join(" ")}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <NavIcon icon={item.icon} />
                        <span className="truncate">{item.label}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}

        {/* Quick Flow States matching Figma sidebar */}
        <div>
          <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
            Flow States
          </p>
          <ul className="space-y-1">
            <li>
              <Link
                href={`${PUBLIC_ROUTES.ACTIVATE}?state=valid`}
                className="flex min-h-[38px] items-center gap-2.5 rounded-xl px-3 py-1.5 text-sm font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text-primary)]"
              >
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span>Activation (Valid)</span>
              </Link>
            </li>
            <li>
              <Link
                href={`${PUBLIC_ROUTES.ACTIVATE}?state=expired`}
                className="flex min-h-[38px] items-center gap-2.5 rounded-xl px-3 py-1.5 text-sm font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text-primary)]"
              >
                <span className="h-2 w-2 rounded-full bg-amber-500" />
                <span>Activation (Expired)</span>
              </Link>
            </li>
            <li>
              <Link
                href={PUBLIC_ROUTES.LOGIN}
                className="flex min-h-[38px] items-center gap-2.5 rounded-xl px-3 py-1.5 text-sm font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text-primary)]"
              >
                <span className="h-2 w-2 rounded-full bg-slate-400" />
                <span>SSO Login Redirect</span>
              </Link>
            </li>
          </ul>
        </div>
      </nav>

      {/* Bottom User Card */}
      {user ? (
        <div className="border-t border-[var(--color-border-default)] p-3">
          <div className="flex items-center gap-3 rounded-xl border border-[var(--color-border-default)] bg-[var(--color-bg-canvas)] px-3 py-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--color-brand-subtle)] text-xs font-bold text-[var(--color-brand-primary)]">
              {getInitials(user.fullName)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-[var(--color-text-primary)]">
                {user.fullName}
              </p>
              <p className="truncate text-[11px] text-[var(--color-text-muted)]">
                {ROLE_LABELS[currentRole]}
              </p>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              title="Sign Out"
              aria-label="Sign Out"
              className="cursor-pointer rounded-md p-1.5 text-[var(--color-text-muted)] hover:bg-white hover:text-[var(--color-status-danger)]"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[var(--color-bg-canvas)] text-[var(--color-text-primary)]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{renderSidebarContent()}</aside>

      {/* Mobile Drawer */}
      {isMobileMenuOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={() => setIsMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[80vw] shadow-xl">
            {renderSidebarContent()}
          </aside>
        </div>
      ) : null}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[var(--color-border-default)] bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Toggle navigation menu"
              onClick={() => setIsMobileMenuOpen((v) => !v)}
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-[var(--color-border-default)] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-muted)] lg:hidden"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
            <nav aria-label="Breadcrumb" className="text-xs font-medium text-[var(--color-text-muted)]">
              <span>KIT HRMS</span>
              {activeNavItem ? (
                <>
                  <span className="mx-1.5 text-slate-300">&gt;</span>
                  <span className="hidden sm:inline">{activeNavItem.section}</span>
                  <span className="mx-1.5 hidden text-slate-300 sm:inline">&gt;</span>
                  <strong className="font-semibold text-[var(--color-text-primary)]">
                    {activeNavItem.label}
                  </strong>
                </>
              ) : null}
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Global Search Bar matching Figma */}
            <div className="hidden h-9 w-64 items-center gap-2 rounded-full border border-[var(--color-border-default)] bg-[var(--color-bg-canvas)] px-3 transition-colors focus-within:border-[var(--color-brand-primary)] focus-within:bg-white md:flex">
              <svg
                className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-muted)]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                ref={searchInputRef}
                type="search"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search staff, IDs..."
                aria-label="Search staff and IDs"
                className="w-full bg-transparent text-xs text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none"
              />
              <kbd className="shrink-0 rounded-md border border-[var(--color-border-default)] bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium text-[var(--color-text-muted)]">
                ⌘K
              </kbd>
            </div>

            {/* Custom Styled VIEW AS Role Dropdown */}
            <div ref={roleMenuRef} className="relative">
              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={isRoleMenuOpen}
                onClick={() => {
                  setIsRoleMenuOpen((v) => !v);
                  setIsNotifOpen(false);
                }}
                className="flex h-9 cursor-pointer items-center gap-2 rounded-full border border-[var(--color-border-default)] bg-[var(--color-bg-canvas)] px-3.5 text-xs transition-colors hover:border-[var(--color-border-strong)] hover:bg-white"
              >
                <span className="hidden text-[10px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)] sm:inline">
                  View As
                </span>
                <span className="font-semibold text-[#00302A]">{ROLE_LABELS[currentRole]}</span>
                <svg
                  className={[
                    "h-3.5 w-3.5 text-[#00302A] transition-transform duration-150",
                    isRoleMenuOpen ? "rotate-180" : "",
                  ].join(" ")}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              {isRoleMenuOpen ? (
                <div
                  role="listbox"
                  aria-label="Select demo role"
                  className="absolute right-0 mt-2 w-56 rounded-2xl border border-[var(--color-border-default)] bg-white p-1.5 shadow-lg"
                >
                  <p className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                    Switch Role Preview
                  </p>
                  {(Object.keys(ROLE_LABELS) as HrmsRole[]).map((role) => {
                    const selected = role === currentRole;
                    return (
                      <button
                        key={role}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onClick={() => {
                          signInAsRole(role);
                          setIsRoleMenuOpen(false);
                        }}
                        className={[
                          "flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs transition-colors",
                          selected
                            ? "bg-[var(--color-brand-tint)] font-semibold text-[#00302A]"
                            : "font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text-primary)]",
                        ].join(" ")}
                      >
                        <span>{ROLE_LABELS[role]}</span>
                        {selected ? (
                          <svg
                            className="h-3.5 w-3.5 text-[var(--color-brand-primary)]"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.8"
                          >
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>

            {/* Notification Bell with Mint Unread Dot */}
            <div ref={notifMenuRef} className="relative">
              <button
                type="button"
                aria-label="Notifications"
                aria-expanded={isNotifOpen}
                onClick={() => {
                  setIsNotifOpen((v) => !v);
                  setIsRoleMenuOpen(false);
                }}
                className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[var(--color-border-default)] bg-[var(--color-bg-canvas)] text-[#00302A] transition-colors hover:border-[var(--color-border-strong)] hover:bg-white"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                >
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
                <span
                  aria-hidden="true"
                  className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[var(--color-brand-accent)] ring-2 ring-white"
                />
              </button>

              {isNotifOpen ? (
                <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-[var(--color-border-default)] bg-white p-3 shadow-lg">
                  <div className="mb-2 flex items-center justify-between px-1">
                    <p className="text-xs font-bold text-[#00302A]">Notifications</p>
                    <span className="rounded-full bg-[var(--color-brand-tint)] px-2 py-0.5 text-[10px] font-semibold text-[var(--color-brand-primary)]">
                      2 unread
                    </span>
                  </div>
                  <div className="space-y-1.5 text-xs">
                    <div className="rounded-xl bg-[var(--color-bg-canvas)] p-2.5">
                      <p className="font-semibold text-[var(--color-text-primary)]">
                        Sreynich Ly · Pending Invite
                      </p>
                      <p className="mt-0.5 text-[11px] text-[var(--color-text-muted)]">
                        72-hour activation link awaiting confirmation.
                      </p>
                    </div>
                    <div className="rounded-xl bg-[var(--color-bg-canvas)] p-2.5">
                      <p className="font-semibold text-[var(--color-text-primary)]">
                        Kenji Takahashi · Link Expired
                      </p>
                      <p className="mt-0.5 text-[11px] text-[var(--color-text-muted)]">
                        Payroll Officer invite expired and requires resend.
                      </p>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
