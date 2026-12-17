"use client";

import { useLocale, useTranslations } from "next-intl";
import type { Locale } from "@/brand/brand.config";
import { ButtonLink } from "@/components/ui/button";
import { useOrderableProducts } from "@/data/repo";
import { formatPrice } from "@/lib/format";
import { boxTotal, churroCount, useBox } from "@/store/box";

const sizes = [6, 12, 24];

/** Shared by the landing teaser and, in milestone 3, the /boxes page. */
export function BoxBuilder({ withExtras = false }: { withExtras?: boolean }) {
  const t = useTranslations("builder");
  const locale = useLocale() as Locale;
  const products = useOrderableProducts();
  const box = useBox();

  const count = churroCount(box);
  const packs = products?.filter((p) => p.pieces && p.available) ?? [];
  const extras = withExtras
    ? (products?.filter(
        (p) => p.available && ["ready-boxes", "toppings", "ice-cream"].includes(p.categoryId),
      ) ?? [])
    : [];
  const step =
    "grid size-[var(--tap-target)] place-items-center rounded-full bg-surface text-lg font-semibold disabled:opacity-40";

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div>
        <fieldset>
          <legend className="text-sm font-semibold">{t("size")}</legend>
          <div className="mt-2 flex gap-2">
            {sizes.map((size) => (
              <button
                key={size}
                type="button"
                aria-pressed={box.size === size}
                disabled={size < count}
                onClick={() => box.setSize(size)}
                className="min-h-[var(--tap-target)] min-w-16 rounded-full border-2 border-border font-semibold aria-pressed:bg-accent aria-pressed:text-on-accent disabled:opacity-40"
              >
                {size}
              </button>
            ))}
          </div>
        </fieldset>
        <div aria-hidden className="mt-6 grid grid-cols-6 gap-2 rounded-lg bg-brand p-4">
          {Array.from({ length: box.size }, (_, i) => (
            <span
              key={i}
              className={`h-12 rounded-full transition-transform duration-300 ${i < count ? "scale-100 bg-accent" : "scale-90 bg-surface"}`}
            />
          ))}
        </div>
        <p aria-live="polite" className="mt-3 text-sm font-semibold">
          {t("slots", { count, size: box.size })}
        </p>
      </div>
      <div className="flex flex-col">
        <ul className="divide-y divide-border">
          {packs.map((p) => {
            const name = p.name[locale],
              inBox = box.churros[p.id] ?? 0;
            return (
              <li key={p.id} className="flex items-center gap-3 py-2">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{name}</p>
                  <p className="text-xs text-text-muted">
                    {p.desc[locale]}, {formatPrice(p.price, locale)}
                  </p>
                </div>
                <button
                  type="button"
                  className={step}
                  aria-label={t("remove", { name })}
                  disabled={!inBox}
                  onClick={() => box.removePack(p.id, p.pieces!)}
                >
                  −
                </button>
                <span className="w-6 text-center tabular-nums">{inBox / p.pieces!}</span>
                <button
                  type="button"
                  className={step}
                  aria-label={t("add", { name })}
                  disabled={count + p.pieces! > box.size}
                  onClick={() => box.addPack(p.id, p.pieces!)}
                >
                  +
                </button>
              </li>
            );
          })}
        </ul>
        {extras.length > 0 && (
          <>
            <h3 className="mt-8 text-base">{t("extras")}</h3>
            <ul className="divide-y divide-border">
              {[...extras]
                .sort(
                  (a, b) =>
                    Number(b.categoryId === "ready-boxes") - Number(a.categoryId === "ready-boxes"),
                )
                .map((p) => {
                  const name = p.name[locale],
                    qty = box.extras[p.id] ?? 0;
                  return (
                    <li key={p.id} className="flex items-center gap-3 py-2">
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold">{name}</p>
                        <p className="text-xs text-text-muted">
                          {p.categoryId === "ready-boxes" ? `${t("ready")}, ` : ""}
                          {formatPrice(p.price, locale)}
                        </p>
                      </div>
                      <button
                        type="button"
                        className={step}
                        aria-label={t("remove", { name })}
                        disabled={!qty}
                        onClick={() => box.removeExtra(p.id)}
                      >
                        −
                      </button>
                      <span className="w-6 text-center tabular-nums">{qty}</span>
                      <button
                        type="button"
                        className={step}
                        aria-label={t("add", { name })}
                        onClick={() => box.addExtra(p.id)}
                      >
                        +
                      </button>
                    </li>
                  );
                })}
            </ul>
          </>
        )}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <p className="text-lg">
            {t("total")}{" "}
            <strong className="tabular-nums text-price">
              {formatPrice(boxTotal(box, products ?? []), locale)}
            </strong>
          </p>
          <ButtonLink href="/boxes#order">{t("cta")}</ButtonLink>
        </div>
      </div>
    </div>
  );
}
