"use client";

import { useSyncExternalStore } from "react";

const subscribe = (fn: () => void) => {
  window.addEventListener("load", fn);
  return () => window.removeEventListener("load", fn);
};

/** False until the window's load event, so below-the-fold photos don't compete with the hero. */
export function usePageLoaded() {
  return useSyncExternalStore(
    subscribe,
    () => document.readyState === "complete",
    () => false,
  );
}
