"use client";

import type { EmployeeDirectoryRecord } from "@/modules/employees/employee-data";
import type { ApiError } from "@/types/contracts";

const API_BASE_URL = process.env.NEXT_PUBLIC_HRMS_API_URL?.replace(/\/$/, "") ?? "";

export type EmployeeApiMode = "live" | "staging-mock";

export class EmployeeApiError extends Error {
  statusCode: number;
  code?: string;
  fieldErrors?: Record<string, string[]>;

  constructor(params: ApiError) {
    super(params.message);
    this.name = "EmployeeApiError";
    this.statusCode = params.statusCode;
    this.code = params.code;
    this.fieldErrors = params.fieldErrors;
  }
}

export function getEmployeeApiMode(): EmployeeApiMode {
  return API_BASE_URL ? "live" : "staging-mock";
}

function delay(ms: number, signal?: AbortSignal): Promise<void> {
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("The operation was aborted.", "AbortError"));
      return;
    }
    const timer = window.setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      window.clearTimeout(timer);
      reject(new DOMException("The operation was aborted.", "AbortError"));
    };
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  if (!response.ok) {
    let payload: Partial<ApiError> = {};
    try {
      payload = (await response.json()) as Partial<ApiError>;
    } catch {
      // Fallback to HTTP status message
    }
    throw new EmployeeApiError({
      statusCode: payload.statusCode ?? response.status,
      message:
        payload.message ?? `HRMS API request failed with status ${response.status}.`,
      code: payload.code,
      fieldErrors: payload.fieldErrors,
    });
  }

  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

export async function fetchEmployees(options?: {
  signal?: AbortSignal;
  simulateDelayMs?: number;
}): Promise<{
  items: EmployeeDirectoryRecord[] | null;
  mode: EmployeeApiMode;
  syncedAt: string;
}> {
  const mode = getEmployeeApiMode();
  if (mode === "staging-mock") {
    await delay(options?.simulateDelayMs ?? 200, options?.signal);
    return {
      items: null,
      mode,
      syncedAt: new Date().toISOString(),
    };
  }

  const items = await requestJson<EmployeeDirectoryRecord[]>("/api/v1/employees", {
    method: "GET",
    signal: options?.signal,
  });
  return {
    items,
    mode,
    syncedAt: new Date().toISOString(),
  };
}

export async function createEmployeeApi(
  employee: EmployeeDirectoryRecord
): Promise<{ mode: EmployeeApiMode }> {
  const mode = getEmployeeApiMode();
  if (mode === "staging-mock") {
    await delay(200);
    return { mode };
  }
  await requestJson<EmployeeDirectoryRecord>("/api/v1/employees", {
    method: "POST",
    body: JSON.stringify(employee),
  });
  return { mode };
}

export async function updateEmployeeApi(
  employeeId: string,
  patch: Partial<EmployeeDirectoryRecord>
): Promise<{ mode: EmployeeApiMode }> {
  const mode = getEmployeeApiMode();
  if (mode === "staging-mock") {
    await delay(200);
    return { mode };
  }
  await requestJson<EmployeeDirectoryRecord>(
    `/api/v1/employees/${encodeURIComponent(employeeId)}`,
    {
      method: "PATCH",
      body: JSON.stringify(patch),
    }
  );
  return { mode };
}

export async function updateEmployeeStatusApi(
  employeeId: string,
  status: "Active" | "Deactivated" | "Archived",
  reason: string
): Promise<{ mode: EmployeeApiMode }> {
  const mode = getEmployeeApiMode();
  if (mode === "staging-mock") {
    await delay(200);
    return { mode };
  }
  await requestJson<void>(
    `/api/v1/employees/${encodeURIComponent(employeeId)}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({ status, reason }),
    }
  );
  return { mode };
}

export async function linkEmployeeSsoApi(
  employeeId: string,
  userId: string
): Promise<{ mode: EmployeeApiMode }> {
  const mode = getEmployeeApiMode();
  if (mode === "staging-mock") {
    await delay(200);
    return { mode };
  }
  await requestJson<void>(
    `/api/v1/employees/${encodeURIComponent(employeeId)}/account-link`,
    {
      method: "POST",
      body: JSON.stringify({ userId }),
    }
  );
  return { mode };
}

export async function unlinkEmployeeSsoApi(
  employeeId: string
): Promise<{ mode: EmployeeApiMode }> {
  const mode = getEmployeeApiMode();
  if (mode === "staging-mock") {
    await delay(200);
    return { mode };
  }
  await requestJson<void>(
    `/api/v1/employees/${encodeURIComponent(employeeId)}/account-link`,
    {
      method: "DELETE",
    }
  );
  return { mode };
}

export async function uploadEmployeeDocumentApi(
  employeeId: string,
  fileName: string,
  documentType: string
): Promise<{ mode: EmployeeApiMode }> {
  const mode = getEmployeeApiMode();
  if (mode === "staging-mock") {
    await delay(200);
    return { mode };
  }
  await requestJson<void>(
    `/api/v1/employees/${encodeURIComponent(employeeId)}/documents`,
    {
      method: "POST",
      body: JSON.stringify({ fileName, documentType }),
    }
  );
  return { mode };
}

export async function deleteEmployeeDocumentApi(
  employeeId: string,
  documentId: string
): Promise<{ mode: EmployeeApiMode }> {
  const mode = getEmployeeApiMode();
  if (mode === "staging-mock") {
    await delay(200);
    return { mode };
  }
  await requestJson<void>(
    `/api/v1/employees/${encodeURIComponent(employeeId)}/documents/${encodeURIComponent(documentId)}`,
    {
      method: "DELETE",
    }
  );
  return { mode };
}
