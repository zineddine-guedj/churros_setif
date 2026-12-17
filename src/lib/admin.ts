import type { Category, Order, Reservation, Status } from "@/data/types";

/** Demo only: this ships to the browser and protects nothing. Real auth is phase 2. */
export const demoLogin = { user: "admin", password: "churros", role: "owner" };
export const checkLogin = (user: string, password: string) =>
  user === demoLogin.user && password === demoLogin.password;

const workflow: Record<Status, Status[]> = {
  new: ["confirmed", "cancelled"],
  confirmed: ["done", "cancelled"],
  done: [],
  cancelled: [],
};
export const nextStatuses = (status: Status) => workflow[status];

/** A whole, non-negative number as typed by a person. Null if it isn't one. */
export function parseAmount(input: string) {
  const s = input.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660)).replace(/\s/g, "");
  return /^\d+$/.test(s) ? Number(s) : null;
}

const two = (n: number) => String(n).padStart(2, "0");
export const localDay = (d: Date) =>
  `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;

export function onDay<T extends Order | Reservation>(list: T[], day: string): T[] {
  return list.filter((x) => ("slot" in x ? x.slot.startsWith(day) : x.date === day));
}

export function topItems(orders: Order[]) {
  const totals = new Map<string, number>();
  for (const o of orders)
    if (o.status !== "cancelled")
      for (const i of o.items) totals.set(i.productId, (totals.get(i.productId) ?? 0) + i.qty);
  return [...totals]
    .map(([productId, qty]) => ({ productId, qty }))
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 5);
}

export function move(list: Category[], id: string, by: -1 | 1): Category[] {
  const sorted = [...list].sort((a, b) => a.order - b.order);
  const from = sorted.findIndex((c) => c.id === id);
  const to = from + by;
  if (from >= 0 && to >= 0 && to < sorted.length)
    [sorted[from], sorted[to]] = [sorted[to], sorted[from]];
  return sorted.map((c, i) => ({ ...c, order: i + 1 }));
}
