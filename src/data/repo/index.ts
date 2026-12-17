"use client";

import { useEffect, useState } from "react";
import seed from "@/data/seed.json";
import type { SiteData } from "@/data/types";
import { createLocalRepo } from "./local";
import type { Repo } from "./types";

function browserStorage() {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

export const repo: Repo = createLocalRepo(seed as SiteData, browserStorage());

/** Reads a collection and re-reads it after any write to it. `undefined` while loading. */
export function useSiteData<K extends keyof SiteData>(name: K): SiteData[K] | undefined {
  const [value, setValue] = useState<SiteData[K]>();
  useEffect(() => {
    let active = true;
    const load = () => void repo.get(name).then((v) => active && setValue(() => v));
    load();
    const off = repo.subscribe((changed) => changed === name && load());
    // Admin edits made in another tab.
    window.addEventListener("storage", load);
    return () => {
      active = false;
      off();
      window.removeEventListener("storage", load);
    };
  }, [name]);
  return value;
}
