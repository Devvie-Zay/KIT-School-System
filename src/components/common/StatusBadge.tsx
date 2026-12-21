import type { RecordStatus } from "@/types/contracts";

interface StatusBadgeProps {
  status: RecordStatus;
  className?: string;
}

const STATUS_STYLES: Record<RecordStatus, string> = {
  Draft: "bg-[var(--color-bg-muted)] text-[var(--color-text-secondary)] border-[var(--color-border-strong)]",
  Pending: "bg-[var(--color-status-warning-bg)] text-[var(--color-status-warning)] border-amber-300",
  Approved: "bg-[var(--color-status-success-bg)] text-[var(--color-status-success)] border-emerald-300",
  Rejected: "bg-[var(--color-status-danger-bg)] text-[var(--color-status-danger)] border-red-300",
  Active: "bg-[var(--color-status-success-bg)] text-[var(--color-status-success)] border-emerald-300",
  Expired: "bg-[var(--color-status-danger-bg)] text-[var(--color-status-danger)] border-red-300",
  Deactivated: "bg-[var(--color-bg-muted)] text-[var(--color-text-muted)] border-[var(--color-border-default)]",
  Archived: "bg-[var(--color-status-info-bg)] text-[var(--color-status-info)] border-sky-300",
};

/**
 * Shared StatusBadge implementing Team 9's 8 standard status tags.
 */
export function StatusBadge({ status, className = "" }: StatusBadgeProps) {
  return (
    <span
      className={[
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold leading-5",
        STATUS_STYLES[status],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {status}
    </span>
  );
}
