"use client";

import * as React from "react";
import { Button } from "@/components/common";
import type { EmployeeDocument } from "@/types/contracts";
import type { EmployeeDirectoryRecord } from "./employee-data";

export const DOCUMENT_TYPES = [
  "Employment Contract",
  "Identity Document",
  "Academic Qualification",
  "Professional Certificate",
  "Compliance Policy",
  "Promotion Letter",
  "Offboarding Record",
] as const;

const ALLOWED_EXTENSIONS = [".pdf", ".png", ".jpg", ".jpeg", ".doc", ".docx"];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

interface EmployeeDocumentsPanelProps {
  employee: EmployeeDirectoryRecord;
  documents: EmployeeDocument[];
  canManage: boolean;
  compact?: boolean;
  isUploading?: boolean;
  onUpload: (payload: { fileName: string; documentType: string }) => void | Promise<void>;
  onRemove?: (documentId: string) => void | Promise<void>;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getFileExtension(fileName: string): string {
  const idx = fileName.lastIndexOf(".");
  return idx >= 0 ? fileName.slice(idx).toLowerCase() : "";
}

export function EmployeeDocumentsPanel({
  employee,
  documents,
  canManage,
  compact = false,
  isUploading = false,
  onUpload,
  onRemove,
}: EmployeeDocumentsPanelProps) {
  const [selectedFile, setSelectedFile] = React.useState<{
    name: string;
    size: number;
  } | null>(null);
  const [documentType, setDocumentType] = React.useState<string>(DOCUMENT_TYPES[0]);
  const [validationError, setValidationError] = React.useState<string | null>(null);
  const [isDragActive, setIsDragActive] = React.useState(false);
  const [typeFilter, setTypeFilter] = React.useState<string>("All");
  const [confirmRemoveId, setConfirmRemoveId] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const presentTypes = React.useMemo(
    () => Array.from(new Set(documents.map((doc) => doc.documentType))),
    [documents]
  );

  const activeTypeFilter =
    typeFilter !== "All" && presentTypes.includes(typeFilter) ? typeFilter : "All";

  const visibleDocuments = React.useMemo(
    () =>
      activeTypeFilter === "All"
        ? documents
        : documents.filter((doc) => doc.documentType === activeTypeFilter),
    [documents, activeTypeFilter]
  );

  const validateFileCandidate = (file: { name: string; size: number }): string | null => {
    const ext = getFileExtension(file.name);
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      return "Unsupported file type. Allowed formats: PDF, PNG, JPG, DOC, DOCX.";
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      const mb = (file.size / (1024 * 1024)).toFixed(1);
      return `File exceeds the 5 MB size limit (${mb} MB).`;
    }
    if (
      documents.some((doc) => doc.fileName.toLowerCase() === file.name.trim().toLowerCase())
    ) {
      return `A document named "${file.name.trim()}" already exists for this employee.`;
    }
    return null;
  };

  const acceptFile = (file: File | undefined) => {
    if (!file) return;
    const candidate = { name: file.name, size: file.size };
    const err = validateFileCandidate(candidate);
    if (err) {
      setValidationError(err);
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    setValidationError(null);
    setSelectedFile(candidate);
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setValidationError("Please choose a file to upload.");
      return;
    }
    const err = validateFileCandidate(selectedFile);
    if (err) {
      setValidationError(err);
      return;
    }
    setValidationError(null);
    await onUpload({
      fileName: selectedFile.name.trim(),
      documentType,
    });
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="space-y-4">
      {/* Header Badge Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-[var(--color-status-warning-bg)] px-3 py-1 text-[11px] font-semibold text-[var(--color-status-warning)]">
          <svg
            className="h-3 w-3 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            aria-hidden="true"
          >
            <rect x="3" y="11" width="18" height="11" rx="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
          Restricted HR Access · BR-009
        </span>
        <span className="text-xs font-medium text-[var(--color-text-muted)]">
          {documents.length} file{documents.length === 1 ? "" : "s"}
        </span>
      </div>

      {/* Upload Card */}
      {canManage ? (
        <form
          onSubmit={handleUploadSubmit}
          noValidate
          className="space-y-3 rounded-2xl border border-[var(--color-border-default)] bg-[var(--color-bg-canvas)] p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-[#00302A]">
              Upload Employee Document (FR-EMP-007)
            </p>
            <span className="text-[11px] text-[var(--color-text-muted)]">
              PDF, PNG, JPG, DOC, DOCX · Max 5 MB
            </span>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragActive(true);
            }}
            onDragLeave={() => setIsDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragActive(false);
              acceptFile(e.dataTransfer.files?.[0]);
            }}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className={[
              "flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-4 text-center transition-colors",
              compact ? "py-4" : "py-5",
              isDragActive
                ? "border-[var(--color-brand-primary)] bg-[var(--color-brand-tint)]"
                : "border-[var(--color-border-strong)] bg-white hover:border-[var(--color-brand-primary)] hover:bg-[var(--color-brand-tint)]/40",
            ].join(" ")}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
              className="hidden"
              onChange={(e) => acceptFile(e.target.files?.[0])}
            />
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-brand-tint)] text-[var(--color-brand-primary)]">
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                aria-hidden="true"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
            </span>
            {selectedFile ? (
              <div className="mt-2">
                <p className="text-xs font-semibold text-[#00302A]">{selectedFile.name}</p>
                <p className="mt-0.5 text-[11px] text-[var(--color-brand-primary)]">
                  {formatFileSize(selectedFile.size)} · Ready to upload (click to replace)
                </p>
              </div>
            ) : (
              <div className="mt-2">
                <p className="text-xs font-semibold text-[var(--color-text-primary)]">
                  Drop file here or <span className="text-[var(--color-brand-primary)] underline">browse</span>
                </p>
                <p className="mt-0.5 text-[11px] text-[var(--color-text-muted)]">
                  Validated for allowed file types, size limit, and duplicate names
                </p>
              </div>
            )}
          </div>

          <div
            className={[
              "flex flex-wrap items-end gap-2.5",
              compact ? "flex-col items-stretch sm:flex-row sm:items-end" : "",
            ].join(" ")}
          >
            <div className="flex flex-1 flex-col gap-1">
              <label
                htmlFor={`doc-type-${employee.employeeId}-${compact ? "drawer" : "page"}`}
                className="text-xs font-medium text-[var(--color-text-secondary)]"
              >
                Document Type
              </label>
              <select
                id={`doc-type-${employee.employeeId}-${compact ? "drawer" : "page"}`}
                value={documentType}
                onChange={(e) => setDocumentType(e.target.value)}
                className="min-h-[38px] w-full cursor-pointer rounded-xl border border-[var(--color-border-strong)] bg-white px-3 text-xs font-medium text-[var(--color-text-primary)] focus:border-[var(--color-brand-primary)] focus:outline-none"
              >
                {DOCUMENT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={isUploading}
              disabled={isUploading}
              className="min-h-[38px]"
            >
              Upload Document
            </Button>
          </div>

          {validationError ? (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-[var(--color-status-danger-bg)] px-3 py-2 text-xs font-medium text-[var(--color-status-danger)]"
            >
              {validationError}
            </p>
          ) : null}
        </form>
      ) : (
        <div className="rounded-xl border border-[var(--color-border-default)] bg-[var(--color-bg-canvas)] px-3.5 py-2.5 text-xs text-[var(--color-text-muted)]">
          Read-only view. Only HR Admin and Super Admin can upload or remove restricted employee
          documents.
        </div>
      )}

      {/* Document Type Filter Pills (full page view) */}
      {!compact && presentTypes.length > 1 ? (
        <div className="flex flex-wrap items-center gap-1.5">
          {["All", ...presentTypes].map((type) => {
            const active = activeTypeFilter === type;
            return (
              <button
                key={type}
                type="button"
                onClick={() => setTypeFilter(type)}
                className={[
                  "cursor-pointer rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors",
                  active
                    ? "border-transparent bg-[var(--color-brand-accent)] text-[#043B2C]"
                    : "border-[var(--color-border-default)] bg-white text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-muted)]",
                ].join(" ")}
              >
                {type}
              </button>
            );
          })}
        </div>
      ) : null}

      {/* Document List */}
      {visibleDocuments.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--color-border-strong)] bg-[var(--color-bg-canvas)] px-6 py-8 text-center text-xs text-[var(--color-text-muted)]">
          {documents.length === 0
            ? `No documents uploaded for ${employee.fullName} yet.`
            : "No documents match the selected document type."}
        </div>
      ) : (
        <ul className="divide-y divide-[var(--color-border-default)] rounded-xl border border-[var(--color-border-default)] bg-white">
          {visibleDocuments.map((doc) => {
            const isConfirming = confirmRemoveId === doc.documentId;
            return (
              <li
                key={doc.documentId}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--color-brand-tint)] text-[var(--color-brand-primary)]">
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      aria-hidden="true"
                    >
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                    </svg>
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[var(--color-text-primary)] sm:text-sm">
                      {doc.fileName}
                    </p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[var(--color-text-muted)]">
                      <span>
                        Uploaded {doc.uploadedAt} · by {doc.uploadedBy}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-[var(--color-status-warning)]">
                        <svg
                          className="h-2.5 w-2.5"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.4"
                          aria-hidden="true"
                        >
                          <rect x="3" y="11" width="18" height="11" rx="2" />
                          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                        </svg>
                        Restricted
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md border border-emerald-200 bg-[var(--color-brand-tint)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-brand-primary)]">
                    {doc.documentType}
                  </span>

                  {canManage && onRemove ? (
                    isConfirming ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmRemoveId(null);
                            void onRemove(doc.documentId);
                          }}
                          className="cursor-pointer rounded-lg bg-[var(--color-status-danger)] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-red-800"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmRemoveId(null)}
                          className="cursor-pointer rounded-lg border border-[var(--color-border-default)] bg-white px-2.5 py-1 text-[11px] font-semibold text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-muted)]"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmRemoveId(doc.documentId)}
                        className="cursor-pointer rounded-lg border border-[var(--color-border-default)] bg-white px-2.5 py-1 text-[11px] font-semibold text-[var(--color-text-muted)] transition-colors hover:border-red-200 hover:bg-[var(--color-status-danger-bg)] hover:text-[var(--color-status-danger)]"
                      >
                        Remove
                      </button>
                    )
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
