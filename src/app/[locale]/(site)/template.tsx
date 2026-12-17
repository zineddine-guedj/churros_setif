"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Drip } from "@/components/motion/drip";

let firstRender = true;

/** Drip wipe between pages. Skipped on first load and for reduced motion. */
export default function Template({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();
  const [navigated] = useState(() => !firstRender);
  useEffect(() => {
    firstRender = false;
  }, []);
  const animate = navigated && !reduced;
  return (
    <>
      {animate && (
        <motion.div
          aria-hidden
          className="pointer-events-none fixed inset-x-0 top-0 z-50 text-inverse"
          initial={{ y: 0 }}
          animate={{ y: "-130%" }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="h-dvh bg-inverse" />
          <Drip className="-mt-px h-24" />
        </motion.div>
      )}
      {children}
    </>
  );
}
