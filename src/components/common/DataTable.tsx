"use client";

import * as React from "react";

export type SortDirection = "asc" | "desc";

export interface DataTableColumn<T> {
  /** Unique column identifier */
  id: string;
  /** Header label */
  header: React.ReactNode;
  /** Render function for each row cell */
  cell: (row: T) => React.ReactNode;
  /** Enable click-to-sort on this column */
  sortable?: boolean;
  /** Extractor used for sorting (defaults to stringified id lookup if omitted) */
  sortValue?: (row: T) => string | number;
  /** Horizontal alignment */
  align?: "left" | "center" | "right";
  /** Optional custom width / class on header & cell */
  headerClassName?: string;
  cellClassName?: string;
}

export interface DataTableProps<T> {
  data: T[];
  columns: DataTableColumn<T>[];
  /** Unique key extractor for each row */
  getRowId: (row: T) => string;
  /** Optional controlled search value */
  searchQuery?: string;
  /** Optional controlled search setter */
  onSearchChange?: (value: string) => void;
  /** Show built-in search input in toolbar (defaults to true) */
  searchable?: boolean;
  searchPlaceholder?: string;
  searchAriaLabel?: string;
  /** Custom matcher when using built-in search filtering */
  searchFilter?: (row: T, query: string) => boolean;
  /** Optional left-side toolbar content (e.g. status filter pills) */
  toolbarLeft?: React.ReactNode;
  /** Optional right-side toolbar content placed beside search */
  toolbarRight?: React.ReactNode;
  /** Initial sort column & direction */
  defaultSort?: { columnId: string; direction: SortDirection };
  /** Pagination settings */
  pageSize?: number;
  pageSizeOptions?: number[];
  showPagination?: boolean;
  /** Loading skeleton state */
  isLoading?: boolean;
  loadingRows?: number;
  /** Empty state copy & optional action */
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;
  /** Optional row click handler */
  onRowClick?: (row: T) => void;
  /** Compact high-density padding */
  dense?: boolean;
  /** Minimum table width class for horizontal overflow on small screens */
  minWidthClassName?: string;
}

function SortIcon({ active, direction }: { active: boolean; direction: SortDirection }) {
  return (
    <svg
      className={[
        "h-3.5 w-3.5 shrink-0 transition-colors",
        active ? "text-[var(--color-brand-primary)]" : "text-[var(--color-text-muted)]/60",
      ].join(" ")}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M8 3L11 6.5H5L8 3Z"
        fill="currentColor"
        opacity={!active || direction === "asc" ? 1 : 0.28}
      />
      <path
        d="M8 13L5 9.5H11L8 13Z"
        fill="currentColor"
        opacity={!active || direction === "desc" ? 1 : 0.28}
      />
    </svg>
  );
}

export function DataTable<T>({
  data,
  columns,
  getRowId,
  searchQuery: controlledSearch,
  onSearchChange,
  searchable = true,
  searchPlaceholder = "Search records...",
  searchAriaLabel = "Search table",
  searchFilter,
  toolbarLeft,
  toolbarRight,
  defaultSort,
  pageSize: initialPageSize = 10,
  pageSizeOptions = [5, 10, 25, 50],
  showPagination = true,
  isLoading = false,
  loadingRows = 5,
  emptyTitle = "No records found",
  emptyDescription = "Try adjusting your search query or active filters.",
  emptyAction,
  onRowClick,
  dense = false,
  minWidthClassName = "min-w-[760px]",
}: DataTableProps<T>) {
  const [internalSearch, setInternalSearch] = React.useState("");
  const [sortState, setSortState] = React.useState<{
    columnId: string;
    direction: SortDirection;
  } | null>(defaultSort ?? null);
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(initialPageSize);

  const searchValue = controlledSearch !== undefined ? controlledSearch : internalSearch;
  const handleSearch = (next: string) => {
    if (onSearchChange) {
      onSearchChange(next);
    } else {
      setInternalSearch(next);
    }
    setPage(1);
  };

  // Apply built-in search filter only if searchFilter is provided
  const searchedData = React.useMemo(() => {
    const q = searchValue.trim().toLowerCase();
    if (!q || !searchFilter) return data;
    return data.filter((row) => searchFilter(row, q));
  }, [data, searchValue, searchFilter]);

  // Apply sorting
  const sortedData = React.useMemo(() => {
    if (!sortState) return searchedData;
    const col = columns.find((c) => c.id === sortState.columnId);
    if (!col || !col.sortable) return searchedData;

    const getVal = (row: T): string | number => {
      if (col.sortValue) return col.sortValue(row);
      const raw = (row as Record<string, unknown>)[col.id];
      if (typeof raw === "number") return raw;
      return String(raw ?? "");
    };

    const dir = sortState.direction === "asc" ? 1 : -1;
    return [...searchedData].sort((a, b) => {
      const va = getVal(a);
      const vb = getVal(b);
      if (typeof va === "number" && typeof vb === "number") {
        return (va - vb) * dir;
      }
      return String(va).localeCompare(String(vb), undefined, { numeric: true, sensitivity: "base" }) * dir;
    });
  }, [searchedData, sortState, columns]);

  const totalItems = sortedData.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(page, totalPages);

  const pagedData = React.useMemo(() => {
    if (!showPagination) return sortedData;
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, showPagination, safePage, pageSize]);

  const startIndex = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endIndex = Math.min(safePage * pageSize, totalItems);

  const toggleSort = (columnId: string) => {
    setSortState((prev) => {
      if (!prev || prev.columnId !== columnId) {
        return { columnId, direction: "asc" };
      }
      if (prev.direction === "asc") {
        return { columnId, direction: "desc" };
      }
      return null;
    });
    setPage(1);
  };

  const hasToolbar = Boolean(toolbarLeft || toolbarRight || searchable);
  const cellPadding = dense ? "py-2.5" : "py-3.5";

  return (
    <section className="overflow-hidden rounded-2xl border border-[var(--color-border-default)] bg-white shadow-xs">
      {/* Toolbar */}
      {hasToolbar ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border-default)] px-5 py-4">
          <div className="flex flex-wrap items-center gap-2">{toolbarLeft}</div>
          <div className="flex flex-wrap items-center gap-2.5">
            {searchable ? (
              <div className="relative w-full sm:w-64">
                <svg
                  className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--color-text-muted)]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input
                  type="search"
                  aria-label={searchAriaLabel}
                  value={searchValue}
                  onChange={(e) => handleSearch(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="min-h-[38px] w-full rounded-xl border border-[var(--color-border-default)] bg-[var(--color-bg-canvas)] pr-3 pl-8.5 text-xs text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-brand-primary)] focus:bg-white focus:outline-none"
                />
              </div>
            ) : null}
            {toolbarRight}
          </div>
        </div>
      ) : null}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className={`w-full ${minWidthClassName} text-left text-sm`}>
          <thead>
            <tr className="border-b border-[var(--color-border-default)] bg-[var(--color-bg-canvas)] text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
              {columns.map((col, idx) => {
                const isFirst = idx === 0;
                const isLast = idx === columns.length - 1;
                const alignClass =
                  col.align === "right"
                    ? "text-right"
                    : col.align === "center"
                      ? "text-center"
                      : "text-left";
                const isSorted = sortState?.columnId === col.id;
                const ariaSort = col.sortable
                  ? isSorted
                    ? sortState.direction === "asc"
                      ? "ascending"
                      : "descending"
                    : "none"
                  : undefined;

                return (
                  <th
                    key={col.id}
                    scope="col"
                    aria-sort={ariaSort}
                    className={[
                      "py-3",
                      isFirst ? "pl-5 pr-4" : isLast ? "pl-4 pr-5" : "px-4",
                      alignClass,
                      col.headerClassName ?? "",
                    ].join(" ")}
                  >
                    {col.sortable ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(col.id)}
                        className={[
                          "inline-flex cursor-pointer items-center gap-1.5 uppercase tracking-wider transition-colors hover:text-[#00302A]",
                          isSorted ? "text-[var(--color-brand-primary)]" : "",
                          col.align === "right"
                            ? "flex-row-reverse"
                            : col.align === "center"
                              ? "justify-center"
                              : "",
                        ].join(" ")}
                      >
                        <span>{col.header}</span>
                        <SortIcon
                          active={Boolean(isSorted)}
                          direction={isSorted ? sortState.direction : "asc"}
                        />
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="divide-y divide-[var(--color-border-default)]">
            {isLoading ? (
              Array.from({ length: loadingRows }).map((_, rowIdx) => (
                <tr key={`skeleton-${rowIdx}`} aria-busy="true">
                  {columns.map((col, colIdx) => {
                    const isFirst = colIdx === 0;
                    const isLast = colIdx === columns.length - 1;
                    return (
                      <td
                        key={`${rowIdx}-${col.id}`}
                        className={[
                          cellPadding,
                          isFirst ? "pl-5 pr-4" : isLast ? "pl-4 pr-5" : "px-4",
                        ].join(" ")}
                      >
                        <div
                          className={[
                            "h-4 animate-pulse rounded-md bg-[var(--color-bg-muted)]",
                            isFirst ? "w-40" : isLast ? "ml-auto w-20" : "w-28",
                          ].join(" ")}
                        />
                      </td>
                    );
                  })}
                </tr>
              ))
            ) : pagedData.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-6 py-12 text-center">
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
                      {emptyTitle}
                    </p>
                    <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                      {emptyDescription}
                    </p>
                    {emptyAction ? <div className="mt-4">{emptyAction}</div> : null}
                  </div>
                </td>
              </tr>
            ) : (
              pagedData.map((row) => (
                <tr
                  key={getRowId(row)}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={[
                    "transition-colors hover:bg-[var(--color-bg-canvas)]/70",
                    onRowClick ? "cursor-pointer" : "",
                  ].join(" ")}
                >
                  {columns.map((col, idx) => {
                    const isFirst = idx === 0;
                    const isLast = idx === columns.length - 1;
                    const alignClass =
                      col.align === "right"
                        ? "text-right"
                        : col.align === "center"
                          ? "text-center"
                          : "text-left";
                    return (
                      <td
                        key={col.id}
                        className={[
                          cellPadding,
                          isFirst ? "pl-5 pr-4" : isLast ? "pl-4 pr-5" : "px-4",
                          alignClass,
                          col.cellClassName ?? "",
                        ].join(" ")}
                      >
                        {col.cell(row)}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {showPagination && !isLoading && totalItems > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border-default)] bg-[var(--color-bg-canvas)]/60 px-5 py-3 text-xs text-[var(--color-text-muted)]">
          <div className="flex flex-wrap items-center gap-3">
            <span>
              Showing{" "}
              <span className="font-semibold text-[var(--color-text-primary)]">
                {startIndex}–{endIndex}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-[var(--color-text-primary)]">{totalItems}</span>
            </span>
            <label className="inline-flex items-center gap-1.5">
              <span>Rows:</span>
              <select
                aria-label="Rows per page"
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
                className="cursor-pointer rounded-lg border border-[var(--color-border-default)] bg-white px-2 py-1 text-xs font-medium text-[var(--color-text-primary)] focus:border-[var(--color-brand-primary)] focus:outline-none"
              >
                {pageSizeOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="cursor-pointer rounded-lg border border-[var(--color-border-default)] bg-white px-2.5 py-1.5 text-xs font-semibold text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-bg-muted)] disabled:cursor-not-allowed disabled:opacity-45"
            >
              Prev
            </button>
            <span className="px-2 font-medium text-[var(--color-text-secondary)]">
              Page {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="cursor-pointer rounded-lg border border-[var(--color-border-default)] bg-white px-2.5 py-1.5 text-xs font-semibold text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-bg-muted)] disabled:cursor-not-allowed disabled:opacity-45"
            >
              Next
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
