import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Product } from "@/data/types";

type Quantities = Record<string, number>;
type BoxState = {
  size: number;
  /** productId -> pieces. Only churros take up slots in the box. */
  churros: Quantities;
  extras: Quantities;
  addChurro: (id: string) => void;
  removeChurro: (id: string) => void;
  /** Adds a whole pack. Returns false, and changes nothing, if it does not fit. */
  addPack: (id: string, pieces: number) => boolean;
  removePack: (id: string, pieces: number) => void;
  addExtra: (id: string) => void;
  removeExtra: (id: string) => void;
  /** Returns false, and changes nothing, if the current churros would not fit. */
  setSize: (size: number) => boolean;
  clear: () => void;
};

const sum = (q: Quantities) => Object.values(q).reduce((a, b) => a + b, 0);
const inc = (q: Quantities, id: string) => ({ ...q, [id]: (q[id] ?? 0) + 1 });
const dec = (q: Quantities, id: string) => {
  const { [id]: current = 0, ...rest } = q;
  return current > 1 ? { ...rest, [id]: current - 1 } : rest;
};

export const churroCount = (s: Pick<BoxState, "churros">) => sum(s.churros);

export function boxTotal(s: Pick<BoxState, "churros" | "extras">, products: Product[]) {
  const byId = new Map(products.map((p) => [p.id, p]));
  let total = 0;
  for (const [id, pieces] of Object.entries(s.churros)) {
    const p = byId.get(id);
    if (p) total += (pieces / (p.pieces ?? 1)) * p.price;
  }
  for (const [id, qty] of Object.entries(s.extras)) total += qty * (byId.get(id)?.price ?? 0);
  return total;
}

export const useBox = create<BoxState>()(
  persist(
    (set, get) => ({
      size: 6,
      churros: {},
      extras: {},
      addChurro: (id) => {
        if (churroCount(get()) < get().size) set({ churros: inc(get().churros, id) });
      },
      removeChurro: (id) => set({ churros: dec(get().churros, id) }),
      addPack: (id, pieces) => {
        const { churros, size } = get();
        if (churroCount({ churros }) + pieces > size) return false;
        set({ churros: { ...churros, [id]: (churros[id] ?? 0) + pieces } });
        return true;
      },
      removePack: (id, pieces) => {
        const { [id]: current = 0, ...rest } = get().churros;
        set({ churros: current > pieces ? { ...rest, [id]: current - pieces } : rest });
      },
      addExtra: (id) => set({ extras: inc(get().extras, id) }),
      removeExtra: (id) => set({ extras: dec(get().extras, id) }),
      setSize: (size) => {
        if (size < churroCount(get())) return false;
        set({ size });
        return true;
      },
      clear: () => set({ size: 6, churros: {}, extras: {} }),
    }),
    {
      name: "churros:v1:box",
      storage: typeof window === "undefined" ? undefined : createJSONStorage(() => localStorage),
      skipHydration: true,
    },
  ),
);
