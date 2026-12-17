"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { setMotionPaused, useMotionPaused } from "@/components/motion/paused";

export function PauseAnimations() {
  const t = useTranslations("footer");
  const paused = useMotionPaused();
  useEffect(() => {
    document.documentElement.toggleAttribute("data-motion-paused", paused);
  }, [paused]);
  return (
    <button
      type="button"
      onClick={() => setMotionPaused(!paused)}
      className="inline-flex min-h-[var(--tap-target)] items-center gap-3 rounded-full border border-border/20 bg-page px-5 text-sm text-text transition-colors hover:border-brand hover:bg-surface motion-reduce:hidden"
    >
      <span aria-hidden className="text-accent">
        {paused ? "▶\uFE0E" : "⏸\uFE0E"}
      </span>
      {t(paused ? "play" : "pause")}
    </button>
  );
}
