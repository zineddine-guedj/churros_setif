"use client";

import { Photo } from "@/components/ui/photo";
import { useLocale, useTranslations } from "next-intl";
import { brand, type Locale } from "@/brand/brand.config";
import { ButtonLink } from "@/components/ui/button";
import { useOrderableProducts } from "@/data/repo";
import { formatPrice } from "@/lib/format";
import { addPackFitting, BOX_SIZES, boxTotal, churroCount, fitSize, useBox } from "@/store/box";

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
    "grid size-[var(--tap-target)] place-items-center rounded-full bg-surface text-lg font-semibold transition not-disabled:hover:bg-brand not-disabled:active:scale-90 disabled:cursor-not-allowed disabled:opacity-40";

  const rows = box.size <= 6 ? 1 : box.size <= 12 ? 2 : 3;
  const stick = ["h-48", "h-28", "h-[4.75rem]"][rows - 1];

  return (
    <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:gap-14">
      <div className="mx-auto w-full max-w-md lg:sticky lg:top-6">
        <fieldset className="text-center">
          <legend className="mx-auto text-sm font-semibold">{t("size")}</legend>
          <div className="mx-auto mt-2 flex w-fit gap-1 rounded-full border border-border/20 bg-page p-1">
            {BOX_SIZES.map((size) => (
              <button
                key={size}
                type="button"
                aria-pressed={box.size === size}
                disabled={size < count}
                onClick={() => box.setSize(size)}
                className="min-h-[var(--tap-target)] min-w-16 rounded-full font-semibold text-text-muted transition-colors not-disabled:hover:bg-surface not-disabled:hover:text-text aria-pressed:bg-accent aria-pressed:text-on-accent aria-pressed:hover:bg-text aria-pressed:hover:text-on-accent disabled:cursor-not-allowed disabled:opacity-40"
              >
                {size}
              </button>
            ))}
          </div>
        </fieldset>

        <div
          aria-hidden
          className={`mt-6 rounded-lg bg-brand p-3 shadow-xl ${count === box.size ? "box-full" : ""}`}
        >
          <p className="pb-3 pt-1 text-center font-display text-lg font-bold text-on-brand">
            {brand.name}
          </p>
          <div
            className={`grid gap-2 rounded-md bg-page p-3 ${rows === 3 ? "grid-cols-8" : "grid-cols-6"}`}
          >
            {Array.from({ length: box.size }, (_, i) => (
              <span
                key={i}
                className={`relative overflow-hidden rounded-full border-2 border-dashed border-border/25 transition-[height] duration-500 ${stick}`}
              >
                {i < count && (
                  <span
                    className="churro-stick absolute -inset-0.5 rounded-full"
                    style={{ animationDelay: `${(i % 6) * 60}ms` }}
                  />
                )}
              </span>
            ))}
          </div>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-page">
          <div
            className="h-full rounded-full bg-accent transition-[width] duration-500"
            style={{ width: `${(count / box.size) * 100}%` }}
          />
        </div>
        <p aria-live="polite" className="mt-3 text-center text-sm font-semibold">
          {t("slots", { count, size: box.size })}
        </p>
      </div>
      <div className="flex min-w-0 flex-col">
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
          {packs.map((p, i) => {
            const name = p.name[locale],
              inBox = box.churros[p.id] ?? 0;
            return (
              <li
                key={p.id}
                style={{ animationDelay: `${i * 70}ms` }}
                className={`pack-card flex flex-col overflow-hidden rounded-lg bg-page ring-2 transition-[translate,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-lg motion-reduce:hover:translate-y-0 ${inBox ? "ring-accent" : "ring-transparent"}`}
              >
                {p.image ? (
                  <Photo
                    src={p.image}
                    name={p.name[locale]}
                    sizes="(min-width: 1280px) 16rem, 45vw"
                    className="aspect-[4/5] w-full bg-surface"
                  />
                ) : (
                  <div className="aspect-[4/5] bg-surface" />
                )}
                <div className="flex flex-1 flex-col gap-1 p-3 text-center">
                  <p className="font-semibold leading-tight">{name}</p>
                  <p className="text-xs text-text-muted">{p.desc[locale]}</p>
                  <p className="text-sm font-semibold text-price">{formatPrice(p.price, locale)}</p>
                  <div className="mt-auto flex items-center justify-between pt-2">
                    <button
                      type="button"
                      className={step}
                      aria-label={t("remove", { name })}
                      disabled={!inBox}
                      onClick={() => box.removePack(p.id, p.pieces!)}
                    >
                      −
                    </button>
                    <span className="min-w-6 text-center font-semibold tabular-nums">
                      {inBox / p.pieces!}
                    </span>
                    <button
                      type="button"
                      className={step}
                      aria-label={t("add", { name })}
                      disabled={!fitSize(count, p.pieces!, box.size)}
                      onClick={() => addPackFitting(p.id, p.pieces!)}
                    >
                      +
                    </button>
                  </div>
                </div>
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
