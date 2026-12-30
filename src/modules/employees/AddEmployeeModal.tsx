"use client";

import * as React from "react";
import { Button, Input, Select } from "@/components/common";
import type { StaffCategory } from "@/types/contracts";
import {
  EMPLOYMENT_TYPE_OPTIONS,
  FACULTY_DEPARTMENTS_MAP,
  FACULTY_OPTIONS,
  getNextEmployeeId,
  RELATIONSHIP_OPTIONS,
  UNIVERSITY_SSO_ACCOUNTS,
  type EmployeeDirectoryRecord,
} from "./employee-data";

interface AddEmployeeModalProps {
  isOpen: boolean;
  existingEmployees: EmployeeDirectoryRecord[];
  onClose: () => void;
  onCreate: (employee: EmployeeDirectoryRecord) => void;
}

const DEFAULT_FACULTY = FACULTY_OPTIONS[0] ?? "Computer Science & Engineering";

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

function AddEmployeeForm({
  suggestedId,
  existingEmployees,
  onClose,
  onCreate,
}: {
  suggestedId: string;
  existingEmployees: EmployeeDirectoryRecord[];
  onClose: () => void;
  onCreate: (employee: EmployeeDirectoryRecord) => void;
}) {
  const initialFaculty = Object.keys(FACULTY_DEPARTMENTS_MAP)[0] ?? DEFAULT_FACULTY;
  const initialDepartment = FACULTY_DEPARTMENTS_MAP[initialFaculty]?.[0] ?? "Software Engineering";

  const [employeeId, setEmployeeId] = React.useState(suggestedId);
  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("+855 ");
  const [staffCategory, setStaffCategory] = React.useState<StaffCategory>("academic");
  const [facultyName, setFacultyName] = React.useState(initialFaculty);
  const [departmentName, setDepartmentName] = React.useState(initialDepartment);
  const [positionTitle, setPositionTitle] = React.useState("Lecturer");
  const [employmentType, setEmploymentType] = React.useState("Full-Time");
  const [supervisorId, setSupervisorId] = React.useState("emp-001");
  const [startDate, setStartDate] = React.useState("2026-05-01");
  const [campusLocation, setCampusLocation] = React.useState("Kirirom Campus · Bldg A-204");
  const [emergencyName, setEmergencyName] = React.useState("");
  const [emergencyRelationship, setEmergencyRelationship] = React.useState("Spouse");
  const [emergencyPhone, setEmergencyPhone] = React.useState("+855 ");
  const [linkImmediately, setLinkImmediately] = React.useState(false);
  const [selectedUserId, setSelectedUserId] = React.useState("");
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});
  const [submitSummary, setSubmitSummary] = React.useState<string | null>(null);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const linkedUserIds = React.useMemo(
    () =>
      new Set(
        existingEmployees.map((emp) => emp.linkedUserId).filter((id): id is string => Boolean(id))
      ),
    [existingEmployees]
  );

  const availableSsoAccounts = React.useMemo(
    () => UNIVERSITY_SSO_ACCOUNTS.filter((acc) => !linkedUserIds.has(acc.userId)),
    [linkedUserIds]
  );

  const supervisorOptions = React.useMemo(() => {
    const base = [{ value: "emp-001", label: "Dr. Sokha Chan (Super Admin)" }];
    for (const emp of existingEmployees) {
      if (emp.status === "Active") {
        base.push({
          value: emp.employeeId,
          label: `${emp.fullName} (${emp.departmentName})`,
        });
      }
    }
    return base;
  }, [existingEmployees]);

  const departmentOptions = (FACULTY_DEPARTMENTS_MAP[facultyName] ?? [departmentName]).map(
    (dept) => ({
      label: dept,
      value: dept,
    })
  );

  const clearError = (key: string) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
    if (submitSummary) setSubmitSummary(null);
  };

  const handleFacultyChange = (nextFaculty: string) => {
    setFacultyName(nextFaculty);
    const nextDepts = FACULTY_DEPARTMENTS_MAP[nextFaculty] ?? [];
    setDepartmentName(nextDepts[0] ?? "");
    clearError("facultyName");
    clearError("departmentName");
  };

  const handleToggleLink = (checked: boolean) => {
    setLinkImmediately(checked);
    if (checked && !selectedUserId && availableSsoAccounts[0]) {
      setSelectedUserId(availableSsoAccounts[0].userId);
    }
    clearError("selectedUserId");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};

    const normalizedId = employeeId.trim().toUpperCase();
    const trimmedName = fullName.trim();
    const normalizedEmail = email.trim().toLowerCase();
    const trimmedPhone = phone.trim();
    const trimmedPosition = positionTitle.trim();
    const trimmedEmergencyName = emergencyName.trim();
    const trimmedEmergencyPhone = emergencyPhone.trim();

    if (!normalizedId) {
      errors.employeeId = "Employee ID is required.";
    } else if (!/^KIT-EMP-\d{3,}$/i.test(normalizedId)) {
      errors.employeeId = "Use the KIT format, e.g. KIT-EMP-111.";
    } else if (existingEmployees.some((emp) => emp.employeeId.toUpperCase() === normalizedId)) {
      errors.employeeId = `Employee ID ${normalizedId} already exists. Each staff member must have a unique ID (BR-002).`;
    }

    if (trimmedName.length < 2) {
      errors.fullName = "Full name must be at least 2 characters.";
    }

    if (!normalizedEmail) {
      errors.email = "Work email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      errors.email = "Enter a valid university email address.";
    } else if (existingEmployees.some((emp) => emp.email.toLowerCase() === normalizedEmail)) {
      errors.email = "This work email is already assigned to another employee profile.";
    }

    if (trimmedPhone.replace(/\D/g, "").length < 7) {
      errors.phone = "Enter a valid phone number (at least 7 digits).";
    }

    if (!departmentName) {
      errors.departmentName = "Please select a department.";
    }

    if (!trimmedPosition) {
      errors.positionTitle = "Position / title is required.";
    }

    if (!startDate) {
      errors.startDate = "Start date is required.";
    }

    if (trimmedEmergencyName.length < 2) {
      errors.emergencyName = "Emergency contact name is required.";
    }

    if (trimmedEmergencyPhone.replace(/\D/g, "").length < 7) {
      errors.emergencyPhone = "Enter a valid emergency phone number.";
    }

    const chosenSsoAccount = linkImmediately
      ? availableSsoAccounts.find((acc) => acc.userId === selectedUserId) ?? null
      : null;

    if (linkImmediately && !chosenSsoAccount) {
      errors.selectedUserId = "Select an available KIT University SSO account to link.";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setSubmitSummary(
        `Please resolve ${Object.keys(errors).length} validation ${
          Object.keys(errors).length === 1 ? "issue" : "issues"
        } before creating this employee profile.`
      );
      return;
    }

    const nameParts = trimmedName.replace(/^(Dr\.|Prof\.)\s+/i, "").split(/\s+/);
    const firstName = nameParts[0] ?? trimmedName;
    const lastName = nameParts.slice(1).join(" ") || firstName;
    const supervisorMatch = existingEmployees.find((emp) => emp.employeeId === supervisorId);
    const now = new Date().toISOString();

    const newEmployee: EmployeeDirectoryRecord = {
      employeeId: normalizedId,
      linkedUserId: chosenSsoAccount ? chosenSsoAccount.userId : null,
      ssoEmail: chosenSsoAccount ? `sso:${chosenSsoAccount.email}` : null,
      firstName,
      lastName,
      fullName: trimmedName,
      email: normalizedEmail,
      phone: trimmedPhone,
      staffCategory,
      facultyId: `fac-${facultyName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      facultyName,
      departmentId: `dept-${departmentName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      departmentName,
      positionId: `pos-${trimmedPosition.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      positionTitle: trimmedPosition,
      employmentType,
      supervisorId: supervisorId || null,
      supervisorName: supervisorMatch?.fullName ?? "Dr. Sokha Chan",
      startDate,
      status: chosenSsoAccount ? "Active" : "Pending",
      campusLocation: campusLocation.trim() || "Kirirom Campus",
      emergencyContact: {
        name: trimmedEmergencyName,
        relationship: emergencyRelationship,
        phone: trimmedEmergencyPhone,
      },
      documentsCount: 0,
      createdAt: now,
      updatedAt: now,
    };

    onCreate(newEmployee);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-employee-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[var(--color-border-default)] bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[var(--color-border-default)] px-6 py-5">
          <div>
            <h2
              id="add-employee-modal-title"
              className="font-[var(--font-heading)] text-lg font-bold text-[#00302A]"
            >
              Add New Employee Profile
            </h2>
            <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
              Auto-generates unique KIT employee ID and preserves full audit trail (FR-EMP-001)
            </p>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5 text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text-primary)]"
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
            {submitSummary ? (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-[var(--color-status-danger-bg)] px-4 py-3 text-xs font-medium text-[var(--color-status-danger)]"
              >
                <svg
                  className="mt-0.5 h-4 w-4 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                <span>{submitSummary}</span>
              </div>
            ) : null}

            {/* Section 1: Identity & Contact */}
            <fieldset className="space-y-4">
              <legend className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-brand-primary)]">
                1 · Identity &amp; Contact
              </legend>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Employee ID"
                  required
                  value={employeeId}
                  onChange={(e) => {
                    setEmployeeId(e.target.value.toUpperCase());
                    clearError("employeeId");
                  }}
                  placeholder="KIT-EMP-111"
                  helperText="Unique identifier (try KIT-EMP-101 to test BR-002 check)"
                  error={fieldErrors.employeeId}
                  className="font-mono uppercase"
                />
                <Input
                  label="Full Name"
                  required
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    clearError("fullName");
                  }}
                  placeholder="e.g. Virak Rath"
                  error={fieldErrors.fullName}
                />
                <Input
                  label="Work Email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearError("email");
                  }}
                  placeholder="name@kit.edu.kh"
                  error={fieldErrors.email}
                />
                <Input
                  label="Phone Number"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    clearError("phone");
                  }}
                  placeholder="+855 12 000 000"
                  error={fieldErrors.phone}
                />
              </div>
            </fieldset>

            {/* Section 2: Employment & Placement */}
            <fieldset className="space-y-4 border-t border-[var(--color-border-default)] pt-5">
              <legend className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-brand-primary)]">
                2 · Employment &amp; Placement
              </legend>
              <div className="grid gap-4 sm:grid-cols-2">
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
                  error={fieldErrors.departmentName}
                  onChange={(e) => {
                    setDepartmentName(e.target.value);
                    clearError("departmentName");
                  }}
                />
                <Input
                  label="Position / Title"
                  required
                  value={positionTitle}
                  onChange={(e) => {
                    setPositionTitle(e.target.value);
                    clearError("positionTitle");
                  }}
                  placeholder="Lecturer"
                  error={fieldErrors.positionTitle}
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
                  error={fieldErrors.startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    clearError("startDate");
                  }}
                />
                <Input
                  label="Campus Location"
                  value={campusLocation}
                  onChange={(e) => setCampusLocation(e.target.value)}
                  placeholder="Kirirom Campus · Bldg A-204"
                />
              </div>
            </fieldset>

            {/* Section 3: Emergency Contact */}
            <fieldset className="space-y-4 border-t border-[var(--color-border-default)] pt-5">
              <legend className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-brand-primary)]">
                3 · Emergency Contact (FR-EMP-002)
              </legend>
              <div className="grid gap-4 sm:grid-cols-3">
                <Input
                  label="Contact Name"
                  required
                  value={emergencyName}
                  onChange={(e) => {
                    setEmergencyName(e.target.value);
                    clearError("emergencyName");
                  }}
                  placeholder="Full name"
                  error={fieldErrors.emergencyName}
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
                  onChange={(e) => {
                    setEmergencyPhone(e.target.value);
                    clearError("emergencyPhone");
                  }}
                  placeholder="+855 12 000 000"
                  error={fieldErrors.emergencyPhone}
                />
              </div>
            </fieldset>

            {/* Section 4: University SSO Account Link */}
            <section className="space-y-3 rounded-xl border border-[var(--color-border-default)] bg-[var(--color-bg-canvas)] p-4">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={linkImmediately}
                  onChange={(e) => handleToggleLink(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded accent-[var(--color-brand-primary)]"
                />
                <div>
                  <span className="text-sm font-semibold text-[#00302A]">
                    Link immediately to existing KIT University SSO account
                  </span>
                  <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                    Linked profiles start as <strong className="text-[var(--color-brand-primary)]">Active</strong>. Leave unchecked to keep the profile in <strong className="text-[var(--color-status-warning)]">Pending</strong> state until linked or invited (BR-001).
                  </p>
                </div>
              </label>

              {linkImmediately ? (
                availableSsoAccounts.length > 0 ? (
                  <div className="pt-1">
                    <Select
                      label="Available University SSO Account"
                      required
                      value={selectedUserId}
                      error={fieldErrors.selectedUserId}
                      options={availableSsoAccounts.map((acc) => ({
                        value: acc.userId,
                        label: `${acc.fullName} — ${acc.email} (${acc.accountStatus})`,
                      }))}
                      placeholder="Select a university account..."
                      onChange={(e) => {
                        setSelectedUserId(e.target.value);
                        clearError("selectedUserId");
                      }}
                    />
                  </div>
                ) : (
                  <p className="rounded-lg border border-amber-200 bg-[var(--color-status-warning-bg)] px-3 py-2 text-xs text-[var(--color-status-warning)]">
                    No unlinked university SSO accounts remain in the directory. Uncheck this option to create the profile in Pending state.
                  </p>
                )
              ) : null}
            </section>
          </div>

          {/* Sticky Footer */}
          <div className="flex items-center justify-end gap-3 border-t border-[var(--color-border-default)] bg-[var(--color-bg-canvas)] px-6 py-4">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Create Employee
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function AddEmployeeModal({
  isOpen,
  existingEmployees,
  onClose,
  onCreate,
}: AddEmployeeModalProps) {
  if (!isOpen) return null;
  const suggestedId = getNextEmployeeId(existingEmployees);
  return (
    <AddEmployeeForm
      key={suggestedId}
      suggestedId={suggestedId}
      existingEmployees={existingEmployees}
      onClose={onClose}
      onCreate={onCreate}
    />
  );
}
