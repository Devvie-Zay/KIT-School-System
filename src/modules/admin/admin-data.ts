import type { HrmsRole, RecordStatus } from "@/types/contracts";

export interface AdminDirectoryRecord {
  adminId: string;
  fullName: string;
  email: string;
  role: HrmsRole;
  roleLabel: string;
  scope: string;
  permissions: string[];
  status: Extract<RecordStatus, "Active" | "Pending" | "Expired" | "Deactivated">;
  lastActiveOrExpiry: string;
  isExpiryHighlight?: boolean;
  invitationToken?: string;
}

export const MODULE_PERMISSIONS = [
  "Admin Mgmt",
  "RBAC Policy",
  "Audit Logs",
  "Employees",
  "Lecturers",
  "Organization",
  "HR Settings",
  "Schedules",
  "Document Vault",
  "Leave Approvals",
  "Compensation",
  "HR Reports",
] as const;

export const ORGANIZATIONAL_SCOPES = [
  "University-Wide HR",
  "All Faculties & System",
  "Academic Staff Records",
  "Dept. of Software Engineering",
  "Dept. of Tourism Mgmt",
  "Finance & Payroll",
] as const;

export const INITIAL_ADMIN_ACCOUNTS: AdminDirectoryRecord[] = [
  {
    adminId: "adm-001",
    fullName: "Dr. Sokha Chan",
    email: "sokha.chan@kit.edu.kh",
    role: "superAdmin",
    roleLabel: "Super Admin",
    scope: "All Faculties & System",
    permissions: ["Admin Mgmt", "RBAC Policy", "Audit Logs", "Employees", "HR Settings"],
    status: "Active",
    lastActiveOrExpiry: "2 mins ago",
  },
  {
    adminId: "adm-002",
    fullName: "Malis Kem",
    email: "malis.kem@kit.edu.kh",
    role: "hrAdmin",
    roleLabel: "HR Admin",
    scope: "University-Wide HR",
    permissions: ["Employees", "Lecturers", "Organization", "HR Settings", "Schedules"],
    status: "Active",
    lastActiveOrExpiry: "18 mins ago",
  },
  {
    adminId: "adm-003",
    fullName: "Rithy Pich",
    email: "rithy.pich@kit.edu.kh",
    role: "departmentHead",
    roleLabel: "Department Head",
    scope: "Dept. of Software Engineering",
    permissions: ["Dept Employees", "Lecturer Workload", "Leave Approvals"],
    status: "Active",
    lastActiveOrExpiry: "3 hours ago",
  },
  {
    adminId: "adm-004",
    fullName: "Sreynich Ly",
    email: "sreynich.ly@kit.edu.kh",
    role: "hrAdmin",
    roleLabel: "HR Admin",
    scope: "Academic Staff Records",
    permissions: ["Employees", "Lecturers", "Document Vault"],
    status: "Pending",
    lastActiveOrExpiry: "Never signed in · Expires 2026-04-17 14:30",
    invitationToken: "KIT-INV-SL-72H",
  },
  {
    adminId: "adm-005",
    fullName: "Kenji Takahashi",
    email: "k.takahashi@kit.edu.kh",
    role: "payrollOfficer",
    roleLabel: "Payroll Officer",
    scope: "Finance & Payroll",
    permissions: ["Compensation", "Contracts", "HR Reports"],
    status: "Expired",
    lastActiveOrExpiry: "Never signed in · Expires 2026-03-31 09:00",
    isExpiryHighlight: true,
    invitationToken: "KIT-INV-KT-EXP",
  },
  {
    adminId: "adm-006",
    fullName: "Vannak Noun",
    email: "vannak.noun@kit.edu.kh",
    role: "departmentHead",
    roleLabel: "Department Head",
    scope: "Dept. of Tourism Mgmt",
    permissions: ["Dept Employees", "Schedules"],
    status: "Deactivated",
    lastActiveOrExpiry: "42 days ago",
  },
];

export interface RbacMatrixRow {
  capability: string;
  superAdmin: boolean;
  hrAdmin: boolean;
  deptHead: boolean;
  payroll: boolean;
  employee: boolean;
}

export const RBAC_MATRIX_ROWS: RbacMatrixRow[] = [
  {
    capability: "Admin Management (Invite / Activate / Roles)",
    superAdmin: true,
    hrAdmin: false,
    deptHead: false,
    payroll: false,
    employee: false,
  },
  {
    capability: "System RBAC & Audit Logs",
    superAdmin: true,
    hrAdmin: false,
    deptHead: false,
    payroll: false,
    employee: false,
  },
  {
    capability: "Employee Directory (All University)",
    superAdmin: true,
    hrAdmin: true,
    deptHead: false,
    payroll: false,
    employee: false,
  },
  {
    capability: "Department Employee View (Scoped)",
    superAdmin: true,
    hrAdmin: true,
    deptHead: true,
    payroll: false,
    employee: false,
  },
  {
    capability: "Lecturer Profiles & Workload",
    superAdmin: true,
    hrAdmin: true,
    deptHead: true,
    payroll: false,
    employee: false,
  },
  {
    capability: "Organization & Positions Setup",
    superAdmin: true,
    hrAdmin: true,
    deptHead: false,
    payroll: false,
    employee: false,
  },
  {
    capability: "HR Settings & Leave Policies",
    superAdmin: true,
    hrAdmin: true,
    deptHead: false,
    payroll: false,
    employee: false,
  },
  {
    capability: "Work Schedules & Public Holidays",
    superAdmin: true,
    hrAdmin: true,
    deptHead: false,
    payroll: false,
    employee: false,
  },
  {
    capability: "Compensation & Payroll Exports",
    superAdmin: false,
    hrAdmin: false,
    deptHead: false,
    payroll: true,
    employee: false,
  },
  {
    capability: "Self-Service (Own Profile / Leave)",
    superAdmin: true,
    hrAdmin: true,
    deptHead: true,
    payroll: true,
    employee: true,
  },
];
