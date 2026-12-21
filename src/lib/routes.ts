import type { HrmsRole } from "@/types/contracts";

export const PUBLIC_ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  ACTIVATE: "/activate",
} as const;

export const HRMS_ROUTES = {
  DASHBOARD: "/dashboard",
  // Person 2 — Admin, People & Setup
  ADMIN_ACCOUNTS: "/admin/accounts",
  EMPLOYEES: "/employees",
  ORGANIZATION: "/organization",
  LECTURERS: "/lecturers",
  HR_SETTINGS: "/settings/hr",
  WORK_SCHEDULES: "/settings/schedules",
  // Person 3 — Workflows, Lifecycle & Reports
  ESS: "/ess",
  LEAVE: "/leave",
  ATTENDANCE: "/attendance",
  CONTRACTS: "/contracts",
  OFFBOARDING: "/offboarding",
  REPORTS: "/reports",
  AUDIT_LOG: "/audit-log",
} as const;

export interface NavItemConfig {
  label: string;
  href: string;
  section: "Overview" | "Admin & People" | "Organization & Setup" | "Workflows & Reports";
  allowedRoles: HrmsRole[];
  icon:
    | "dashboard"
    | "shield"
    | "users"
    | "building"
    | "academic"
    | "sliders"
    | "calendar"
    | "clock"
    | "file";
}

export const HRMS_NAV_ITEMS: NavItemConfig[] = [
  {
    label: "Dashboard",
    href: HRMS_ROUTES.DASHBOARD,
    section: "Overview",
    allowedRoles: [
      "superAdmin",
      "admin",
      "hrAdmin",
      "departmentHead",
      "employee",
      "lecturer",
      "payrollOfficer",
    ],
    icon: "dashboard",
  },
  // Person 2 Modules
  {
    label: "Admin Accounts",
    href: HRMS_ROUTES.ADMIN_ACCOUNTS,
    section: "Admin & People",
    allowedRoles: ["superAdmin"],
    icon: "shield",
  },
  {
    label: "Employee Directory",
    href: HRMS_ROUTES.EMPLOYEES,
    section: "Admin & People",
    allowedRoles: ["superAdmin", "admin", "hrAdmin", "departmentHead"],
    icon: "users",
  },
  {
    label: "Lecturer Profiles",
    href: HRMS_ROUTES.LECTURERS,
    section: "Admin & People",
    allowedRoles: ["superAdmin", "admin", "hrAdmin", "departmentHead", "lecturer"],
    icon: "academic",
  },
  {
    label: "Organization & Depts",
    href: HRMS_ROUTES.ORGANIZATION,
    section: "Organization & Setup",
    allowedRoles: ["superAdmin", "admin", "hrAdmin"],
    icon: "building",
  },
  {
    label: "HR Settings",
    href: HRMS_ROUTES.HR_SETTINGS,
    section: "Organization & Setup",
    allowedRoles: ["superAdmin", "hrAdmin"],
    icon: "sliders",
  },
  {
    label: "Schedules & Holidays",
    href: HRMS_ROUTES.WORK_SCHEDULES,
    section: "Organization & Setup",
    allowedRoles: ["superAdmin", "hrAdmin"],
    icon: "calendar",
  },
  // Person 3 Modules (navigation links ready for seamless team integration)
  {
    label: "Leave Management",
    href: HRMS_ROUTES.LEAVE,
    section: "Workflows & Reports",
    allowedRoles: ["hrAdmin", "departmentHead", "employee", "lecturer"],
    icon: "calendar",
  },
  {
    label: "Attendance",
    href: HRMS_ROUTES.ATTENDANCE,
    section: "Workflows & Reports",
    allowedRoles: ["hrAdmin", "departmentHead", "employee", "lecturer"],
    icon: "clock",
  },
  {
    label: "Audit Log",
    href: HRMS_ROUTES.AUDIT_LOG,
    section: "Workflows & Reports",
    allowedRoles: ["superAdmin", "hrAdmin"],
    icon: "file",
  },
];

export const ROLE_DEFAULT_ROUTE: Record<HrmsRole, string> = {
  superAdmin: HRMS_ROUTES.ADMIN_ACCOUNTS,
  admin: HRMS_ROUTES.DASHBOARD,
  hrAdmin: HRMS_ROUTES.EMPLOYEES,
  departmentHead: HRMS_ROUTES.DASHBOARD,
  employee: HRMS_ROUTES.DASHBOARD,
  lecturer: HRMS_ROUTES.DASHBOARD,
  payrollOfficer: HRMS_ROUTES.DASHBOARD,
};

export function getDefaultRouteForRoles(roles: HrmsRole[]): string {
  if (roles.includes("superAdmin")) return ROLE_DEFAULT_ROUTE.superAdmin;
  if (roles.includes("hrAdmin")) return ROLE_DEFAULT_ROUTE.hrAdmin;
  const primaryRole = roles[0] ?? "employee";
  return ROLE_DEFAULT_ROUTE[primaryRole];
}

export function hasAnyRole(userRoles: HrmsRole[], allowedRoles: HrmsRole[]): boolean {
  return userRoles.some((r) => allowedRoles.includes(r));
}

export function canAccessHrmsRoute(userRoles: HrmsRole[], pathname: string): boolean {
  // FR-ADM-007: Admin Management is strictly Super Admin only
  if (pathname.startsWith(HRMS_ROUTES.ADMIN_ACCOUNTS)) {
    return userRoles.includes("superAdmin");
  }
  const matched = HRMS_NAV_ITEMS.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
  );
  if (!matched) return true;
  return hasAnyRole(userRoles, matched.allowedRoles);
}
