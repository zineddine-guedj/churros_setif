"use client";

import { useCallback, useState } from "react";
import { Button } from "@/components/ui/button";
import { repo } from "@/data/repo";
import type { SiteData } from "@/data/types";

export const field =
  "min-h-[var(--tap-target)] w-full min-w-0 rounded-md border-2 border-border bg-page px-3 aria-[invalid]:border-error";

/** Read-modify-write against the latest stored value, with a visible error if the browser refuses. */
export function useMutate() {
  const [error, setError] = useState(false);
  const mutate = useCallback(
    async <K extends keyof SiteData>(name: K, change: (current: SiteData[K]) => SiteData[K]) => {
      setError(false);
      try {
        await repo.set(name, change(await repo.get(name)));
        return true;
      } catch {
        setError(true);
        return false;
      }
    },
    [],
  );
  const notice = error && (
    <p role="alert" className="rounded-md border-2 border-error p-3 text-sm text-error">
      L’enregistrement a échoué. Le stockage du navigateur est peut-être plein ou bloqué.
    </p>
  );
  return { mutate, notice };
}

export function Page({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="max-w-4xl space-y-6">
      <header>
        <h1 className="text-xl">{title}</h1>
        {hint && <p className="mt-2 text-sm text-text-muted">{hint}</p>}
      </header>
      {children}
    </div>
  );
}

export function Panel({ className = "", ...props }: React.ComponentProps<"div">) {
  return <div className={`rounded-lg bg-surface p-4 ${className}`} {...props} />;
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex min-w-0 flex-col gap-1">
      <span className="text-xs font-semibold">{label}</span>
      {children}
    </label>
  );
}

export function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex min-h-[var(--tap-target)] cursor-pointer items-center gap-3 text-sm font-semibold">
      <input
        type="checkbox"
        role="switch"
        className="size-6 accent-[var(--color-accent)]"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      {label}
    </label>
  );
}

const names = { fr: "Français", ar: "Arabe", en: "Anglais" };
type Text = { fr: string; ar: string; en: string };

export function LocalizedField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: Text;
  onChange: (v: Text) => void;
}) {
  return (
    <fieldset className="grid gap-2 sm:grid-cols-3">
      <legend className="mb-1 text-sm font-semibold">{label}</legend>
      {(["fr", "ar", "en"] as const).map((l) => (
        <Field key={l} label={names[l]}>
          <input
            className={field}
            dir={l === "ar" ? "rtl" : "ltr"}
            value={value[l]}
            onChange={(e) => onChange({ ...value, [l]: e.target.value })}
          />
        </Field>
      ))}
    </fieldset>
  );
}

export function Saved({ show }: { show: boolean }) {
  return (
    <span role="status" className="text-sm font-semibold">
      {show ? "Enregistré" : ""}
    </span>
  );
}

export function Danger({
  confirm,
  onConfirm,
  children,
}: {
  confirm: string;
  onConfirm: () => void;
  children: React.ReactNode;
}) {
  return (
    <Button
      variant="outline"
      className="!border-error text-sm !text-error"
      onClick={() => window.confirm(confirm) && onConfirm()}
    >
      {children}
    </Button>
  );
}
