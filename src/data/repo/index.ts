"use client";

import { useEffect, useMemo, useState } from "react";
import { orderableProducts } from "@/lib/catalogue";
import seed from "@/data/seed.json";
import type { Product, SiteData } from "@/data/types";
import { createLocalRepo } from "./local";
import type { Repo } from "./types";

function browserStorage() {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

export const repo: Repo = createLocalRepo(seed as unknown as SiteData, browserStorage());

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

/** Products a customer can order right now, including ready-made boxes. `undefined` while loading. */
export function useOrderableProducts(): Product[] | undefined {
  const products = useSiteData("products");
  const categories = useSiteData("categories");
  const templates = useSiteData("boxTemplates");
  return useMemo(
    () => products && categories && templates && orderableProducts(products, categories, templates),
    [products, categories, templates],
  );
}
