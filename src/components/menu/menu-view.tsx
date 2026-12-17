"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { Locale } from "@/brand/brand.config";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useSiteData } from "@/data/repo";
import type { Product } from "@/data/types";
import { formatPrice } from "@/lib/format";
import { addPackFitting, useBox, useFitSize } from "@/store/box";

const tagIcons = { hot: "♨", iced: "❄", share: "♥", kids: "☺" };
const icon = {
  "aria-hidden": true,
  viewBox: "0 0 24 24",
  className: "size-5",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;
const ListIcon = () => (
  <svg {...icon} className={`${icon.className} rtl:-scale-x-100`}>
    <path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" />
  </svg>
);
const GridIcon = () => (
  <svg {...icon}>
    <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
    <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
    <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
    <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
  </svg>
);
const PhotoIcon = () => (
  <svg {...icon}>
    <rect x="3" y="4.5" width="18" height="15" rx="3" />
    <circle cx="9" cy="10" r="1.75" />
    <path d="m21 16-5-5-9 8.5" />
  </svg>
);

function AddToBox({ product }: { product: Product }) {
  const t = useTranslations("menu");
  const locale = useLocale() as Locale;
  const size = useFitSize(product.pieces);
  const current = useBox((s) => s.size);
  const addExtra = useBox((s) => s.addExtra);
  return (
    <Button
      className="self-start text-sm print:hidden"
      disabled={!size}
      aria-label={`${t("addNamed", { name: product.name[locale] })}${size && size !== current ? `, ${t("addBigger", { size })}` : ""}`}
      onClick={() =>
        product.pieces ? addPackFitting(product.id, product.pieces) : addExtra(product.id)
      }
    >
      {size && size !== current ? t("addBigger", { size }) : t("add")}
    </Button>
  );
}

function Item({ product, grid, photos }: { product: Product; grid: boolean; photos: boolean }) {
  const t = useTranslations("menu");
  const locale = useLocale() as Locale;
  const orderable = !!product.pieces || ["toppings", "ice-cream"].includes(product.categoryId);
  return (
    <li className="break-inside-avoid">
      <Card className={`flex h-full ${grid ? "flex-col" : "items-stretch"}`}>
        {photos && product.image && (
          <div
            className={`relative shrink-0 print:hidden ${grid ? "aspect-[4/5]" : "w-28 sm:w-36"}`}
          >
            <Image
              src={product.image}
              alt=""
              fill
              sizes={grid ? "20rem" : "9rem"}
              className={`object-cover ${product.available ? "" : "grayscale"}`}
            />
          </div>
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-2 p-4">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="font-body text-base font-semibold">{product.name[locale]}</h3>
            <strong className="shrink-0 tabular-nums text-price">
              {formatPrice(product.price, locale)}
            </strong>
          </div>
          {product.desc[locale] && (
            <p className="text-sm text-text-muted">{product.desc[locale]}</p>
          )}
          {(product.tags.length > 0 || !product.available) && (
            <ul className="flex flex-wrap gap-2">
              {!product.available && (
                <li>
                  <Badge className="!bg-inverse !text-on-inverse">
                    <span aria-hidden>✕</span>
                    {t("soldOut")}
                  </Badge>
                </li>
              )}
              {product.tags.map((tag) => (
                <li key={tag}>
                  <Badge>
                    {tag in tagIcons ? (
                      <>
                        <span aria-hidden>{tagIcons[tag as keyof typeof tagIcons]}</span>
                        {t(`tags.${tag as keyof typeof tagIcons}`)}
                      </>
                    ) : (
                      tag
                    )}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
          {orderable && product.available && <AddToBox product={product} />}
        </div>
      </Card>
    </li>
  );
}

export function MenuView() {
  const t = useTranslations("menu");
  const locale = useLocale() as Locale;
  const categories = useSiteData("categories");
  const products = useSiteData("products");
  const [grid, setGrid] = useState(false);
  const [photos, setPhotos] = useState(true);
  const [active, setActive] = useState<string>();

  const sections = (categories ?? [])
    .filter((c) => c.visible)
    .sort((a, b) => a.order - b.order)
    .map((category) => ({
      category,
      items: (products ?? []).filter((p) => p.categoryId === category.id),
    }))
    .filter((s) => s.items.length);
  const ids = sections.map((s) => s.category.id).join();

  useEffect(() => {
    if (!ids) return;
    const list = ids.split(",");
    const spy = () => {
      // The active category is the last one whose heading has passed the chip bar.
      let current = list[0];
      for (const id of list)
        if ((document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < 160)
          current = id;
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2)
        current = list[list.length - 1];
      setActive(current);
    };
    spy();
    window.addEventListener("scroll", spy, { passive: true });
    return () => window.removeEventListener("scroll", spy);
  }, [ids]);

  useEffect(() => {
    if (!active) return;
    const chip = document.querySelector<HTMLElement>(`[data-chip="${active}"]`);
    const bar = chip?.closest<HTMLElement>("ul");
    if (!chip || !bar) return;
    const c = chip.getBoundingClientRect(),
      b = bar.getBoundingClientRect();
    bar.scrollBy({ left: c.left + c.width / 2 - (b.left + b.width / 2) });
  }, [active]);

  const iconButton =
    "grid size-[var(--tap-target)] place-items-center rounded-full transition-colors hover:bg-surface aria-pressed:bg-accent aria-pressed:text-on-accent";

  return (
    <div className="pb-[var(--space-section)]">
      <header className="px-6 pb-6 pt-12 lg:px-12">
        <h1 className="text-2xl">{t("title")}</h1>
        <div className="mt-6 flex flex-wrap items-center gap-2 print:hidden">
          <div
            role="group"
            aria-label={t("view")}
            className="flex gap-1 rounded-full border-2 border-border p-1"
          >
            <button
              type="button"
              className={iconButton}
              aria-label={t("list")}
              title={t("list")}
              aria-pressed={!grid}
              onClick={() => setGrid(false)}
            >
              <ListIcon />
            </button>
            <button
              type="button"
              className={iconButton}
              aria-label={t("grid")}
              title={t("grid")}
              aria-pressed={grid}
              onClick={() => setGrid(true)}
            >
              <GridIcon />
            </button>
          </div>
          <button
            type="button"
            className={`${iconButton} border-2 border-border`}
            aria-label={t("photos")}
            title={t("photos")}
            aria-pressed={photos}
            onClick={() => setPhotos(!photos)}
          >
            <PhotoIcon />
          </button>
        </div>
      </header>
      <nav
        aria-label={t("categories")}
        className="sticky top-0 z-20 border-b border-border/15 bg-page print:hidden"
      >
        <ul className="flex gap-2 overflow-x-auto px-6 py-3 [mask-image:linear-gradient(to_right,black_calc(100%-3rem),transparent)] [scrollbar-width:none] lg:px-12 rtl:[mask-image:linear-gradient(to_left,black_calc(100%-3rem),transparent)]">
          {sections.map(({ category, items }) => (
            <li key={category.id} className="last:pe-10">
              <a
                href={`#${category.id}`}
                data-chip={category.id}
                aria-current={active === category.id ? "true" : undefined}
                className="flex min-h-[var(--tap-target)] items-center whitespace-nowrap rounded-full border border-border/20 bg-page px-5 text-sm font-medium transition-colors hover:border-border/50 aria-[current]:border-transparent aria-[current]:bg-surface aria-[current]:outline-dashed aria-[current]:outline-2 aria-[current]:outline-offset-2 aria-[current]:outline-accent"
              >
                {category.name[locale]}
                <span data-count aria-hidden className="ms-2 tabular-nums text-text-muted">
                  {items.length}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="px-6 lg:px-12">
        {sections.map(({ category, items }) => (
          <section key={category.id} id={category.id} className="scroll-mt-20 pt-12 print:pt-6">
            <h2 className="text-xl">{category.name[locale]}</h2>
            <ul
              className={`mt-6 grid gap-3 ${grid ? "grid-cols-2 md:grid-cols-3 xl:grid-cols-4" : "lg:grid-cols-2"}`}
            >
              {items.map((p) => (
                <Item key={p.id} product={p} grid={grid} photos={photos} />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
