"use client";

import * as React from "react";
import { createAuditEvent } from "@/lib/audit";
import type { AuditLogEntry, AuthUser, EmployeeDocument } from "@/types/contracts";
import {
  INITIAL_EMPLOYEE_DOCUMENTS,
  INITIAL_EMPLOYEES,
  type EmployeeDirectoryRecord,
  type UniversityUserAccount,
} from "./employee-data";

const EMPLOYEES_STORAGE_KEY = "kit_hrms_employees_v1";
const AUDITS_STORAGE_KEY = "kit_hrms_employee_audits_v1";
const DOCS_STORAGE_KEY = "kit_hrms_employee_docs_v1";

const INITIAL_EMPLOYEE_AUDITS: AuditLogEntry[] = [
  {
    auditId: "aud-seed-101",
    actorUserId: "usr-001",
    actorName: "Dr. Sokha Chan",
    action: "EMPLOYEE_SSO_LINKED",
    targetEntity: "EmployeeProfile",
    targetId: "KIT-EMP-101",
    timestamp: "2026-04-10T09:15:00Z",
    summary: "Linked KIT-EMP-101 to university account sso:rithy.pich@kit.edu.kh",
  },
  {
    auditId: "aud-seed-102",
    actorUserId: "usr-001",
    actorName: "Dr. Sokha Chan",
    action: "EMPLOYEE_UPDATED",
    targetEntity: "EmployeeProfile",
    targetId: "KIT-EMP-102",
    timestamp: "2026-04-12T10:30:00Z",
    summary: "Updated campus office location and emergency contact phone",
  },
  {
    auditId: "aud-seed-106",
    actorUserId: "usr-102",
    actorName: "Malis Kem",
    action: "EMPLOYEE_CREATED",
    targetEntity: "EmployeeProfile",
    targetId: "KIT-EMP-106",
    timestamp: "2026-03-20T09:00:00Z",
    summary: "Created employee profile in Pending state (awaiting university SSO link)",
  },
  {
    auditId: "aud-seed-109",
    actorUserId: "usr-102",
    actorName: "Malis Kem",
    action: "EMPLOYEE_STATUS_CHANGED",
    targetEntity: "EmployeeProfile",
    targetId: "KIT-EMP-109",
    timestamp: "2026-02-28T17:00:00Z",
    summary: "Soft-deactivated employee profile and unlinked university SSO session",
  },
  {
    auditId: "aud-seed-110",
    actorUserId: "usr-001",
    actorName: "Dr. Sokha Chan",
    action: "EMPLOYEE_STATUS_CHANGED",
    targetEntity: "EmployeeProfile",
    targetId: "KIT-EMP-110",
    timestamp: "2025-12-15T16:30:00Z",
    summary: "Archived historical employee record (no hard delete per BR-006)",
  },
];

let cachedEmployees: EmployeeDirectoryRecord[] = INITIAL_EMPLOYEES;
let cachedAudits: AuditLogEntry[] = INITIAL_EMPLOYEE_AUDITS;
let cachedDocs: Record<string, EmployeeDocument[]> = INITIAL_EMPLOYEE_DOCUMENTS;
let isHydrated = false;
const listeners = new Set<() => void>();

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function hydrateFromStorage() {
  if (isHydrated || typeof window === "undefined") return;
  isHydrated = true;
  try {
    const rawEmployees = window.localStorage.getItem(EMPLOYEES_STORAGE_KEY);
    if (rawEmployees) {
      const parsed = JSON.parse(rawEmployees) as EmployeeDirectoryRecord[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        cachedEmployees = parsed;
      }
    }
  } catch {
    cachedEmployees = INITIAL_EMPLOYEES;
  }

  try {
    const rawAudits = window.localStorage.getItem(AUDITS_STORAGE_KEY);
    if (rawAudits) {
      const parsed = JSON.parse(rawAudits) as AuditLogEntry[];
      if (Array.isArray(parsed)) {
        cachedAudits = parsed;
      }
    }
  } catch {
    cachedAudits = INITIAL_EMPLOYEE_AUDITS;
  }

  try {
    const rawDocs = window.localStorage.getItem(DOCS_STORAGE_KEY);
    if (rawDocs) {
      const parsed = JSON.parse(rawDocs) as Record<string, EmployeeDocument[]>;
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        cachedDocs = parsed;
      }
    }
  } catch {
    cachedDocs = INITIAL_EMPLOYEE_DOCUMENTS;
  }
}

function persistEmployees(next: EmployeeDirectoryRecord[]) {
  cachedEmployees = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(EMPLOYEES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors in dev preview
    }
  }
}

function persistAudits(next: AuditLogEntry[]) {
  cachedAudits = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(AUDITS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors in dev preview
    }
  }
}

function persistDocs(next: Record<string, EmployeeDocument[]>) {
  cachedDocs = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(DOCS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors in dev preview
    }
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const handleStorage = (event: StorageEvent) => {
    if (
      event.key === EMPLOYEES_STORAGE_KEY ||
      event.key === AUDITS_STORAGE_KEY ||
      event.key === DOCS_STORAGE_KEY
    ) {
      isHydrated = false;
      hydrateFromStorage();
      listener();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

function getClientEmployeesSnapshot(): EmployeeDirectoryRecord[] {
  hydrateFromStorage();
  return cachedEmployees;
}

function getServerEmployeesSnapshot(): EmployeeDirectoryRecord[] {
  return INITIAL_EMPLOYEES;
}

function getClientAuditsSnapshot(): AuditLogEntry[] {
  hydrateFromStorage();
  return cachedAudits;
}

function getServerAuditsSnapshot(): AuditLogEntry[] {
  return INITIAL_EMPLOYEE_AUDITS;
}

function getClientDocsSnapshot(): Record<string, EmployeeDocument[]> {
  hydrateFromStorage();
  return cachedDocs;
}

function getServerDocsSnapshot(): Record<string, EmployeeDocument[]> {
  return INITIAL_EMPLOYEE_DOCUMENTS;
}

type ActorRef = Pick<AuthUser, "userId" | "fullName"> | null;

export function addEmployeeRecord(record: EmployeeDirectoryRecord, actor: ActorRef) {
  hydrateFromStorage();
  const nextEmployees = [record, ...cachedEmployees];
  const createdEvent = createAuditEvent({
    actor,
    action: "EMPLOYEE_CREATED",
    targetEntity: "EmployeeProfile",
    targetId: record.employeeId,
    summary: `Created ${record.fullName} (${record.positionTitle}, ${record.departmentName}) in ${record.status} state`,
  });
  const newEvents = [createdEvent];
  if (record.linkedUserId && record.ssoEmail) {
    newEvents.unshift(
      createAuditEvent({
        actor,
        action: "EMPLOYEE_SSO_LINKED",
        targetEntity: "EmployeeProfile",
        targetId: record.employeeId,
        summary: `Linked immediately to university account ${record.ssoEmail}`,
      })
    );
  }
  persistEmployees(nextEmployees);
  persistAudits([...newEvents, ...cachedAudits]);
  emitChange();
}

export function updateEmployeeRecord(
  employeeId: string,
  patch: Partial<EmployeeDirectoryRecord>,
  actor: ActorRef,
  summary: string
) {
  hydrateFromStorage();
  const now = new Date().toISOString();
  const nextEmployees = cachedEmployees.map((emp) =>
    emp.employeeId === employeeId ? { ...emp, ...patch, updatedAt: now } : emp
  );
  const auditEvent = createAuditEvent({
    actor,
    action: "EMPLOYEE_UPDATED",
    targetEntity: "EmployeeProfile",
    targetId: employeeId,
    summary,
  });
  persistEmployees(nextEmployees);
  persistAudits([auditEvent, ...cachedAudits]);
  emitChange();
}

export function linkEmployeeSsoAccount(
  employeeId: string,
  account: UniversityUserAccount,
  activateIfPending: boolean,
  actor: ActorRef
) {
  hydrateFromStorage();
  const now = new Date().toISOString();
  const ssoEmail = `sso:${account.email}`;
  let transitionedToActive = false;

  const nextEmployees = cachedEmployees.map((emp) => {
    if (emp.employeeId !== employeeId) return emp;
    const nextStatus =
      activateIfPending && emp.status === "Pending" ? "Active" : emp.status;
    if (nextStatus !== emp.status) transitionedToActive = true;
    return {
      ...emp,
      linkedUserId: account.userId,
      ssoEmail,
      status: nextStatus,
      updatedAt: now,
    };
  });

  const events: AuditLogEntry[] = [
    createAuditEvent({
      actor,
      action: "EMPLOYEE_SSO_LINKED",
      targetEntity: "EmployeeProfile",
      targetId: employeeId,
      summary: `Linked university SSO account ${ssoEmail} (${account.userId})${
        transitionedToActive ? " and activated profile (Pending → Active)" : ""
      }`,
    }),
  ];

  persistEmployees(nextEmployees);
  persistAudits([...events, ...cachedAudits]);
  emitChange();
}

export function unlinkEmployeeSsoAccount(employeeId: string, actor: ActorRef) {
  hydrateFromStorage();
  const now = new Date().toISOString();
  const target = cachedEmployees.find((emp) => emp.employeeId === employeeId);
  const previousEmail = target?.ssoEmail ?? target?.linkedUserId ?? "unknown account";

  const nextEmployees = cachedEmployees.map((emp) =>
    emp.employeeId === employeeId
      ? { ...emp, linkedUserId: null, ssoEmail: null, updatedAt: now }
      : emp
  );

  const auditEvent = createAuditEvent({
    actor,
    action: "EMPLOYEE_SSO_UNLINKED",
    targetEntity: "EmployeeProfile",
    targetId: employeeId,
    summary: `Unlinked university SSO account ${previousEmail}`,
  });

  persistEmployees(nextEmployees);
  persistAudits([auditEvent, ...cachedAudits]);
  emitChange();
}

export function changeEmployeeStatus(
  employeeId: string,
  nextStatus: "Active" | "Deactivated" | "Archived",
  reason: string,
  unlinkSso: boolean,
  actor: ActorRef
) {
  hydrateFromStorage();
  const now = new Date().toISOString();
  const target = cachedEmployees.find((emp) => emp.employeeId === employeeId);
  const prevStatus = target?.status ?? "Active";
  const hadLinkedSso = Boolean(target?.linkedUserId);
  const previousEmail = target?.ssoEmail ?? target?.linkedUserId ?? "unknown account";

  const nextEmployees = cachedEmployees.map((emp) => {
    if (emp.employeeId !== employeeId) return emp;
    return {
      ...emp,
      status: nextStatus,
      ...(unlinkSso ? { linkedUserId: null, ssoEmail: null } : {}),
      updatedAt: now,
    };
  });

  const events: AuditLogEntry[] = [
    createAuditEvent({
      actor,
      action: "EMPLOYEE_STATUS_CHANGED",
      targetEntity: "EmployeeProfile",
      targetId: employeeId,
      summary: `Changed status ${prevStatus} → ${nextStatus} (${reason.trim()})`,
    }),
  ];

  if (unlinkSso && hadLinkedSso) {
    events.push(
      createAuditEvent({
        actor,
        action: "EMPLOYEE_SSO_UNLINKED",
        targetEntity: "EmployeeProfile",
        targetId: employeeId,
        summary: `Unlinked university SSO account ${previousEmail} during ${nextStatus.toLowerCase()} workflow`,
      })
    );
  }

  persistEmployees(nextEmployees);
  persistAudits([...events, ...cachedAudits]);
  emitChange();
}

export function addEmployeeDocument(
  employeeId: string,
  doc: { fileName: string; documentType: string },
  actor: ActorRef
): EmployeeDocument {
  hydrateFromStorage();
  const now = new Date().toISOString();
  const newDoc: EmployeeDocument = {
    documentId: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    employeeId,
    fileName: doc.fileName,
    documentType: doc.documentType,
    uploadedAt: now.slice(0, 10),
    uploadedBy: actor?.fullName ?? "HR Admin",
  };

  const existingDocs = cachedDocs[employeeId] ?? [];
  const nextList = [newDoc, ...existingDocs];
  const nextDocs = { ...cachedDocs, [employeeId]: nextList };
  const nextEmployees = cachedEmployees.map((emp) =>
    emp.employeeId === employeeId
      ? { ...emp, documentsCount: nextList.length, updatedAt: now }
      : emp
  );

  const auditEvent = createAuditEvent({
    actor,
    action: "EMPLOYEE_DOCUMENT_ADDED",
    targetEntity: "EmployeeDocument",
    targetId: employeeId,
    summary: `Uploaded "${newDoc.fileName}" (${newDoc.documentType}, restricted HR access)`,
  });

  persistDocs(nextDocs);
  persistEmployees(nextEmployees);
  persistAudits([auditEvent, ...cachedAudits]);
  emitChange();
  return newDoc;
}

export function removeEmployeeDocument(
  employeeId: string,
  documentId: string,
  actor: ActorRef
) {
  hydrateFromStorage();
  const now = new Date().toISOString();
  const existingDocs = cachedDocs[employeeId] ?? [];
  const targetDoc = existingDocs.find((d) => d.documentId === documentId);
  const nextList = existingDocs.filter((d) => d.documentId !== documentId);
  const nextDocs = { ...cachedDocs, [employeeId]: nextList };
  const nextEmployees = cachedEmployees.map((emp) =>
    emp.employeeId === employeeId
      ? { ...emp, documentsCount: nextList.length, updatedAt: now }
      : emp
  );

  const auditEvent = createAuditEvent({
    actor,
    action: "EMPLOYEE_DOCUMENT_REMOVED",
    targetEntity: "EmployeeDocument",
    targetId: employeeId,
    summary: `Removed document "${targetDoc?.fileName ?? documentId}"`,
  });

  persistDocs(nextDocs);
  persistEmployees(nextEmployees);
  persistAudits([auditEvent, ...cachedAudits]);
  emitChange();
}

export function replaceEmployeesFromApi(records: EmployeeDirectoryRecord[]) {
  hydrateFromStorage();
  persistEmployees(records);
  emitChange();
}

export function useEmployeeDirectory() {
  const employees = React.useSyncExternalStore(
    subscribe,
    getClientEmployeesSnapshot,
    getServerEmployeesSnapshot
  );
  const auditEvents = React.useSyncExternalStore(
    subscribe,
    getClientAuditsSnapshot,
    getServerAuditsSnapshot
  );
  const documentsByEmployee = React.useSyncExternalStore(
    subscribe,
    getClientDocsSnapshot,
    getServerDocsSnapshot
  );

  return {
    employees,
    auditEvents,
    documentsByEmployee,
    addEmployeeRecord,
    updateEmployeeRecord,
    changeEmployeeStatus,
    linkEmployeeSsoAccount,
    unlinkEmployeeSsoAccount,
    addEmployeeDocument,
    removeEmployeeDocument,
    replaceEmployeesFromApi,
  };
}
