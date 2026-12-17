import type { BoxTemplate, Category, Product } from "@/data/types";

/** Everything a customer can put in their box: products of visible categories, plus ready-made boxes. */
export function orderableProducts(
  products: Product[],
  categories: Category[],
  templates: BoxTemplate[],
): Product[] {
  const visible = new Set(categories.filter((c) => c.visible).map((c) => c.id));
  return [
    ...products.filter((p) => visible.has(p.categoryId)),
    ...templates
      .filter((t) => t.visible)
      .map((t) => ({
        id: t.id,
        categoryId: "ready-boxes",
        name: t.name,
        desc: { fr: "", ar: "", en: "" },
        price: t.price,
        image: t.image,
        tags: [],
        available: true,
        featured: false,
      })),
  ];
}
