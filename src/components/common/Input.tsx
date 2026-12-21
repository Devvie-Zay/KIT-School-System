import * as React from "react";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  helperText?: string;
  error?: string;
}

export function Input({
  id,
  label,
  required,
  helperText,
  error,
  className = "",
  ...props
}: InputProps) {
  const generatedId = React.useId();
  const inputId = id ?? generatedId;
  const messageId = `${inputId}-message`;

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={inputId}
        className="text-sm font-medium text-[var(--color-text-primary)]"
      >
        {label}
        {required ? (
          <span aria-hidden="true" className="ml-0.5 text-[var(--color-status-danger)]">
            *
          </span>
        ) : null}
      </label>
      <input
        id={inputId}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || helperText ? messageId : undefined}
        className={[
          "min-h-[44px] w-full rounded-[var(--radius-md)] border bg-[var(--color-bg-surface)] px-3.5 py-2 text-sm text-[var(--color-text-primary)]",
          "placeholder:text-[var(--color-text-muted)] transition-colors duration-150",
          "focus:outline-none focus:ring-[3px] focus:ring-[var(--color-brand-accent)]/35",
          error
            ? "border-[var(--color-status-danger)] focus:border-[var(--color-status-danger)]"
            : "border-[var(--color-border-strong)] focus:border-[var(--color-brand-primary)]",
          "disabled:cursor-not-allowed disabled:bg-[var(--color-bg-muted)] disabled:opacity-70",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        {...props}
      />
      {error ? (
        <p id={messageId} role="alert" className="text-xs font-medium text-[var(--color-status-danger)]">
          {error}
        </p>
      ) : helperText ? (
        <p id={messageId} className="text-xs text-[var(--color-text-muted)]">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}

export interface SelectOption {
  label: string;
  value: string;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: SelectOption[];
  placeholder?: string;
  helperText?: string;
  error?: string;
}

export function Select({
  id,
  label,
  options,
  placeholder,
  required,
  helperText,
  error,
  className = "",
  ...props
}: SelectProps) {
  const generatedId = React.useId();
  const selectId = id ?? generatedId;
  const messageId = `${selectId}-message`;

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={selectId}
        className="text-sm font-medium text-[var(--color-text-primary)]"
      >
        {label}
        {required ? (
          <span aria-hidden="true" className="ml-0.5 text-[var(--color-status-danger)]">
            *
          </span>
        ) : null}
      </label>
      <select
        id={selectId}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || helperText ? messageId : undefined}
        className={[
          "min-h-[44px] w-full rounded-[var(--radius-md)] border bg-[var(--color-bg-surface)] px-3.5 py-2 text-sm text-[var(--color-text-primary)]",
          "cursor-pointer transition-colors duration-150",
          "focus:outline-none focus:ring-[3px] focus:ring-[var(--color-brand-accent)]/35",
          error
            ? "border-[var(--color-status-danger)] focus:border-[var(--color-status-danger)]"
            : "border-[var(--color-border-strong)] focus:border-[var(--color-brand-primary)]",
          "disabled:cursor-not-allowed disabled:bg-[var(--color-bg-muted)] disabled:opacity-70",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        {...props}
      >
        {placeholder ? <option value="">{placeholder}</option> : null}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error ? (
        <p id={messageId} role="alert" className="text-xs font-medium text-[var(--color-status-danger)]">
          {error}
        </p>
      ) : helperText ? (
        <p id={messageId} className="text-xs text-[var(--color-text-muted)]">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
