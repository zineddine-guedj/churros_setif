"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { Star } from "./star";

/** A small star that trails the pointer. Desktop only; the native cursor stays. */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const x = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3" });
      const y = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3" });
      const move = (e: PointerEvent) => {
        x(
          e.clientX +
            14 -
            (document.dir === "rtl" || document.documentElement.dir === "rtl"
              ? document.documentElement.clientWidth - 20
              : 0),
        );
        y(e.clientY + 14);
        gsap.to(el, { autoAlpha: 1, rotate: e.clientX / 4, duration: 0.3, overwrite: "auto" });
      };
      window.addEventListener("pointermove", move);
      return () => window.removeEventListener("pointermove", move);
    });
    return () => mm.revert();
  }, []);
  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none invisible fixed top-0 z-40 opacity-0 [inset-inline-start:0]"
    >
      <Star className="size-5 text-accent" />
    </div>
  );
}
