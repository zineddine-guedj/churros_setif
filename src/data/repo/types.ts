import type { SiteData } from "@/data/types";

/** The only way the app reads or writes data. Phase 2 swaps in an API-backed implementation. */
export interface Repo {
  get<K extends keyof SiteData>(name: K): Promise<SiteData[K]>;
  set<K extends keyof SiteData>(name: K, value: SiteData[K]): Promise<void>;
  reset(): Promise<void>;
  subscribe(listener: (name: keyof SiteData) => void): () => void;
}
