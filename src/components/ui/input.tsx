import { useId, type ComponentProps } from "react";

type Props = ComponentProps<"input"> & { label: string; error?: string };

export function Input({ label, error, className = "", id, ...props }: Props) {
  const generated = useId();
  const inputId = id ?? generated;
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <label htmlFor={inputId} className="text-sm font-semibold">
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${inputId}-error` : undefined}
        className="min-h-[var(--tap-target)] rounded-md border-2 border-border bg-page px-4 aria-[invalid]:border-error"
        {...props}
      />
      {error && (
        <p id={`${inputId}-error`} className="text-xs text-error">
          {error}
        </p>
      )}
    </div>
  );
}
