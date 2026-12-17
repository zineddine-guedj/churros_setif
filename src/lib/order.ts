import type { Hours, Order, OrderItem, Product } from "@/data/types";

/** Algerian mobile number (05/06/07) in any common notation, as +213XXXXXXXXX. Null if invalid. */
export function normalizePhone(input: string) {
  const ascii = input.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660));
  const match = ascii.replace(/[\s.()-]/g, "").match(/^(?:0|\+213|00213)([567]\d{8})$/);
  return match ? `+213${match[1]}` : null;
}

const STEP = 30;
const two = (n: number) => String(n).padStart(2, "0");
const day = (d: Date) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
const minutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

/** Half-hour slots ("YYYY-MM-DDTHH:mm", local time) of one service day, ignoring capacity. */
export function availableTimes(hours: Hours, date: Date, now: Date): string[] {
  const exception = hours.exceptions.find((e) => e.date === day(date));
  const weekly = hours.weekly.find((w) => w.day === date.getDay());
  if (exception ? exception.closed : !weekly || weekly.closed) return [];
  const open = exception?.open ?? weekly?.open;
  const close = exception?.close ?? weekly?.close;
  if (!open || !close) return [];

  const earliest = now.getTime() + STEP * 60_000;
  const from = minutes(open);
  // A closing time at or before opening means the shop closes after midnight.
  const to = minutes(close) + (minutes(close) <= from ? 24 * 60 : 0);
  const slots: string[] = [];
  for (let t = from; t < to; t += STEP) {
    const at = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, t);
    if (at.getTime() >= earliest)
      slots.push(`${day(at)}T${two(at.getHours())}:${two(at.getMinutes())}`);
  }
  return slots;
}

/** Bookable order slots on the first day within a week that has any. */
export function availableSlots(hours: Hours, orders: Order[], now: Date): string[] {
  const taken = new Map<string, number>();
  for (const o of orders)
    if (o.status !== "cancelled") taken.set(o.slot, (taken.get(o.slot) ?? 0) + 1);

  for (let offset = 0; offset < 7; offset++) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    const slots = availableTimes(hours, date, now).filter(
      (slot) => (taken.get(slot) ?? 0) < hours.slotCapacity,
    );
    if (slots.length) return slots;
  }
  return [];
}

type Quantities = Record<string, number>;

export function orderItems(
  box: { churros: Quantities; extras: Quantities },
  products: Product[],
): OrderItem[] {
  const byId = new Map(products.filter((p) => p.available).map((p) => [p.id, p]));
  const items: OrderItem[] = [];
  for (const [id, pieces] of Object.entries(box.churros)) {
    const p = byId.get(id);
    if (p) items.push({ productId: id, qty: pieces / (p.pieces ?? 1), unitPrice: p.price });
  }
  for (const [id, qty] of Object.entries(box.extras)) {
    const p = byId.get(id);
    if (p) items.push({ productId: id, qty, unitPrice: p.price });
  }
  return items;
}

export function whatsappUrl(number: string | null, message: string) {
  return `https://wa.me/${number?.replace(/\D/g, "") ?? ""}?text=${encodeURIComponent(message)}`;
}

export const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
