/**
 * Shared TypeScript API & Domain Contracts for KIT HRMS (Team 9).
 * Aligned with KIT-HRMS-SRS-001 (v1.2) and Team 9 naming/status rules.
 */

export type HrmsRole =
  | "superAdmin"
  | "admin"
  | "hrAdmin"
  | "departmentHead"
  | "employee"
  | "lecturer"
  | "payrollOfficer";

/**
 * Team 9 Rule 3: Use the exact same 8 status tags everywhere.
 */
export type RecordStatus =
  | "Draft"
  | "Pending"
  | "Approved"
  | "Rejected"
  | "Active"
  | "Expired"
  | "Deactivated"
  | "Archived";

export interface AuthUser {
  userId: string;
  fullName: string;
  email: string;
  roles: HrmsRole[];
  departmentId?: string | null;
  employeeId?: string | null;
}

export interface AuthSession {
  accessToken: string;
  user: AuthUser;
}

/* ---------------- Admin Management (FR-ADM-001..007) ---------------- */

export interface AdminAccount {
  adminId: string;
  userId?: string | null;
  fullName: string;
  email: string;
  role: "superAdmin" | "admin" | "hrAdmin";
  permissions: string[];
  status: Extract<RecordStatus, "Pending" | "Active" | "Deactivated" | "Expired">;
  invitationExpiresAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface InviteAdminPayload {
  fullName: string;
  email: string;
  role: "admin" | "hrAdmin";
  permissions: string[];
}

export interface ActivationStatusResponse {
  token: string;
  state: "valid" | "expired" | "used";
  email?: string;
  role?: HrmsRole;
  expiresAt?: string;
}

/* ---------------- Employee & Lecturer Management (FR-EMP / FR-ACA) ---------------- */

export type StaffCategory = "academic" | "administrative";

export interface EmergencyContact {
  name: string;
  relationship: string;
  phone: string;
}

export interface EmployeeProfile {
  employeeId: string;
  linkedUserId?: string | null;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  staffCategory: StaffCategory;
  facultyId?: string | null;
  departmentId: string;
  departmentName?: string;
  positionId: string;
  positionTitle?: string;
  employmentType: string;
  supervisorId?: string | null;
  startDate: string;
  status: Extract<RecordStatus, "Pending" | "Active" | "Deactivated" | "Archived">;
  emergencyContact?: EmergencyContact;
  createdAt: string;
  updatedAt: string;
}

export interface EmployeeDocument {
  documentId: string;
  employeeId: string;
  fileName: string;
  documentType: string;
  uploadedAt: string;
  uploadedBy: string;
}

export interface TeachingAssignmentRef {
  assignmentId: string;
  subjectCode: string;
  subjectName: string;
  classSection: string;
  semester: string;
  academicYear: string;
  weeklyHours: number;
}

export interface LecturerProfile {
  employeeId: string;
  academicLecturerId?: string | null;
  academicRank: string;
  qualifications: string[];
  specialization: string;
  yearsOfExperience: number;
  teachingAssignments: TeachingAssignmentRef[];
  totalWeeklyHours: number;
}

/* ---------------- Organization & HR Setup (FR-ORG / FR-SET / FR-SCH) ---------------- */

export interface Faculty {
  facultyId: string;
  code: string;
  name: string;
  status: Extract<RecordStatus, "Active" | "Deactivated">;
}

export interface Department {
  departmentId: string;
  facultyId: string;
  code: string;
  name: string;
  departmentHeadId?: string | null;
  departmentHeadName?: string;
  status: Extract<RecordStatus, "Active" | "Deactivated">;
}

export interface Position {
  positionId: string;
  title: string;
  departmentId?: string | null;
  staffCategory: StaffCategory;
  status: Extract<RecordStatus, "Active" | "Deactivated">;
}

export interface LeaveTypeRule {
  leaveTypeId: string;
  name: string;
  annualEntitlementDays: number;
  requiresApprovalChain: ("departmentHead" | "hrAdmin")[];
  status: Extract<RecordStatus, "Active" | "Deactivated">;
}

export interface WorkSchedule {
  scheduleId: string;
  name: string;
  staffCategory: StaffCategory;
  workingDays: ("Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun")[];
  shiftStart: string; // "HH:mm"
  shiftEnd: string;   // "HH:mm"
  gracePeriodMinutes: number;
  status: Extract<RecordStatus, "Active" | "Deactivated">;
}

export interface PublicHoliday {
  holidayId: string;
  name: string;
  date: string; // YYYY-MM-DD
  endDate?: string | null;
  isUniversityClosure: boolean;
  academicYear: string;
}

/* ---------------- Shared Audit & API Envelopes ---------------- */

export interface AuditLogEntry {
  auditId: string;
  actorUserId: string;
  actorName: string;
  action: string;
  targetEntity: string;
  targetId: string;
  timestamp: string;
  summary?: string;
}

export interface ApiError {
  statusCode: number;
  message: string;
  code?: string;
  fieldErrors?: Record<string, string[]>;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}
