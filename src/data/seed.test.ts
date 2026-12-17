import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import seed from "./seed.json";

describe("seed.json", () => {
  const price = (id: string) => seed.products.find((p) => p.id === id)?.price;
  it.each([
    ["churros-classico", 250],
    ["churros-big-family", 1000],
    ["churros-kids", 100],
    ["brownies-dubai", 450],
    ["red-tea", 50],
    ["hot-chocolate", 350],
    ["frappuccino", 300],
    ["water", 50],
  ])("%s costs %i DA as on the shop's menu board", (id, expected) => {
    expect(price(id)).toBe(expected);
  });
  it("has unique product ids, each in an existing category", () => {
    const ids = seed.products.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    const categories = new Set(seed.categories.map((c) => c.id));
    for (const p of seed.products) expect(categories, p.id).toContain(p.categoryId);
  });
  it("has every name in all three languages", () => {
    for (const x of [...seed.products, ...seed.categories, ...seed.boxTemplates])
      for (const l of ["fr", "ar", "en"] as const) expect(x.name[l], `${x.id}.${l}`).toBeTruthy();
  });
  it("only references images that exist in public/", () => {
    for (const x of [...seed.products, ...seed.boxTemplates])
      if (x.image) expect(existsSync(`public${x.image}`), x.image).toBe(true);
  });
});
