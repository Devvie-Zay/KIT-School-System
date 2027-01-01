import type { AuditLogEntry, AuthUser } from "@/types/contracts";

export type AdminAuditAction =
  | "ADMIN_INVITED"
  | "ADMIN_INVITE_RESENT"
  | "ADMIN_ROLE_UPDATED"
  | "ADMIN_DEACTIVATED"
  | "ADMIN_REACTIVATED"
  | "ADMIN_ACTIVATED";

export type EmployeeAuditAction =
  | "EMPLOYEE_CREATED"
  | "EMPLOYEE_UPDATED"
  | "EMPLOYEE_SSO_LINKED"
  | "EMPLOYEE_SSO_UNLINKED"
  | "EMPLOYEE_STATUS_CHANGED"
  | "EMPLOYEE_DOCUMENT_ADDED"
  | "EMPLOYEE_DOCUMENT_REMOVED";

export type HrmsAuditAction = AdminAuditAction | EmployeeAuditAction;

export function createAuditEvent(params: {
  actor: Pick<AuthUser, "userId" | "fullName"> | null;
  action: HrmsAuditAction;
  targetEntity: string;
  targetId: string;
  summary: string;
}): AuditLogEntry {
  return {
    auditId: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    actorUserId: params.actor?.userId ?? "system",
    actorName: params.actor?.fullName ?? "System",
    action: params.action,
    targetEntity: params.targetEntity,
    targetId: params.targetId,
    timestamp: new Date().toISOString(),
    summary: params.summary,
  };
}
