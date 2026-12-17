import { describe, expect, it, vi } from "vitest";
import { createLocalRepo, type KeyValueStore } from "./local";
import type { SiteData } from "@/data/types";

const seed: SiteData = {
  media: [],
  categories: [
    { id: "churros", name: { fr: "Churros", ar: "شوروس", en: "Churros" }, order: 1, visible: true },
  ],
  products: [
    {
      id: "classico",
      categoryId: "churros",
      name: { fr: "Classico", ar: "كلاسيكو", en: "Classico" },
      desc: { fr: "", ar: "", en: "" },
      price: 250,
      image: null,
      tags: [],
      available: true,
      featured: false,
    },
  ],
  boxTemplates: [],
  orders: [],
  reservations: [],
  deliveryZones: [],
  hours: { weekly: [], exceptions: [], slotCapacity: 0 },
  content: { hero: { fr: "", ar: "", en: "" }, ticker: [], promo: null, banners: [] },
  settings: { contact: { phone: "" }, socials: {}, whatsapp: null, locales: ["fr", "ar", "en"] },
};
function memory(): KeyValueStore {
  const m = new Map<string, string>();
  return {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => void m.set(k, v),
    removeItem: (k) => void m.delete(k),
  };
}

describe("local repository", () => {
  it("returns seed data when nothing is stored", async () => {
    expect(await createLocalRepo(seed, memory()).get("products")).toEqual(seed.products);
  });
  it("persists a change for a new repository on the same storage", async () => {
    const store = memory();
    await createLocalRepo(seed, store).set("products", [{ ...seed.products[0], price: 300 }]);
    expect((await createLocalRepo(seed, store).get("products"))[0].price).toBe(300);
  });
  it("does not let callers mutate the seed", async () => {
    const repo = createLocalRepo(seed, memory());
    (await repo.get("products"))[0].price = 1;
    expect((await repo.get("products"))[0].price).toBe(250);
  });
  it("falls back to seed when stored JSON is corrupt", async () => {
    const store = memory();
    store.setItem("churros:v1:products", "{oops");
    expect(await createLocalRepo(seed, store).get("products")).toEqual(seed.products);
  });
  it("falls back to seed when there is no storage (server render)", async () => {
    expect(await createLocalRepo(seed, null).get("products")).toEqual(seed.products);
  });
  it("notifies subscribers after a write, until they unsubscribe", async () => {
    const repo = createLocalRepo(seed, memory());
    const listener = vi.fn();
    const off = repo.subscribe(listener);
    await repo.set("orders", []);
    expect(listener).toHaveBeenCalledWith("orders");
    off();
    await repo.set("orders", []);
    expect(listener).toHaveBeenCalledTimes(1);
  });
  it("surfaces a failed write instead of pretending it was saved", async () => {
    const store = {
      ...memory(),
      setItem: () => {
        throw new Error("quota");
      },
    };
    await expect(createLocalRepo(seed, store).set("orders", [])).rejects.toThrow("quota");
  });
  it("reset restores every collection to seed", async () => {
    const repo = createLocalRepo(seed, memory());
    await repo.set("products", []);
    await repo.reset();
    expect(await repo.get("products")).toEqual(seed.products);
  });
});
