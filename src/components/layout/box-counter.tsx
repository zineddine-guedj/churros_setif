"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { Locale } from "@/brand/brand.config";
import { ButtonLink } from "@/components/ui/button";
import { Drawer } from "@/components/ui/drawer";
import { useOrderableProducts } from "@/data/repo";
import { formatPrice } from "@/lib/format";
import { orderItems } from "@/lib/order";
import { churroCount, useBox } from "@/store/box";

export function BoxCounter() {
  const t = useTranslations("box");
  const b = useTranslations("builder");
  const locale = useLocale() as Locale;
  const [open, setOpen] = useState(false);
  const box = useBox();
  const products = useOrderableProducts() ?? [];
  const count = churroCount(box);
  const { size } = box;
  useEffect(() => void useBox.persist.rehydrate(), []);

  const items = orderItems(box, products);
  const total = items.reduce((sum, i) => sum + i.qty * i.unitPrice, 0);
  const close = () => setOpen(false);
  const step =
    "grid size-[var(--tap-target)] place-items-center rounded-full bg-surface text-lg font-semibold disabled:opacity-40";

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`${count}/${size}, ${t("open", { count, size })}`}
        className="min-h-[var(--tap-target)] rounded-full bg-brand px-4 font-semibold tabular-nums text-on-brand"
      >
        <bdi dir="ltr">
          {count}/{size}
        </bdi>
      </button>
      <Drawer open={open} onClose={close} title={t("title")} closeLabel={t("close")}>
        {items.length === 0 ? (
          <>
            <p>{t("empty")}</p>
            <ButtonLink href="/menu" onClick={close}>
              {t("browse")}
            </ButtonLink>
          </>
        ) : (
          <>
            <p className="text-sm font-semibold">{t("count", { count, size })}</p>
            <ul className="divide-y divide-border">
              {items.map(({ productId: id, qty }) => {
                const p = products.find((x) => x.id === id)!;
                const name = p.name[locale];
                const { pieces } = p;
                return (
                  <li key={id} className="flex items-center gap-2 py-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold">{name}</p>
                      <p className="text-xs text-text-muted">
                        {formatPrice(qty * p.price, locale)}
                      </p>
                    </div>
                    <button
                      type="button"
                      className={step}
                      aria-label={b("remove", { name })}
                      onClick={() => (pieces ? box.removePack(id, pieces) : box.removeExtra(id))}
                    >
                      −
                    </button>
                    <span className="w-6 text-center tabular-nums">{qty}</span>
                    <button
                      type="button"
                      className={step}
                      aria-label={b("add", { name })}
                      disabled={!!pieces && count + pieces > size}
                      onClick={() => (pieces ? box.addPack(id, pieces) : box.addExtra(id))}
                    >
                      +
                    </button>
                  </li>
                );
              })}
            </ul>
            <p className="flex justify-between text-lg">
              {t("total")}
              <strong className="tabular-nums text-price">{formatPrice(total, locale)}</strong>
            </p>
            <ButtonLink href="/boxes#order" onClick={close}>
              {t("checkout")}
            </ButtonLink>
          </>
        )}
      </Drawer>
    </>
  );
}
