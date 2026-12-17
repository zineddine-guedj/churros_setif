"use client";

import { useEffect, useId, useRef } from "react";

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  closeLabel: string;
  /** "side" slides from the inline end (left in Arabic); "center" is a modal. */
  placement?: "side" | "center";
  children: React.ReactNode;
};

const placements = {
  side: "me-0 ms-auto h-dvh max-h-dvh w-[min(24rem,90vw)] rounded-s-lg",
  center: "m-auto w-[min(32rem,92vw)] rounded-lg",
};

/** Native <dialog>: focus trapping, Escape and the backdrop come from the browser. */
export function Drawer({ open, onClose, title, closeLabel, placement = "side", children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className={`bg-page p-0 text-text backdrop:bg-inverse backdrop:opacity-50 ${placements[placement]}`}
    >
      <div className="flex min-h-full flex-col gap-6 p-6">
        <div className="flex items-center justify-between gap-4">
          <h2 id={titleId} className="text-lg">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="grid size-[var(--tap-target)] place-items-center rounded-full bg-surface text-xl"
          >
            <span aria-hidden>×</span>
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
