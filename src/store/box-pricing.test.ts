import { beforeEach, describe, expect, it } from "vitest";
import seed from "@/data/seed.json";
import type { Product } from "@/data/types";
import { boxTotal, churroCount, useBox } from "./box";

const box = () => useBox.getState();
const products = seed.products as Product[];

describe("packs in a box", () => {
  beforeEach(() => box().clear());

  it("seed churros know how many pieces they contain", () => {
    const pieces = Object.fromEntries(
      products.filter((p) => p.pieces).map((p) => [p.id, p.pieces]),
    );
    expect(pieces).toEqual({
      "churros-classico": 3,
      "churros-choco": 4,
      "churros-big-choco": 6,
      "churros-big-family": 12,
      "churros-ice-cream": 2,
      "churros-caramello": 4,
      "churros-kids": 1,
    });
  });
  it("adding a pack fills as many slots as it has pieces", () => {
    expect(box().addPack("churros-classico", 3)).toBe(true);
    expect(churroCount(box())).toBe(3);
  });
  it("refuses a pack that does not fit, without adding part of it", () => {
    box().addPack("churros-choco", 4);
    expect(box().addPack("churros-classico", 3)).toBe(false);
    expect(box().churros).toEqual({ "churros-choco": 4 });
  });
  it("removes a whole pack", () => {
    box().addPack("churros-classico", 3);
    box().addPack("churros-classico", 3);
    box().removePack("churros-classico", 3);
    expect(box().churros).toEqual({ "churros-classico": 3 });
    box().removePack("churros-classico", 3);
    expect(box().churros).toEqual({});
  });
  it("prices packs at the menu price, plus extras", () => {
    const state = {
      churros: { "churros-classico": 3, "churros-kids": 2 },
      extras: { "topping-caramel": 2 },
    };
    expect(boxTotal(state, products)).toBe(250 + 2 * 100 + 2 * 100);
  });
  it("ignores items whose product no longer exists (deleted in admin)", () => {
    expect(boxTotal({ churros: { gone: 3 }, extras: { gone: 1 } }, products)).toBe(0);
  });
});
