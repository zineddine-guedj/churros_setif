import { describe, expect, it } from "vitest";
import seed from "@/data/seed.json";
import type { Hours, Order, Product } from "@/data/types";
import { availableSlots, normalizePhone, orderItems, whatsappUrl } from "./order";

describe("normalizePhone", () => {
  it.each([
    ["0553 37 60 81", "+213553376081"],
    ["0661-23-45-67", "+213661234567"],
    ["+213 770 12 34 56", "+213770123456"],
    ["00213770123456", "+213770123456"],
    ["٠٥٥٣٣٧٦٠٨١", "+213553376081"],
  ])("accepts %s", (input, expected) => expect(normalizePhone(input)).toBe(expected));
  it.each(["", "12345", "0453376081", "055337608", "05533760811", "+33612345678", "call me"])(
    "rejects %j",
    (input) => expect(normalizePhone(input)).toBeNull(),
  );
});

describe("availableSlots", () => {
  const week = (open: string, close: string): Hours => ({
    weekly: Array.from({ length: 7 }, (_, day) => ({ day, open, close, closed: false })),
    exceptions: [],
    slotCapacity: 2,
  });
  // Local time, as in the shopper's browser.
  const at = (h: number, m: number) => new Date(2026, 11, 17, h, m);

  it("offers half-hour slots starting at least 30 minutes from now, up to closing", () => {
    expect(availableSlots(week("10:00", "22:00"), [], at(20, 10))).toEqual([
      "2026-12-17T21:00",
      "2026-12-17T21:30",
    ]);
  });
  it("starts at opening time when the shop has not opened yet", () => {
    expect(availableSlots(week("10:00", "11:30"), [], at(7, 0))).toEqual([
      "2026-12-17T10:00",
      "2026-12-17T10:30",
      "2026-12-17T11:00",
    ]);
  });
  it("moves to the next day once today is over", () => {
    expect(availableSlots(week("10:00", "11:00"), [], at(23, 0))).toEqual([
      "2026-12-18T10:00",
      "2026-12-18T10:30",
    ]);
  });
  it("skips a day closed by an exception", () => {
    const hours = { ...week("10:00", "11:00"), exceptions: [{ date: "2026-12-17", closed: true }] };
    expect(availableSlots(hours, [], at(7, 0))[0]).toBe("2026-12-18T10:00");
  });
  it("uses an exception's special hours", () => {
    const hours = {
      ...week("10:00", "22:00"),
      exceptions: [{ date: "2026-12-17", closed: false, open: "15:00", close: "16:00" }],
    };
    expect(availableSlots(hours, [], at(7, 0))).toEqual(["2026-12-17T15:00", "2026-12-17T15:30"]);
  });
  it("leaves out a slot that has reached capacity, not counting cancelled orders", () => {
    const o = (slot: string, status: Order["status"]) => ({ slot, status }) as Order;
    const orders = [
      o("2026-12-17T10:00", "new"),
      o("2026-12-17T10:00", "confirmed"),
      o("2026-12-17T10:30", "new"),
      o("2026-12-17T10:30", "cancelled"),
    ];
    expect(availableSlots(week("10:00", "11:00"), orders, at(7, 0))).toEqual(["2026-12-17T10:30"]);
  });
  it("returns nothing when the shop is closed all week", () => {
    const hours = week("10:00", "22:00");
    hours.weekly.forEach((d) => (d.closed = true));
    expect(availableSlots(hours, [], at(7, 0))).toEqual([]);
  });
});

describe("orderItems", () => {
  const products = seed.products as Product[];
  it("turns pieces into pack quantities and adds extras", () => {
    expect(
      orderItems(
        { churros: { "churros-classico": 6 }, extras: { "topping-caramel": 2 } },
        products,
      ),
    ).toEqual([
      { productId: "churros-classico", qty: 2, unitPrice: 250 },
      { productId: "topping-caramel", qty: 2, unitPrice: 100 },
    ]);
  });
  it("drops products that were deleted or are sold out", () => {
    const soldOut = products.map((p) =>
      p.id === "topping-caramel" ? { ...p, available: false } : p,
    );
    expect(orderItems({ churros: { gone: 3 }, extras: { "topping-caramel": 1 } }, soldOut)).toEqual(
      [],
    );
  });
});

describe("whatsappUrl", () => {
  it("addresses the configured number and encodes the message", () => {
    expect(whatsappUrl("+213 770 12 34 56", "2 × Classico\nTotal: 500 DA & merci")).toBe(
      "https://wa.me/213770123456?text=2%20%C3%97%20Classico%0ATotal%3A%20500%20DA%20%26%20merci",
    );
  });
  it("lets the sender pick the chat while no number is configured", () => {
    expect(whatsappUrl(null, "hi")).toBe("https://wa.me/?text=hi");
  });
});
