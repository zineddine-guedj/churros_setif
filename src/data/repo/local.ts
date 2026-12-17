import type { SiteData } from "@/data/types";
import type { Repo } from "./types";

export type KeyValueStore = Pick<Storage, "getItem" | "setItem" | "removeItem">;

const key = (name: keyof SiteData) => `churros:v1:${name}`;

export function createLocalRepo(seed: SiteData, store: KeyValueStore | null): Repo {
  const listeners = new Set<(name: keyof SiteData) => void>();
  const notify = (name: keyof SiteData) => listeners.forEach((fn) => fn(name));

  return {
    async get(name) {
      try {
        const raw = store?.getItem(key(name));
        if (raw != null) return JSON.parse(raw);
      } catch {
        // Unreadable or corrupt: show the seed rather than a broken page.
      }
      return structuredClone(seed[name]);
    },
    async set(name, value) {
      if (!store) throw new Error("No storage available");
      store.setItem(key(name), JSON.stringify(value));
      notify(name);
    },
    async reset() {
      for (const name of Object.keys(seed) as (keyof SiteData)[]) {
        store?.removeItem(key(name));
        notify(name);
      }
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
  };
}
