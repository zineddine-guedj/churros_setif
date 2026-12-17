import { describe, expect, it } from "vitest";
import type { BoxTemplate, Category, Order, Product, Reservation } from "@/data/types";
import { checkLogin, localDay, move, nextStatuses, onDay, parseAmount, topItems } from "./admin";
import { orderableProducts } from "./catalogue";

describe("checkLogin", () => {
  it("accepts the demo credentials", () => expect(checkLogin("admin", "churros")).toBe(true));
  it.each([
    ["admin", "wrong"],
    ["", ""],
    ["someone", "churros"],
  ])("rejects %j / %j", (u, p) => expect(checkLogin(u, p)).toBe(false));
});

describe("nextStatuses", () => {
  it.each([
    ["new", ["confirmed", "cancelled"]],
    ["confirmed", ["done", "cancelled"]],
    ["done", []],
    ["cancelled", []],
  ] as const)("%s -> %j", (from, to) => expect(nextStatuses(from)).toEqual(to));
});

describe("parseAmount", () => {
  it.each([
    ["250", 250],
    [" 1 000 ", 1000],
    ["0", 0],
    ["٣٥٠", 350],
  ])("reads %j", (s, n) => expect(parseAmount(s)).toBe(n));
  it.each(["", "abc", "-5", "12.5", "1e3"])("rejects %j", (s) => expect(parseAmount(s)).toBeNull());
});

describe("onDay", () => {
  it("formats a date as the local calendar day", () => {
    expect(localDay(new Date(2026, 0, 5, 0, 30))).toBe("2026-01-05");
  });
  it("keeps orders whose slot is on that day", () => {
    const orders = [{ slot: "2026-12-17T13:00" }, { slot: "2026-12-18T13:00" }] as Order[];
    expect(onDay(orders, "2026-12-17")).toEqual([orders[0]]);
  });
  it("keeps reservations dated that day", () => {
    const rs = [{ date: "2026-12-17" }, { date: "2026-12-19" }] as Reservation[];
    expect(onDay(rs, "2026-12-19")).toEqual([rs[1]]);
  });
});

describe("topItems", () => {
  const order = (status: Order["status"], items: [string, number][]) =>
    ({
      status,
      items: items.map(([productId, qty]) => ({ productId, qty, unitPrice: 1 })),
    }) as Order;
  it("sums quantities across orders, best first", () => {
    expect(
      topItems([
        order("new", [
          ["a", 1],
          ["b", 3],
        ]),
        order("done", [["a", 4]]),
      ]),
    ).toEqual([
      { productId: "a", qty: 5 },
      { productId: "b", qty: 3 },
    ]);
  });
  it("ignores cancelled orders", () => {
    expect(topItems([order("cancelled", [["a", 9]])])).toEqual([]);
  });
  it("returns at most five", () => {
    expect(
      topItems([
        order(
          "new",
          ["a", "b", "c", "d", "e", "f"].map((id) => [id, 1]),
        ),
      ]),
    ).toHaveLength(5);
  });
});

describe("move", () => {
  const list = ["a", "b", "c"].map((id, i) => ({ id, order: i + 1 }) as Category);
  const ids = (l: Category[]) => l.map((c) => `${c.id}${c.order}`);
  it("moves an entry up and renumbers", () =>
    expect(ids(move(list, "b", -1))).toEqual(["b1", "a2", "c3"]));
  it("moves an entry down", () => expect(ids(move(list, "b", 1))).toEqual(["a1", "c2", "b3"]));
  it("does nothing at the edge", () =>
    expect(ids(move(list, "a", -1))).toEqual(["a1", "b2", "c3"]));
  it("sorts by order first, whatever the stored order", () => {
    expect(ids(move([list[2], list[0], list[1]], "c", -1))).toEqual(["a1", "c2", "b3"]);
  });
});

describe("orderableProducts", () => {
  const p = (id: string, categoryId: string) => ({ id, categoryId, available: true }) as Product;
  const c = (id: string, visible: boolean) => ({ id, visible }) as Category;
  it("leaves out products of hidden or deleted categories", () => {
    expect(
      orderableProducts(
        [p("a", "on"), p("b", "off"), p("c", "gone")],
        [c("on", true), c("off", false)],
        [],
      ).map((x) => x.id),
    ).toEqual(["a"]);
  });
  it("adds visible ready-made boxes as items, without pieces", () => {
    const t = (id: string, visible: boolean) =>
      ({
        id,
        visible,
        name: { fr: id, ar: id, en: id },
        size: 6,
        price: 650,
        items: {},
        image: null,
      }) as unknown as BoxTemplate;
    expect(orderableProducts([], [], [t("box-6", true), t("box-12", false)])).toEqual([
      {
        id: "box-6",
        categoryId: "ready-boxes",
        name: { fr: "box-6", ar: "box-6", en: "box-6" },
        desc: { fr: "", ar: "", en: "" },
        price: 650,
        image: null,
        tags: [],
        available: true,
        featured: false,
      },
    ]);
  });
});
