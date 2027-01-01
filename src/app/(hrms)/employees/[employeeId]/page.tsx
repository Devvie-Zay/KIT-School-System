"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Button, Input, RoleGuard, Select, StatusBadge } from "@/components/common";
import { useAuth } from "@/lib/auth-context";
import { HRMS_ROUTES } from "@/lib/routes";
import { AccountLinkPanel } from "@/modules/employees/AccountLinkPanel";
import { ArchiveEmployeeModal } from "@/modules/employees/ArchiveEmployeeModal";
import { EmployeeDocumentsPanel } from "@/modules/employees/EmployeeDocumentsPanel";
import {
  EMPLOYMENT_TYPE_OPTIONS,
  FACULTY_DEPARTMENTS_MAP,
  getEmployeeInitials,
  RELATIONSHIP_OPTIONS,
  type EmployeeDirectoryRecord,
  type UniversityUserAccount,
} from "@/modules/employees/employee-data";
import { useEmployeeDirectory } from "@/modules/employees/employee-store";
import {
  deleteEmployeeDocumentApi,
  EmployeeApiError,
  linkEmployeeSsoApi,
  unlinkEmployeeSsoApi,
  updateEmployeeApi,
  updateEmployeeStatusApi,
  uploadEmployeeDocumentApi,
} from "@/services/employee-api";
import type { StaffCategory } from "@/types/contracts";

type ProfileTab = "overview" | "employment" | "documents" | "account" | "audit";

const FACULTY_SELECT_OPTIONS = Object.keys(FACULTY_DEPARTMENTS_MAP).map((fac) => ({
  label: fac,
  value: fac,
}));

const STAFF_CATEGORY_OPTIONS = [
  { label: "Academic (Lecturer / Faculty)", value: "academic" },
  { label: "Administrative Staff", value: "administrative" },
];

const EMPLOYMENT_SELECT_OPTIONS = EMPLOYMENT_TYPE_OPTIONS.map((t) => ({
  label: t,
  value: t,
}));

const RELATIONSHIP_SELECT_OPTIONS = RELATIONSHIP_OPTIONS.map((r) => ({
  label: r,
  value: r,
}));

function OverviewEditForm({
  employee,
  allEmployees,
  onCancel,
  onSave,
}: {
  employee: EmployeeDirectoryRecord;
  allEmployees: EmployeeDirectoryRecord[];
  onCancel: () => void;
  onSave: (patch: Partial<EmployeeDirectoryRecord>, summary: string) => void;
}) {
  const [fullName, setFullName] = React.useState(employee.fullName);
  const [email, setEmail] = React.useState(employee.email);
  const [phone, setPhone] = React.useState(employee.phone);
  const [campusLocation, setCampusLocation] = React.useState(employee.campusLocation);
  const [emergencyName, setEmergencyName] = React.useState(employee.emergencyContact?.name ?? "");
  const [emergencyRelationship, setEmergencyRelationship] = React.useState(
    employee.emergencyContact?.relationship ?? "Spouse"
  );
  const [emergencyPhone, setEmergencyPhone] = React.useState(
    employee.emergencyContact?.phone ?? ""
  );
  const [errors, setErrors] = React.useState<Record<string, string>>({});

  const clearError = (key: string) => {
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    const trimmedName = fullName.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (trimmedName.length < 2) {
      nextErrors.fullName = "Full name must be at least 2 characters.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      nextErrors.email = "Enter a valid university email address.";
    } else if (
      allEmployees.some(
        (other) =>
          other.employeeId !== employee.employeeId &&
          other.email.toLowerCase() === normalizedEmail
      )
    ) {
      nextErrors.email = "This work email is already assigned to another employee profile.";
    }
    if (phone.trim().replace(/\D/g, "").length < 7) {
      nextErrors.phone = "Enter a valid phone number.";
    }
    if (emergencyName.trim().length < 2) {
      nextErrors.emergencyName = "Emergency contact name is required.";
    }
    if (emergencyPhone.trim().replace(/\D/g, "").length < 7) {
      nextErrors.emergencyPhone = "Enter a valid emergency contact phone.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const parts = trimmedName.replace(/^(Dr\.|Prof\.)\s+/i, "").split(/\s+/);
    const firstName = parts[0] ?? trimmedName;
    const lastName = parts.slice(1).join(" ") || firstName;

    onSave(
      {
        fullName: trimmedName,
        firstName,
        lastName,
        email: normalizedEmail,
        phone: phone.trim(),
        campusLocation: campusLocation.trim() || "Kirirom Campus",
        emergencyContact: {
          name: emergencyName.trim(),
          relationship: emergencyRelationship,
          phone: emergencyPhone.trim(),
        },
      },
      `Updated overview & emergency contact details for ${trimmedName}`
    );
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <section className="rounded-2xl border border-[var(--color-border-default)] bg-white p-6 shadow-xs">
        <h2 className="text-sm font-bold text-[#00302A]">Personal &amp; Contact Information</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Input
            label="Full Name"
            required
            value={fullName}
            error={errors.fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              clearError("fullName");
            }}
          />
          <Input
            label="Work Email"
            type="email"
            required
            value={email}
            error={errors.email}
            onChange={(e) => {
              setEmail(e.target.value);
              clearError("email");
            }}
          />
          <Input
            label="Phone Number"
            type="tel"
            required
            value={phone}
            error={errors.phone}
            onChange={(e) => {
              setPhone(e.target.value);
              clearError("phone");
            }}
          />
          <Input
            label="Campus Location"
            value={campusLocation}
            onChange={(e) => setCampusLocation(e.target.value)}
          />
        </div>
      </section>

      <section className="rounded-2xl border border-[var(--color-border-default)] bg-white p-6 shadow-xs">
        <h2 className="text-sm font-bold text-[#00302A]">Emergency Contact (FR-EMP-002)</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <Input
            label="Contact Name"
            required
            value={emergencyName}
            error={errors.emergencyName}
            onChange={(e) => {
              setEmergencyName(e.target.value);
              clearError("emergencyName");
            }}
          />
          <Select
            label="Relationship"
            required
            options={RELATIONSHIP_SELECT_OPTIONS}
            value={emergencyRelationship}
            onChange={(e) => setEmergencyRelationship(e.target.value)}
          />
          <Input
            label="Contact Phone"
            type="tel"
            required
            value={emergencyPhone}
            error={errors.emergencyPhone}
            onChange={(e) => {
              setEmergencyPhone(e.target.value);
              clearError("emergencyPhone");
            }}
          />
        </div>
      </section>

      <div className="flex items-center justify-end gap-3">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary">
          Save Overview &amp; Log Audit
        </Button>
      </div>
    </form>
  );
}

function EmploymentEditForm({
  employee,
  allEmployees,
  onCancel,
  onSave,
}: {
  employee: EmployeeDirectoryRecord;
  allEmployees: EmployeeDirectoryRecord[];
  onCancel: () => void;
  onSave: (patch: Partial<EmployeeDirectoryRecord>, summary: string) => void;
}) {
  const [staffCategory, setStaffCategory] = React.useState<StaffCategory>(employee.staffCategory);
  const [facultyName, setFacultyName] = React.useState(employee.facultyName);
  const [departmentName, setDepartmentName] = React.useState(employee.departmentName);
  const [positionTitle, setPositionTitle] = React.useState(employee.positionTitle);
  const [employmentType, setEmploymentType] = React.useState(employee.employmentType);
  const [supervisorId, setSupervisorId] = React.useState(employee.supervisorId ?? "emp-001");
  const [startDate, setStartDate] = React.useState(employee.startDate);
  const [errors, setErrors] = React.useState<Record<string, string>>({});

  const departmentOptions = (FACULTY_DEPARTMENTS_MAP[facultyName] ?? [departmentName]).map(
    (dept) => ({
      label: dept,
      value: dept,
    })
  );

  const supervisorOptions = React.useMemo(() => {
    const base = [{ value: "emp-001", label: "Dr. Sokha Chan (Super Admin)" }];
    for (const emp of allEmployees) {
      if (emp.employeeId !== employee.employeeId && emp.status === "Active") {
        base.push({
          value: emp.employeeId,
          label: `${emp.fullName} (${emp.departmentName})`,
        });
      }
    }
    return base;
  }, [allEmployees, employee.employeeId]);

  const handleFacultyChange = (nextFaculty: string) => {
    setFacultyName(nextFaculty);
    const nextDepts = FACULTY_DEPARTMENTS_MAP[nextFaculty] ?? [];
    setDepartmentName(nextDepts[0] ?? "");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!positionTitle.trim()) nextErrors.positionTitle = "Position / title is required.";
    if (!departmentName) nextErrors.departmentName = "Department is required.";
    if (!startDate) nextErrors.startDate = "Start date is required.";
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const supervisorMatch = allEmployees.find((emp) => emp.employeeId === supervisorId);
    onSave(
      {
        staffCategory,
        facultyId: `fac-${facultyName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
        facultyName,
        departmentId: `dept-${departmentName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
        departmentName,
        positionId: `pos-${positionTitle.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
        positionTitle: positionTitle.trim(),
        employmentType,
        supervisorId: supervisorId || null,
        supervisorName: supervisorMatch?.fullName ?? "Dr. Sokha Chan",
        startDate,
      },
      `Updated employment placement (${positionTitle.trim()}, ${departmentName})`
    );
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <section className="rounded-2xl border border-[var(--color-border-default)] bg-white p-6 shadow-xs">
        <h2 className="text-sm font-bold text-[#00302A]">Edit Employment Details</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Select
            label="Staff Category"
            required
            options={STAFF_CATEGORY_OPTIONS}
            value={staffCategory}
            onChange={(e) => setStaffCategory(e.target.value as StaffCategory)}
          />
          <Select
            label="Employment Type"
            required
            options={EMPLOYMENT_SELECT_OPTIONS}
            value={employmentType}
            onChange={(e) => setEmploymentType(e.target.value)}
          />
          <Select
            label="Faculty / Division"
            required
            options={FACULTY_SELECT_OPTIONS}
            value={facultyName}
            onChange={(e) => handleFacultyChange(e.target.value)}
          />
          <Select
            label="Department"
            required
            options={departmentOptions}
            value={departmentName}
            error={errors.departmentName}
            onChange={(e) => setDepartmentName(e.target.value)}
          />
          <Input
            label="Position / Title"
            required
            value={positionTitle}
            error={errors.positionTitle}
            onChange={(e) => {
              setPositionTitle(e.target.value);
              setErrors((prev) => {
                const next = { ...prev };
                delete next.positionTitle;
                return next;
              });
            }}
          />
          <Select
            label="Direct Supervisor"
            options={supervisorOptions}
            value={supervisorId}
            onChange={(e) => setSupervisorId(e.target.value)}
          />
          <Input
            label="Start Date"
            type="date"
            required
            value={startDate}
            error={errors.startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
          <div className="flex flex-col justify-center gap-1.5">
            <span className="text-sm font-medium text-[var(--color-text-primary)]">
              Record Status
            </span>
            <div className="flex min-h-[44px] items-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-border-default)] bg-[var(--color-bg-canvas)] px-3.5">
              <StatusBadge status={employee.status} />
              <span className="text-xs text-[var(--color-text-muted)]">
                Soft-delete managed via Deactivate / Archive
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="flex items-center justify-end gap-3">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary">
          Save Employment &amp; Log Audit
        </Button>
      </div>
    </form>
  );
}

function EmployeeProfileContent() {
  const params = useParams<{ employeeId: string }>();
  const { user } = useAuth();
  const {
    employees,
    auditEvents,
    documentsByEmployee,
    updateEmployeeRecord,
    changeEmployeeStatus,
    linkEmployeeSsoAccount,
    unlinkEmployeeSsoAccount,
    addEmployeeDocument,
    removeEmployeeDocument,
  } = useEmployeeDirectory();

  const [activeTab, setActiveTab] = React.useState<ProfileTab>("overview");
  const [isEditing, setIsEditing] = React.useState(false);
  const [isArchiveModalOpen, setIsArchiveModalOpen] = React.useState(false);
  const [isMutating, setIsMutating] = React.useState(false);
  const [isUploadingDoc, setIsUploadingDoc] = React.useState(false);
  const [apiError, setApiError] = React.useState<string | null>(null);
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 4500);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const rawEmployeeId = Array.isArray(params?.employeeId)
    ? params.employeeId[0]
    : params?.employeeId;
  const decodedId = rawEmployeeId ? decodeURIComponent(rawEmployeeId) : "";

  const employee = React.useMemo(
    () =>
      employees.find(
        (emp) => emp.employeeId.toLowerCase() === decodedId.toLowerCase()
      ) ?? null,
    [employees, decodedId]
  );

  const canEdit = React.useMemo(() => {
    if (!user) return false;
    return user.roles.some((r) => ["superAdmin", "admin", "hrAdmin"].includes(r));
  }, [user]);

  const employeeAudits = React.useMemo(
    () =>
      employee ? auditEvents.filter((entry) => entry.targetId === employee.employeeId) : [],
    [auditEvents, employee]
  );

  const docs = employee ? (documentsByEmployee[employee.employeeId] ?? []) : [];

  const handleSavePatch = async (patch: Partial<EmployeeDirectoryRecord>, summary: string) => {
    if (!employee) return;
    setIsMutating(true);
    setApiError(null);
    try {
      await updateEmployeeApi(employee.employeeId, patch);
      updateEmployeeRecord(employee.employeeId, patch, user, summary);
      setIsEditing(false);
      setToastMessage(summary);
    } catch (error) {
      setApiError(
        error instanceof EmployeeApiError
          ? error.message
          : "Failed to save employee changes. Please try again."
      );
    } finally {
      setIsMutating(false);
    }
  };

  const handleLinkSso = async (account: UniversityUserAccount, activateIfPending: boolean) => {
    if (!employee) return;
    setIsMutating(true);
    setApiError(null);
    try {
      await linkEmployeeSsoApi(employee.employeeId, account.userId);
      linkEmployeeSsoAccount(employee.employeeId, account, activateIfPending, user);
      setToastMessage(
        `Linked ${employee.fullName} to sso:${account.email}${
          activateIfPending && employee.status === "Pending" ? " (Pending → Active)" : ""
        }`
      );
    } catch (error) {
      setApiError(
        error instanceof EmployeeApiError
          ? error.message
          : "Failed to link university SSO account."
      );
    } finally {
      setIsMutating(false);
    }
  };

  const handleUnlinkSso = async () => {
    if (!employee) return;
    setIsMutating(true);
    setApiError(null);
    try {
      await unlinkEmployeeSsoApi(employee.employeeId);
      unlinkEmployeeSsoAccount(employee.employeeId, user);
      setToastMessage(`Unlinked university SSO account from ${employee.fullName}`);
    } catch (error) {
      setApiError(
        error instanceof EmployeeApiError
          ? error.message
          : "Failed to unlink university SSO account."
      );
    } finally {
      setIsMutating(false);
    }
  };

  const handleConfirmStatusChange = async (
    employeeId: string,
    nextStatus: "Active" | "Deactivated" | "Archived",
    reason: string,
    unlinkSso: boolean
  ) => {
    if (!employee) return;
    setIsMutating(true);
    setApiError(null);
    try {
      await updateEmployeeStatusApi(employeeId, nextStatus, reason);
      changeEmployeeStatus(employeeId, nextStatus, reason, unlinkSso, user);
      setIsArchiveModalOpen(false);
      setIsEditing(false);
      setToastMessage(`Updated ${employee.fullName} status to ${nextStatus}`);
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

  const handleUploadDocument = async (payload: {
    fileName: string;
    documentType: string;
  }) => {
    if (!employee) return;
    setIsUploadingDoc(true);
    setApiError(null);
    try {
      await uploadEmployeeDocumentApi(
        employee.employeeId,
        payload.fileName,
        payload.documentType
      );
      addEmployeeDocument(employee.employeeId, payload, user);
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

  const handleRemoveDocument = async (documentId: string) => {
    if (!employee) return;
    setApiError(null);
    try {
      await deleteEmployeeDocumentApi(employee.employeeId, documentId);
      removeEmployeeDocument(employee.employeeId, documentId, user);
      setToastMessage(`Removed document from ${employee.fullName}'s vault`);
    } catch (error) {
      setApiError(
        error instanceof EmployeeApiError
          ? error.message
          : "Failed to remove employee document."
      );
    }
  };

  const tabs: { id: ProfileTab; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "employment", label: "Employment" },
    { id: "documents", label: `Documents (${docs.length})` },
    { id: "account", label: "Account Link" },
    { id: "audit", label: `Audit Log (${employeeAudits.length})` },
  ];

  return (
    <RoleGuard allowedRoles={["superAdmin", "admin", "hrAdmin", "departmentHead"]}>
      {!employee ? (
        <div className="mx-auto max-w-lg rounded-2xl border border-[var(--color-border-default)] bg-white p-8 text-center shadow-xs">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-brand-tint)] text-[var(--color-brand-primary)]">
            <svg
              className="h-6 w-6"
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
          <h1 className="mt-4 text-xl font-bold text-[#00302A]">Employee Not Found</h1>
          <p className="mt-1.5 text-sm text-[var(--color-text-muted)]">
            No employee record matches ID{" "}
            <span className="font-mono font-semibold text-[var(--color-text-primary)]">
              {decodedId || "unknown"}
            </span>
            .
          </p>
          <div className="mt-6">
            <Link
              href={HRMS_ROUTES.EMPLOYEES}
              className="inline-flex min-h-[44px] items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-brand-primary)] px-4 text-sm font-semibold text-white hover:bg-[var(--color-brand-primary-hover)]"
            >
              Back to Employee Directory
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Back Breadcrumb */}
          <div>
            <Link
              href={HRMS_ROUTES.EMPLOYEES}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-brand-primary)] hover:underline"
            >
              <svg
                className="h-3.5 w-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                aria-hidden="true"
              >
                <line x1="19" y1="12" x2="5" y2="12" />
                <polyline points="12 19 5 12 12 5" />
              </svg>
              <span>Back to Employee Directory</span>
            </Link>
          </div>

          {/* Profile Header Card */}
          <section className="rounded-2xl border border-[var(--color-border-default)] bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex min-w-0 items-center gap-4">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-brand-accent)]/25 text-lg font-bold text-[var(--color-brand-primary)]">
                  {getEmployeeInitials(employee.fullName)}
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="truncate text-2xl font-bold tracking-tight text-[#00302A]">
                      {employee.fullName}
                    </h1>
                    <StatusBadge status={employee.status} />
                  </div>
                  <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                    <span className="font-mono font-semibold text-[var(--color-brand-primary)]">
                      {employee.employeeId}
                    </span>{" "}
                    · {employee.positionTitle} · {employee.departmentName} ·{" "}
                    {employee.facultyName}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-emerald-200 bg-[var(--color-brand-tint)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--color-brand-primary)]">
                      {employee.employmentType}
                    </span>
                    <span
                      className={[
                        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                        employee.linkedUserId
                          ? "border-emerald-200 bg-[var(--color-brand-tint)] text-[var(--color-brand-primary)]"
                          : "border-[var(--color-border-default)] bg-[var(--color-bg-muted)] text-[var(--color-text-muted)]",
                      ].join(" ")}
                    >
                      <svg
                        className="h-3 w-3"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        aria-hidden="true"
                      >
                        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                      </svg>
                      {employee.linkedUserId
                        ? `SSO Linked (${employee.ssoEmail ?? employee.linkedUserId})`
                        : "SSO Unlinked"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setActiveTab("account");
                    setIsEditing(false);
                  }}
                >
                  Manage Account Link
                </Button>
                {canEdit ? (
                  <button
                    type="button"
                    disabled={isMutating}
                    onClick={() => setIsArchiveModalOpen(true)}
                    className="inline-flex min-h-[36px] cursor-pointer items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-white px-3.5 py-1.5 text-xs font-semibold text-[var(--color-text-primary)] transition-colors hover:border-red-200 hover:bg-[var(--color-status-danger-bg)]/60 hover:text-[var(--color-status-danger)] disabled:opacity-50"
                  >
                    {employee.status === "Deactivated" || employee.status === "Archived"
                      ? "Restore / Archive"
                      : "Deactivate / Archive"}
                  </button>
                ) : null}
                {canEdit && (activeTab === "overview" || activeTab === "employment") ? (
                  <Button
                    type="button"
                    variant={isEditing ? "secondary" : "primary"}
                    size="sm"
                    disabled={isMutating}
                    onClick={() => setIsEditing((prev) => !prev)}
                  >
                    {isEditing ? "Cancel Edit" : "Edit Details"}
                  </Button>
                ) : null}
              </div>
            </div>

            {apiError ? (
              <div
                role="alert"
                className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-200 bg-[var(--color-status-danger-bg)] px-4 py-2.5 text-xs font-medium text-[var(--color-status-danger)]"
              >
                <span>{apiError}</span>
                <button
                  type="button"
                  onClick={() => setApiError(null)}
                  className="cursor-pointer font-semibold underline"
                >
                  Dismiss
                </button>
              </div>
            ) : null}

            {!canEdit ? (
              <div className="mt-4 rounded-xl border border-emerald-200 bg-[var(--color-brand-tint)]/70 px-4 py-2.5 text-xs text-[var(--color-brand-primary)]">
                <span className="font-semibold">Read-only access:</span> Department Heads can view
                employee details, documents metadata, and audit history. Contact HR Admin or Super
                Admin to update records or link university SSO accounts.
              </div>
            ) : null}
          </section>

          {/* Tab Switcher */}
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[var(--color-border-default)] bg-white p-1.5 w-fit">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setIsEditing(false);
                  }}
                  className={[
                    "cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors",
                    active
                      ? "bg-[var(--color-brand-accent)] text-[#043B2C]"
                      : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]",
                  ].join(" ")}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Tab: Overview */}
          {activeTab === "overview" ? (
            isEditing && canEdit ? (
              <OverviewEditForm
                key={`overview-${employee.employeeId}-${employee.updatedAt}`}
                employee={employee}
                allEmployees={employees}
                onCancel={() => setIsEditing(false)}
                onSave={handleSavePatch}
              />
            ) : (
              <div className="grid gap-6 lg:grid-cols-2">
                <section className="rounded-2xl border border-[var(--color-border-default)] bg-white p-6 shadow-xs">
                  <h2 className="text-sm font-bold text-[#00302A]">
                    Personal &amp; Contact Information
                  </h2>
                  <dl className="mt-4 divide-y divide-[var(--color-border-default)] text-sm">
                    <div className="flex items-center justify-between gap-4 py-3">
                      <dt className="text-xs text-[var(--color-text-muted)]">Full Name</dt>
                      <dd className="font-semibold text-[var(--color-text-primary)]">
                        {employee.fullName}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 py-3">
                      <dt className="text-xs text-[var(--color-text-muted)]">Employee ID</dt>
                      <dd className="font-mono text-xs font-semibold text-[var(--color-brand-primary)]">
                        {employee.employeeId}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 py-3">
                      <dt className="text-xs text-[var(--color-text-muted)]">Work Email</dt>
                      <dd className="font-semibold text-[var(--color-text-primary)]">
                        {employee.email}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 py-3">
                      <dt className="text-xs text-[var(--color-text-muted)]">Phone Number</dt>
                      <dd className="font-semibold text-[var(--color-text-primary)]">
                        {employee.phone}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 py-3">
                      <dt className="text-xs text-[var(--color-text-muted)]">Campus Location</dt>
                      <dd className="font-semibold text-[var(--color-text-primary)]">
                        {employee.campusLocation}
                      </dd>
                    </div>
                  </dl>
                </section>

                <section className="space-y-6">
                  <div className="rounded-2xl border border-[var(--color-border-default)] bg-white p-6 shadow-xs">
                    <h2 className="text-sm font-bold text-[#00302A]">
                      Emergency Contact (FR-EMP-002)
                    </h2>
                    {employee.emergencyContact ? (
                      <dl className="mt-4 divide-y divide-[var(--color-border-default)] text-sm">
                        <div className="flex items-center justify-between gap-4 py-3">
                          <dt className="text-xs text-[var(--color-text-muted)]">Contact Name</dt>
                          <dd className="font-semibold text-[var(--color-text-primary)]">
                            {employee.emergencyContact.name}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between gap-4 py-3">
                          <dt className="text-xs text-[var(--color-text-muted)]">Relationship</dt>
                          <dd className="font-semibold text-[var(--color-text-primary)]">
                            {employee.emergencyContact.relationship}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between gap-4 py-3">
                          <dt className="text-xs text-[var(--color-text-muted)]">Phone Number</dt>
                          <dd className="font-semibold text-[var(--color-text-primary)]">
                            {employee.emergencyContact.phone}
                          </dd>
                        </div>
                      </dl>
                    ) : (
                      <p className="mt-3 text-xs text-[var(--color-text-muted)]">
                        No emergency contact recorded yet.
                      </p>
                    )}
                  </div>

                  <div className="rounded-2xl border border-emerald-200 bg-[var(--color-brand-tint)]/70 p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-bold text-[#00302A]">
                          University SSO Account Link (FR-EMP-008)
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--color-brand-primary)]">
                          {employee.linkedUserId
                            ? `Linked to ${employee.ssoEmail ?? employee.linkedUserId}`
                            : "Not linked to a KIT University login account yet."}
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => setActiveTab("account")}
                      >
                        {employee.linkedUserId ? "Manage Link" : "Link Account"}
                      </Button>
                    </div>
                  </div>
                </section>
              </div>
            )
          ) : null}

          {/* Tab: Employment */}
          {activeTab === "employment" ? (
            isEditing && canEdit ? (
              <EmploymentEditForm
                key={`employment-${employee.employeeId}-${employee.updatedAt}`}
                employee={employee}
                allEmployees={employees}
                onCancel={() => setIsEditing(false)}
                onSave={handleSavePatch}
              />
            ) : (
              <section className="rounded-2xl border border-[var(--color-border-default)] bg-white p-6 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-[#00302A]">
                    Employment &amp; Organization Placement
                  </h2>
                  <StatusBadge status={employee.status} />
                </div>
                <dl className="mt-4 grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2">
                  <div className="flex items-center justify-between border-b border-[var(--color-border-default)] py-3">
                    <dt className="text-xs text-[var(--color-text-muted)]">Staff Category</dt>
                    <dd className="font-semibold text-[var(--color-text-primary)]">
                      {employee.staffCategory === "academic"
                        ? "Academic (Lecturer / Faculty)"
                        : "Administrative Staff"}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between border-b border-[var(--color-border-default)] py-3">
                    <dt className="text-xs text-[var(--color-text-muted)]">Employment Type</dt>
                    <dd className="font-semibold text-[var(--color-text-primary)]">
                      {employee.employmentType}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between border-b border-[var(--color-border-default)] py-3">
                    <dt className="text-xs text-[var(--color-text-muted)]">Faculty / Division</dt>
                    <dd className="font-semibold text-[var(--color-text-primary)]">
                      {employee.facultyName}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between border-b border-[var(--color-border-default)] py-3">
                    <dt className="text-xs text-[var(--color-text-muted)]">Department</dt>
                    <dd className="font-semibold text-[var(--color-text-primary)]">
                      {employee.departmentName}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between border-b border-[var(--color-border-default)] py-3">
                    <dt className="text-xs text-[var(--color-text-muted)]">Position / Title</dt>
                    <dd className="font-semibold text-[var(--color-text-primary)]">
                      {employee.positionTitle}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between border-b border-[var(--color-border-default)] py-3">
                    <dt className="text-xs text-[var(--color-text-muted)]">Direct Supervisor</dt>
                    <dd className="font-semibold text-[var(--color-text-primary)]">
                      {employee.supervisorName ?? "Unassigned"}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between border-b border-[var(--color-border-default)] py-3">
                    <dt className="text-xs text-[var(--color-text-muted)]">Start Date</dt>
                    <dd className="font-mono text-xs font-semibold text-[var(--color-text-primary)]">
                      {employee.startDate}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between border-b border-[var(--color-border-default)] py-3">
                    <dt className="text-xs text-[var(--color-text-muted)]">Last Updated</dt>
                    <dd className="font-mono text-xs text-[var(--color-text-secondary)]">
                      {employee.updatedAt.slice(0, 10)}
                    </dd>
                  </div>
                </dl>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border-default)] pt-4">
                  <p className="text-xs text-[var(--color-text-muted)]">
                    Soft-delete policy (BR-006): Records are deactivated or archived, never
                    permanently deleted.
                  </p>
                  {canEdit ? (
                    <button
                      type="button"
                      onClick={() => setIsArchiveModalOpen(true)}
                      className="cursor-pointer rounded-lg border border-[var(--color-border-strong)] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--color-text-primary)] transition-colors hover:border-red-200 hover:bg-[var(--color-status-danger-bg)]/60 hover:text-[var(--color-status-danger)]"
                    >
                      {employee.status === "Deactivated" || employee.status === "Archived"
                        ? "Restore / Change Status"
                        : "Deactivate / Archive"}
                    </button>
                  ) : null}
                </div>
              </section>
            )
          ) : null}

          {/* Tab: Documents */}
          {activeTab === "documents" ? (
            <section className="rounded-2xl border border-[var(--color-border-default)] bg-white p-6 shadow-xs">
              <div className="mb-4">
                <h2 className="text-sm font-bold text-[#00302A]">Employee Documents Vault</h2>
                <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                  Upload and manage restricted employee files with type and size validation
                  (FR-EMP-007).
                </p>
              </div>
              <EmployeeDocumentsPanel
                employee={employee}
                documents={docs}
                canManage={canEdit}
                isUploading={isUploadingDoc}
                onUpload={handleUploadDocument}
                onRemove={handleRemoveDocument}
              />
            </section>
          ) : null}

          {/* Tab: Account Link */}
          {activeTab === "account" ? (
            <section className="rounded-2xl border border-[var(--color-border-default)] bg-white p-6 shadow-xs">
              <h2 className="mb-4 text-sm font-bold text-[#00302A]">
                University SSO Account Linking (FR-EMP-008)
              </h2>
              <AccountLinkPanel
                employee={employee}
                allEmployees={employees}
                canManage={canEdit}
                onLink={handleLinkSso}
                onUnlink={handleUnlinkSso}
              />
            </section>
          ) : null}

          {/* Tab: Audit Log */}
          {activeTab === "audit" ? (
            <section className="rounded-2xl border border-[var(--color-border-default)] bg-white p-6 shadow-xs">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#00302A]">Profile Audit Trail</h2>
                <span className="font-mono text-xs text-[var(--color-text-muted)]">
                  {employeeAudits.length} event{employeeAudits.length === 1 ? "" : "s"}
                </span>
              </div>
              {employeeAudits.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[var(--color-border-strong)] bg-[var(--color-bg-canvas)] px-6 py-10 text-center text-xs text-[var(--color-text-muted)]">
                  No audit events recorded for this employee yet.
                </div>
              ) : (
                <ul className="divide-y divide-[var(--color-border-default)] rounded-xl border border-[var(--color-border-default)]">
                  {employeeAudits.map((entry) => (
                    <li
                      key={entry.auditId}
                      className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-[var(--color-brand-tint)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--color-brand-primary)]">
                          {entry.action}
                        </span>
                        <span className="text-[var(--color-text-primary)]">{entry.summary}</span>
                      </div>
                      <span className="font-mono text-[11px] text-[var(--color-text-muted)]">
                        {entry.timestamp.slice(0, 10)} · {entry.actorName}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ) : null}

          <ArchiveEmployeeModal
            employee={isArchiveModalOpen ? employee : null}
            isSubmitting={isMutating}
            onClose={() => setIsArchiveModalOpen(false)}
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
      )}
    </RoleGuard>
  );
}

export default function EmployeeProfilePage() {
  return (
    <React.Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-6 w-48 animate-pulse rounded-lg bg-[var(--color-bg-muted)]" />
          <div className="h-36 animate-pulse rounded-2xl border border-[var(--color-border-default)] bg-white" />
          <div className="h-64 animate-pulse rounded-2xl border border-[var(--color-border-default)] bg-white" />
        </div>
      }
    >
      <EmployeeProfileContent />
    </React.Suspense>
  );
}
