"use client";

import { useRef, type ReactNode } from "react";
import { useReveal } from "./use-reveal";

/** A section whose children reveal on scroll (see useReveal). */
export function Reveal({ className, children }: { className?: string; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  useReveal(root);
  return (
    <section ref={root} className={className}>
      {children}
    </section>
  );
}
