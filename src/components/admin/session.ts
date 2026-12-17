"use client";

import { useSyncExternalStore } from "react";

const KEY = "churros:admin-session";
const listeners = new Set<() => void>();
const read = () => {
  try {
    return sessionStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
};

export function setSignedIn(value: boolean) {
  if (value) sessionStorage.setItem(KEY, "1");
  else sessionStorage.removeItem(KEY);
  listeners.forEach((fn) => fn());
}

/** null during server render and hydration, then the real answer. */
export function useSignedIn(): boolean | null {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => void listeners.delete(fn);
    },
    read,
    () => null,
  );
}
