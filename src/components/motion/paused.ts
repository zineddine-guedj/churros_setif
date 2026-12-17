"use client";

import { useSyncExternalStore } from "react";

const KEY = "churros:v1:motion-paused";
const listeners = new Set<() => void>();
let paused: boolean | undefined;

function read() {
  if (paused === undefined) {
    try {
      paused = localStorage.getItem(KEY) === "1";
    } catch {
      paused = false;
    }
  }
  return paused;
}

export function setMotionPaused(value: boolean) {
  paused = value;
  try {
    localStorage.setItem(KEY, value ? "1" : "0");
  } catch {
    // Still works for this visit.
  }
  listeners.forEach((fn) => fn());
}

/** Whether the visitor paused the looping animations (ticker, reviews, badge). */
export function useMotionPaused() {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => void listeners.delete(fn);
    },
    read,
    () => false,
  );
}
