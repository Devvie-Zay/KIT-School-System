"use client";

import * as React from "react";
import Link from "next/link";
import {
  Button,
  DataTable,
  RoleGuard,
  StatusBadge,
  type DataTableColumn,
} from "@/components/common";
import { useAuth } from "@/lib/auth-context";
import { HRMS_ROUTES } from "@/lib/routes";
import { AddEmployeeModal } from "@/modules/employees/AddEmployeeModal";
import { ArchiveEmployeeModal } from "@/modules/employees/ArchiveEmployeeModal";
import { EmployeeQuickDrawer } from "@/modules/employees/EmployeeQuickDrawer";
import {
  EMPLOYEE_STATUS_OPTIONS,
  EMPLOYMENT_TYPE_OPTIONS,
  getEmployeeInitials,
  type EmployeeDirectoryRecord,
  type UniversityUserAccount,
} from "@/modules/employees/employee-data";
import { useEmployeeDirectory } from "@/modules/employees/employee-store";
import {
  createEmployeeApi,
  deleteEmployeeDocumentApi,
  EmployeeApiError,
  fetchEmployees,
  getEmployeeApiMode,
  linkEmployeeSsoApi,
  unlinkEmployeeSsoApi,
  updateEmployeeStatusApi,
  uploadEmployeeDocumentApi,
} from "@/services/employee-api";
import type { StaffCategory } from "@/types/contracts";

type ViewMode = "list" | "grid";
type CategoryFilter = "All" | StaffCategory;
type StatusFilter = "All" | (typeof EMPLOYEE_STATUS_OPTIONS)[number];

function getAvatarClassName(emp: EmployeeDirectoryRecord): string {
  if (emp.status === "Active" && emp.staffCategory === "academic") {
    return "bg-[var(--color-brand-accent)]/25 text-[var(--color-brand-primary)]";
  }
  if (emp.status === "Active") {
    return "bg-[var(--color-brand-tint)] text-[var(--color-brand-primary)] border border-emerald-200/80";
  }
  return "bg-[var(--color-bg-muted)] text-[var(--color-text-secondary)]";
}

function escapeCsvCell(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function SsoBadge({ linked }: { linked: boolean }) {
  return linked ? (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-[var(--color-brand-tint)] px-2.5 py-0.5 text-xs font-semibold text-[var(--color-brand-primary)]">
      <svg
        className="h-3 w-3 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        aria-hidden="true"
      >
        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
      </svg>
      Linked
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border-default)] bg-[var(--color-bg-muted)] px-2.5 py-0.5 text-xs font-semibold text-[var(--color-text-muted)]">
      <svg
        className="h-3 w-3 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
        <line x1="2" y1="2" x2="22" y2="22" />
      </svg>
      Unlinked
    </span>
  );
}

const SELECT_CLASS_NAME =
  "min-h-[40px] cursor-pointer rounded-xl border border-[var(--color-border-default)] bg-white px-3 text-xs font-semibold text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-border-strong)] focus:border-[var(--color-brand-primary)] focus:outline-none";

export default function EmployeeDirectoryPage() {
  const { user } = useAuth();
  const {
    employees,
    auditEvents,
    documentsByEmployee,
    addEmployeeRecord,
    changeEmployeeStatus,
    linkEmployeeSsoAccount,
    unlinkEmployeeSsoAccount,
    addEmployeeDocument,
    removeEmployeeDocument,
    replaceEmployeesFromApi,
  } = useEmployeeDirectory();
  const [viewMode, setViewMode] = React.useState<ViewMode>("list");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [facultyFilter, setFacultyFilter] = React.useState("All");
  const [departmentFilter, setDepartmentFilter] = React.useState("All");
  const [positionFilter, setPositionFilter] = React.useState("All");
  const [categoryFilter, setCategoryFilter] = React.useState<CategoryFilter>("All");
  const [employmentTypeFilter, setEmploymentTypeFilter] = React.useState("All");
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>("All");
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false);
  const [selectedEmployeeId, setSelectedEmployeeId] = React.useState<string | null>(null);
  const [archivingEmployee, setArchivingEmployee] = React.useState<EmployeeDirectoryRecord | null>(
    null
  );
  const [isSyncing, setIsSyncing] = React.useState(false);
  const [isMutating, setIsMutating] = React.useState(false);
  const [isUploadingDoc, setIsUploadingDoc] = React.useState(false);
  const [apiError, setApiError] = React.useState<string | null>(null);
  const [apiMode] = React.useState(() => getEmployeeApiMode());
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 4500);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const isDepartmentHeadOnly = React.useMemo(() => {
    if (!user) return false;
    const hasGlobalRole = user.roles.some((r) =>
      ["superAdmin", "admin", "hrAdmin"].includes(r)
    );
    return user.roles.includes("departmentHead") && !hasGlobalRole;
  }, [user]);

  const canManageEmployees = !isDepartmentHeadOnly;

  const selectedEmployee = React.useMemo(
    () =>
      selectedEmployeeId
        ? employees.find((emp) => emp.employeeId === selectedEmployeeId) ?? null
        : null,
    [employees, selectedEmployeeId]
  );

  const facultyOptions = React.useMemo(
    () => Array.from(new Set(employees.map((e) => e.facultyName))).sort(),
    [employees]
  );

  const positionOptions = React.useMemo(
    () => Array.from(new Set(employees.map((e) => e.positionTitle))).sort(),
    [employees]
  );

  const availableDepartments = React.useMemo(() => {
    const source =
      facultyFilter === "All"
        ? employees
        : employees.filter((e) => e.facultyName === facultyFilter);
    return Array.from(new Set(source.map((e) => e.departmentName))).sort();
  }, [employees, facultyFilter]);

  const activeCount = React.useMemo(
    () => employees.filter((e) => e.status === "Active").length,
    [employees]
  );
  const activePercent =
    employees.length === 0 ? 0 : Math.round((activeCount / employees.length) * 100);
  const academicCount = React.useMemo(
    () => employees.filter((e) => e.staffCategory === "academic").length,
    [employees]
  );
  const ssoLinkedCount = React.useMemo(
    () => employees.filter((e) => Boolean(e.linkedUserId)).length,
    [employees]
  );

  const filteredEmployees = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return employees.filter((emp) => {
      if (facultyFilter !== "All" && emp.facultyName !== facultyFilter) return false;
      if (departmentFilter !== "All" && emp.departmentName !== departmentFilter) return false;
      if (positionFilter !== "All" && emp.positionTitle !== positionFilter) return false;
      if (categoryFilter !== "All" && emp.staffCategory !== categoryFilter) return false;
      if (employmentTypeFilter !== "All" && emp.employmentType !== employmentTypeFilter) {
        return false;
      }
      if (statusFilter !== "All" && emp.status !== statusFilter) return false;
      if (!q) return true;
      return (
        emp.fullName.toLowerCase().includes(q) ||
        emp.employeeId.toLowerCase().includes(q) ||
        emp.email.toLowerCase().includes(q) ||
        emp.departmentName.toLowerCase().includes(q) ||
        emp.positionTitle.toLowerCase().includes(q) ||
        emp.facultyName.toLowerCase().includes(q)
      );
    });
  }, [
    employees,
    searchQuery,
    facultyFilter,
    departmentFilter,
    positionFilter,
    categoryFilter,
    employmentTypeFilter,
    statusFilter,
  ]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    facultyFilter !== "All" ||
    departmentFilter !== "All" ||
    positionFilter !== "All" ||
    categoryFilter !== "All" ||
    employmentTypeFilter !== "All" ||
    statusFilter !== "All";

  const resetFilters = () => {
    setSearchQuery("");
    setFacultyFilter("All");
    setDepartmentFilter("All");
    setPositionFilter("All");
    setCategoryFilter("All");
    setEmploymentTypeFilter("All");
    setStatusFilter("All");
  };

  const handleFacultyChange = (nextFaculty: string) => {
    setFacultyFilter(nextFaculty);
    setDepartmentFilter("All");
  };

  const handleExportCsv = () => {
    const headers = [
      "Employee ID",
      "Full Name",
      "Email",
      "Phone",
      "Faculty",
      "Department",
      "Position",
      "Staff Category",
      "Employment Type",
      "SSO Status",
      "Status",
      "Start Date",
    ];
    const rows = filteredEmployees.map((emp) => [
      emp.employeeId,
      emp.fullName,
      emp.email,
      emp.phone,
      emp.facultyName,
      emp.departmentName,
      emp.positionTitle,
      emp.staffCategory === "academic" ? "Academic" : "Administrative",
      emp.employmentType,
      emp.linkedUserId ? "Linked" : "Unlinked",
      emp.status,
      emp.startDate,
    ]);
    const csvContent = [headers, ...rows]
      .map((line) => line.map(escapeCsvCell).join(","))
      .join("\r\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "kit-hrms-employees.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setToastMessage(`Exported ${filteredEmployees.length} employee records to CSV`);
  };

  const handleSyncEmployees = async () => {
    setIsSyncing(true);
    setApiError(null);
    try {
      const result = await fetchEmployees({ simulateDelayMs: 260 });
      if (result.items) {
        replaceEmployeesFromApi(result.items);
        setToastMessage(`Synced ${result.items.length} employees from live HRMS API`);
      } else {
        setToastMessage(`Directory synced (${employees.length} records · staging mock mode)`);
      }
    } catch (error) {
      setApiError(
        error instanceof EmployeeApiError
          ? error.message
          : "Unable to sync employee directory right now. Please retry."
      );
    } finally {
      setIsSyncing(false);
    }
  };

  const handleCreateEmployee = async (newEmployee: EmployeeDirectoryRecord) => {
    setApiError(null);
    try {
      await createEmployeeApi(newEmployee);
      addEmployeeRecord(newEmployee, user);
      setToastMessage(
        `Created ${newEmployee.fullName} (${newEmployee.employeeId}) — ${newEmployee.status}`
      );
    } catch (error) {
      setApiError(
        error instanceof EmployeeApiError
          ? error.message
          : "Failed to create employee profile."
      );
    }
  };

  const handleLinkSso = async (
    employeeId: string,
    account: UniversityUserAccount,
    activateIfPending: boolean
  ) => {
    const target = employees.find((e) => e.employeeId === employeeId);
    setApiError(null);
    try {
      await linkEmployeeSsoApi(employeeId, account.userId);
      linkEmployeeSsoAccount(employeeId, account, activateIfPending, user);
      if (target) {
        setToastMessage(
          `Linked ${target.fullName} to sso:${account.email}${
            activateIfPending && target.status === "Pending" ? " (Pending → Active)" : ""
          }`
        );
      }
    } catch (error) {
      setApiError(
        error instanceof EmployeeApiError
          ? error.message
          : "Failed to link university SSO account."
      );
    }
  };

  const handleUnlinkSso = async (employeeId: string) => {
    const target = employees.find((e) => e.employeeId === employeeId);
    setApiError(null);
    try {
      await unlinkEmployeeSsoApi(employeeId);
      unlinkEmployeeSsoAccount(employeeId, user);
      if (target) {
        setToastMessage(`Unlinked university SSO account from ${target.fullName}`);
      }
    } catch (error) {
      setApiError(
        error instanceof EmployeeApiError
          ? error.message
          : "Failed to unlink university SSO account."
      );
    }
  };

  const handleUploadDocument = async (
    employeeId: string,
    payload: { fileName: string; documentType: string }
  ) => {
    setIsUploadingDoc(true);
    setApiError(null);
    try {
      await uploadEmployeeDocumentApi(employeeId, payload.fileName, payload.documentType);
      addEmployeeDocument(employeeId, payload, user);
      setToastMessage(`Uploaded "${payload.fileName}" (${payload.documentType})`);
    } catch (error) {
      setApiError(
        error instanceof EmployeeApiError
          ? error.message
          : "Failed to upload employee document."
      );
    } finally {
      setIsUploadingDoc(false);
    }
  };

  const handleRemoveDocument = async (employeeId: string, documentId: string) => {
    setApiError(null);
    try {
      await deleteEmployeeDocumentApi(employeeId, documentId);
      removeEmployeeDocument(employeeId, documentId, user);
      setToastMessage("Removed employee document from vault");
    } catch (error) {
      setApiError(
        error instanceof EmployeeApiError
          ? error.message
          : "Failed to remove employee document."
      );
    }
  };

  const handleConfirmStatusChange = async (
    employeeId: string,
    nextStatus: "Active" | "Deactivated" | "Archived",
    reason: string,
    unlinkSso: boolean
  ) => {
    const target = employees.find((e) => e.employeeId === employeeId);
    setIsMutating(true);
    setApiError(null);
    try {
      await updateEmployeeStatusApi(employeeId, nextStatus, reason);
      changeEmployeeStatus(employeeId, nextStatus, reason, unlinkSso, user);
      setArchivingEmployee(null);
      if (target) {
        setToastMessage(`Updated ${target.fullName} status to ${nextStatus}`);
      }
    } catch (error) {
      setApiError(
        error instanceof EmployeeApiError
          ? error.message
          : "Failed to update employee status."
      );
    } finally {
      setIsMutating(false);
    }
  };

  const columns: DataTableColumn<EmployeeDirectoryRecord>[] = [
    {
      id: "fullName",
      header: "Employee",
      sortable: true,
      sortValue: (emp) => emp.fullName,
      cell: (emp) => (
        <div className="flex items-center gap-3">
          <span
            className={[
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold",
              getAvatarClassName(emp),
            ].join(" ")}
          >
            {getEmployeeInitials(emp.fullName)}
          </span>
          <div className="min-w-0">
            <Link
              href={`${HRMS_ROUTES.EMPLOYEES}/${emp.employeeId}`}
              className="block truncate font-semibold text-[var(--color-text-primary)] hover:text-[var(--color-brand-primary)] hover:underline"
            >
              {emp.fullName}
            </Link>
            <p className="font-mono text-[11px] text-[var(--color-text-muted)]">
              {emp.employeeId}
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "departmentName",
      header: "Department & Position",
      sortable: true,
      sortValue: (emp) => emp.departmentName,
      cell: (emp) => (
        <div className="min-w-0">
          <p className="truncate font-semibold text-[var(--color-text-primary)]">
            {emp.positionTitle}
          </p>
          <p className="truncate text-xs text-[var(--color-text-muted)]">{emp.departmentName}</p>
        </div>
      ),
    },
    {
      id: "employmentType",
      header: "Type",
      sortable: true,
      sortValue: (emp) => emp.employmentType,
      cell: (emp) => (
        <div>
          <p className="font-semibold text-[var(--color-text-primary)]">{emp.employmentType}</p>
          <p className="text-xs text-[var(--color-text-muted)]">
            {emp.staffCategory === "academic" ? "Academic" : "Administrative"}
          </p>
        </div>
      ),
    },
    {
      id: "sso",
      header: "University SSO",
      sortable: true,
      sortValue: (emp) => (emp.linkedUserId ? "Linked" : "Unlinked"),
      cell: (emp) => <SsoBadge linked={Boolean(emp.linkedUserId)} />,
    },
    {
      id: "status",
      header: "Status",
      sortable: true,
      sortValue: (emp) => emp.status,
      cell: (emp) => <StatusBadge status={emp.status} />,
    },
    {
      id: "profile",
      header: "Profile",
      align: "right",
      cell: (emp) => (
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedEmployeeId(emp.employeeId)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[var(--color-brand-primary)] transition-colors hover:bg-[var(--color-brand-tint)]"
          >
            <span>Quick View</span>
          </button>
          <Link
            href={`${HRMS_ROUTES.EMPLOYEES}/${emp.employeeId}`}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--color-border-default)] bg-white px-2.5 py-1.5 text-xs font-semibold text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-bg-muted)]"
          >
            <span>Profile</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      ),
    },
  ];

  return (
    <RoleGuard allowedRoles={["superAdmin", "admin", "hrAdmin", "departmentHead"]}>
      <div className="space-y-6">
        {/* Header matching Figma */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-[var(--color-brand-tint)] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-brand-primary)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-brand-accent)]" />
              FR-EMP-001 TO FR-EMP-010 · EMPLOYEE DIRECTORY
            </span>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">
              Employee Directory
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-[var(--color-text-muted)]">
              Centralized personnel records for academic lecturers and administrative staff,
              university SSO account linking, document vault, and soft-archive controls.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="secondary" onClick={handleExportCsv}>
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              <span>Export CSV</span>
            </Button>
            {canManageEmployees ? (
              <Button variant="primary" onClick={() => setIsAddModalOpen(true)}>
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  aria-hidden="true"
                >
                  <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="8.5" cy="7" r="4" />
                  <line x1="20" y1="8" x2="20" y2="14" />
                  <line x1="23" y1="11" x2="17" y2="11" />
                </svg>
                <span>Add Employee</span>
              </Button>
            ) : (
              <span className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--color-border-default)] bg-[var(--color-bg-muted)] px-3.5 text-xs font-semibold text-[var(--color-text-muted)]">
                Read-only Scope
              </span>
            )}
          </div>
        </div>

        {/* API Error Banner */}
        {apiError ? (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-[var(--color-status-danger-bg)] px-4 py-3 text-xs font-medium text-[var(--color-status-danger)]"
          >
            <span>{apiError}</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => void handleSyncEmployees()}
                className="cursor-pointer font-semibold underline"
              >
                Retry Sync
              </button>
              <button
                type="button"
                onClick={() => setApiError(null)}
                className="cursor-pointer opacity-80 hover:opacity-100"
              >
                Dismiss
              </button>
            </div>
          </div>
        ) : null}

        {/* Scoped Banner for Department Head */}
        {isDepartmentHeadOnly ? (
          <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-[var(--color-brand-tint)] px-4 py-3 text-xs text-[var(--color-brand-primary)]">
            <svg
              className="mt-0.5 h-4 w-4 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
            <p>
              <span className="font-semibold">Department Head View:</span> Previewing directory
              records scoped to your faculty and department (e.g., Software Engineering). Write
              actions and archive controls remain restricted to HR Admin and Super Admin.
            </p>
          </div>
        ) : null}

        {/* 4 KPI Cards */}
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl bg-[var(--color-brand-primary)] p-5 text-white shadow-sm">
            <div className="flex items-start justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-100/80">
                Total Employees
              </p>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-brand-accent)] text-[#043B2C]">
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  aria-hidden="true"
                >
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </span>
            </div>
            <p className="mt-2 text-3xl font-bold">{employees.length}</p>
            <p className="mt-2 text-xs text-emerald-100/80">Includes archived records</p>
          </div>

          <div className="rounded-2xl border border-[var(--color-border-default)] bg-white p-5 shadow-xs">
            <div className="flex items-start justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                Active Personnel
              </p>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-brand-tint)] text-[var(--color-brand-primary)]">
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  aria-hidden="true"
                >
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
              </span>
            </div>
            <p className="mt-2 text-3xl font-bold text-[var(--color-text-primary)]">
              {activeCount}
            </p>
            <p className="mt-2 text-xs text-[var(--color-text-muted)]">
              <span className="mr-1.5 rounded-md bg-[var(--color-brand-tint)] px-1.5 py-0.5 font-semibold text-[var(--color-brand-primary)]">
                {activePercent}%
              </span>
              Currently employed
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--color-border-default)] bg-white p-5 shadow-xs">
            <div className="flex items-start justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                Academic Staff
              </p>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-brand-tint)] text-[var(--color-brand-primary)]">
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  aria-hidden="true"
                >
                  <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                  <path d="M6 12v5c3 3 9 3 12 0v-5" />
                </svg>
              </span>
            </div>
            <p className="mt-2 text-3xl font-bold text-[var(--color-text-primary)]">
              {academicCount}
            </p>
            <p className="mt-2 text-xs text-[var(--color-text-muted)]">Lecturers &amp; researchers</p>
          </div>

          <div className="rounded-2xl border border-[var(--color-border-default)] bg-white p-5 shadow-xs">
            <div className="flex items-start justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                SSO Linked Accounts
              </p>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-brand-tint)] text-[var(--color-brand-primary)]">
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  aria-hidden="true"
                >
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                </svg>
              </span>
            </div>
            <p className="mt-2 text-3xl font-bold text-[var(--color-text-primary)]">
              {ssoLinkedCount}
            </p>
            <p className="mt-2 text-xs text-[var(--color-text-muted)]">Connected to KIT Identity</p>
          </div>
        </section>

        {/* Unified Filter & View Bar */}
        <section className="rounded-2xl border border-[var(--color-border-default)] bg-white p-4 shadow-xs">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative min-w-[220px] flex-1 sm:max-w-sm">
                <svg
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input
                  type="search"
                  aria-label="Search employees"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search name, ID, email, dept..."
                  className="min-h-[40px] w-full rounded-xl border border-[var(--color-border-default)] bg-[var(--color-bg-canvas)] pr-3.5 pl-10 text-xs text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-brand-primary)] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <span className="hidden rounded-full border border-[var(--color-border-default)] bg-[var(--color-bg-canvas)] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)] sm:inline-flex">
                  {apiMode === "live" ? "Live API" : "Staging Mock"}
                </span>
                <button
                  type="button"
                  disabled={isSyncing}
                  onClick={() => void handleSyncEmployees()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--color-border-default)] bg-white px-2.5 py-1.5 text-xs font-semibold text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-bg-muted)] hover:text-[#00302A] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <svg
                    className={["h-3.5 w-3.5", isSyncing ? "animate-spin" : ""].join(" ")}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.1"
                    aria-hidden="true"
                  >
                    <polyline points="23 4 23 10 17 10" />
                    <polyline points="1 20 1 14 7 14" />
                    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
                  </svg>
                  <span>{isSyncing ? "Syncing..." : "Sync"}</span>
                </button>
                <span className="text-xs font-medium text-[var(--color-text-muted)]">
                  <span className="font-semibold text-[var(--color-text-primary)]">
                    {filteredEmployees.length}
                  </span>{" "}
                  shown
                </span>
                {hasActiveFilters ? (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="cursor-pointer rounded-lg border border-[var(--color-border-default)] bg-white px-2.5 py-1.5 text-xs font-semibold text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-bg-muted)] hover:text-[#00302A]"
                  >
                    Reset
                  </button>
                ) : null}

                {/* List / Grid View Toggle */}
                <div
                  role="group"
                  aria-label="Directory view mode"
                  className="inline-flex rounded-xl border border-[var(--color-border-default)] bg-[var(--color-bg-canvas)] p-1"
                >
                  <button
                    type="button"
                    aria-label="List view"
                    aria-pressed={viewMode === "list"}
                    onClick={() => setViewMode("list")}
                    className={[
                      "inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition-colors",
                      viewMode === "list"
                        ? "bg-[var(--color-brand-accent)] text-[#043B2C]"
                        : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]",
                    ].join(" ")}
                  >
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.1"
                      aria-hidden="true"
                    >
                      <line x1="8" y1="6" x2="21" y2="6" />
                      <line x1="8" y1="12" x2="21" y2="12" />
                      <line x1="8" y1="18" x2="21" y2="18" />
                      <line x1="3" y1="6" x2="3.01" y2="6" />
                      <line x1="3" y1="12" x2="3.01" y2="12" />
                      <line x1="3" y1="18" x2="3.01" y2="18" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    aria-label="Grid view"
                    aria-pressed={viewMode === "grid"}
                    onClick={() => setViewMode("grid")}
                    className={[
                      "inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition-colors",
                      viewMode === "grid"
                        ? "bg-[var(--color-brand-accent)] text-[#043B2C]"
                        : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]",
                    ].join(" ")}
                  >
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.1"
                      aria-hidden="true"
                    >
                      <rect x="3" y="3" width="7" height="7" rx="1" />
                      <rect x="14" y="3" width="7" height="7" rx="1" />
                      <rect x="14" y="14" width="7" height="7" rx="1" />
                      <rect x="3" y="14" width="7" height="7" rx="1" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              <select
                aria-label="Filter by faculty"
                value={facultyFilter}
                onChange={(e) => handleFacultyChange(e.target.value)}
                className={SELECT_CLASS_NAME}
              >
                <option value="All">All Faculties</option>
                {facultyOptions.map((faculty) => (
                  <option key={faculty} value={faculty}>
                    {faculty}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by department"
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
                className={SELECT_CLASS_NAME}
              >
                <option value="All">All Departments</option>
                {availableDepartments.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by position"
                value={positionFilter}
                onChange={(e) => setPositionFilter(e.target.value)}
                className={SELECT_CLASS_NAME}
              >
                <option value="All">All Positions</option>
                {positionOptions.map((pos) => (
                  <option key={pos} value={pos}>
                    {pos}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by staff category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as CategoryFilter)}
                className={SELECT_CLASS_NAME}
              >
                <option value="All">All Categories</option>
                <option value="academic">Academic</option>
                <option value="administrative">Administrative</option>
              </select>

              <select
                aria-label="Filter by employment type"
                value={employmentTypeFilter}
                onChange={(e) => setEmploymentTypeFilter(e.target.value)}
                className={SELECT_CLASS_NAME}
              >
                <option value="All">All Types</option>
                {EMPLOYMENT_TYPE_OPTIONS.map((empType) => (
                  <option key={empType} value={empType}>
                    {empType}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
                className={SELECT_CLASS_NAME}
              >
                <option value="All">All Statuses</option>
                {EMPLOYEE_STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Directory Content: List vs Grid */}
        {viewMode === "list" ? (
          <DataTable<EmployeeDirectoryRecord>
            data={filteredEmployees}
            columns={columns}
            getRowId={(emp) => emp.employeeId}
            searchable={false}
            isLoading={isSyncing}
            loadingRows={6}
            pageSize={10}
            pageSizeOptions={[5, 10, 25]}
            minWidthClassName="min-w-[860px]"
            emptyTitle="No employees match your filters"
            emptyDescription="Try clearing the search query or adjusting department, position, type, or status filters."
            emptyAction={
              hasActiveFilters ? (
                <Button variant="secondary" size="sm" onClick={resetFilters}>
                  Reset Filters
                </Button>
              ) : undefined
            }
          />
        ) : isSyncing ? (
          <section
            aria-busy="true"
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={`grid-skeleton-${idx}`}
                className="rounded-2xl border border-[var(--color-border-default)] bg-white p-5 shadow-xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 animate-pulse rounded-xl bg-[var(--color-bg-muted)]" />
                    <div className="space-y-1.5">
                      <div className="h-3.5 w-28 animate-pulse rounded bg-[var(--color-bg-muted)]" />
                      <div className="h-3 w-20 animate-pulse rounded bg-[var(--color-bg-muted)]" />
                    </div>
                  </div>
                  <div className="h-5 w-14 animate-pulse rounded-full bg-[var(--color-bg-muted)]" />
                </div>
                <div className="mt-4 space-y-1.5">
                  <div className="h-3.5 w-40 animate-pulse rounded bg-[var(--color-bg-muted)]" />
                  <div className="h-3 w-48 animate-pulse rounded bg-[var(--color-bg-muted)]" />
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-[var(--color-border-default)] pt-3">
                  <div className="h-5 w-16 animate-pulse rounded bg-[var(--color-bg-muted)]" />
                  <div className="h-4 w-20 animate-pulse rounded bg-[var(--color-bg-muted)]" />
                </div>
              </div>
            ))}
          </section>
        ) : filteredEmployees.length === 0 ? (
          <section className="rounded-2xl border border-[var(--color-border-default)] bg-white px-6 py-12 text-center shadow-xs">
            <div className="mx-auto flex max-w-sm flex-col items-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-brand-tint)] text-[var(--color-brand-primary)]">
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </span>
              <p className="mt-3 text-sm font-semibold text-[var(--color-text-primary)]">
                No employees match your filters
              </p>
              <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                Try clearing the search query or adjusting department, position, type, or status
                filters.
              </p>
              {hasActiveFilters ? (
                <div className="mt-4">
                  <Button variant="secondary" size="sm" onClick={resetFilters}>
                    Reset Filters
                  </Button>
                </div>
              ) : null}
            </div>
          </section>
        ) : (
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredEmployees.map((emp) => (
              <article
                key={emp.employeeId}
                onClick={() => setSelectedEmployeeId(emp.employeeId)}
                className="flex cursor-pointer flex-col justify-between rounded-2xl border border-[var(--color-border-default)] bg-white p-5 shadow-xs transition-all hover:border-emerald-300 hover:shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={[
                          "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold",
                          getAvatarClassName(emp),
                        ].join(" ")}
                      >
                        {getEmployeeInitials(emp.fullName)}
                      </span>
                      <div className="min-w-0">
                        <h2 className="truncate text-sm font-bold text-[var(--color-text-primary)]">
                          {emp.fullName}
                        </h2>
                        <p className="font-mono text-[11px] text-[var(--color-text-muted)]">
                          {emp.employeeId}
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={emp.status} />
                  </div>

                  <div className="mt-4">
                    <p className="truncate text-xs font-semibold text-[var(--color-text-primary)]">
                      {emp.positionTitle}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-[var(--color-text-muted)]">
                      {emp.departmentName} · {emp.facultyName}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--color-border-default)] pt-3">
                  <span className="rounded-md border border-emerald-200 bg-[var(--color-brand-tint)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-brand-primary)]">
                    {emp.employmentType}
                  </span>
                  <div className="flex items-center gap-3">
                    <span
                      className={[
                        "inline-flex items-center gap-1 text-[11px] font-semibold",
                        emp.linkedUserId
                          ? "text-[var(--color-brand-primary)]"
                          : "text-[var(--color-text-muted)]",
                      ].join(" ")}
                    >
                      <svg
                        className="h-3 w-3 shrink-0"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.1"
                        aria-hidden="true"
                      >
                        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                      </svg>
                      {emp.linkedUserId ? "SSO Linked" : "Unlinked"}
                    </span>
                    <Link
                      href={`${HRMS_ROUTES.EMPLOYEES}/${emp.employeeId}`}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[var(--color-brand-primary)] hover:underline"
                    >
                      <span>Profile</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </section>
        )}

        <AddEmployeeModal
          isOpen={isAddModalOpen}
          existingEmployees={employees}
          onClose={() => setIsAddModalOpen(false)}
          onCreate={handleCreateEmployee}
        />

        <EmployeeQuickDrawer
          employee={selectedEmployee}
          allEmployees={employees}
          documents={
            selectedEmployee
              ? (documentsByEmployee[selectedEmployee.employeeId] ?? [])
              : []
          }
          auditEvents={auditEvents}
          canManage={canManageEmployees}
          isUploadingDocument={isUploadingDoc}
          onClose={() => setSelectedEmployeeId(null)}
          onLinkSso={handleLinkSso}
          onUnlinkSso={handleUnlinkSso}
          onUploadDocument={handleUploadDocument}
          onRemoveDocument={handleRemoveDocument}
          onRequestArchive={(emp) => setArchivingEmployee(emp)}
        />

        <ArchiveEmployeeModal
          employee={archivingEmployee}
          isSubmitting={isMutating}
          onClose={() => setArchivingEmployee(null)}
          onConfirm={handleConfirmStatusChange}
        />

        {toastMessage ? (
          <div
            role="status"
            className="fixed right-5 bottom-5 z-50 flex max-w-md items-center gap-3 rounded-xl bg-[#00302A] px-4 py-3 text-xs text-white shadow-lg"
          >
            <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--color-brand-accent)]" />
            <span>{toastMessage}</span>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => setToastMessage(null)}
              className="ml-auto cursor-pointer text-emerald-200/70 hover:text-white"
            >
              <svg
                className="h-3.5 w-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                aria-hidden="true"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        ) : null}
      </div>
    </RoleGuard>
  );
}
