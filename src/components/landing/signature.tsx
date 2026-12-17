"use client";

import { Photo } from "@/components/ui/photo";

import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import { usePageLoaded } from "@/components/motion/use-page-loaded";
import { useReveal } from "@/components/motion/use-reveal";
import { Words } from "@/components/motion/words";
import { useRef } from "react";
import type { Locale } from "@/brand/brand.config";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useOrderableProducts } from "@/data/repo";
import type { Product } from "@/data/types";
import { formatPrice } from "@/lib/format";
import { addPackFitting, useBox, useFitSize } from "@/store/box";

function ProductCard({ product }: { product: Product }) {
  const t = useTranslations("landing.signature");
  const locale = useLocale() as Locale;
  const reduced = useReducedMotion();
  const rx = useSpring(useMotionValue(0), { stiffness: 200, damping: 20 });
  const ry = useSpring(useMotionValue(0), { stiffness: 200, damping: 20 });
  const x = useSpring(useMotionValue(0), { stiffness: 200, damping: 20 });
  const y = useSpring(useMotionValue(0), { stiffness: 200, damping: 20 });
  const size = useFitSize(product.pieces);
  const current = useBox((s) => s.size);

  const move = (e: React.PointerEvent<HTMLElement>) => {
    if (reduced || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5,
      py = (e.clientY - r.top) / r.height - 0.5;
    rx.set(-py * 8);
    ry.set(px * 8);
    x.set(px * 8);
    y.set(py * 8);
  };
  const leave = () => {
    rx.set(0);
    ry.set(0);
    x.set(0);
    y.set(0);
  };

  return (
    <li data-rise className="w-[min(17rem,78vw)] shrink-0 snap-start [perspective:900px]">
      <motion.div
        onPointerMove={move}
        onPointerLeave={leave}
        style={{ rotateX: rx, rotateY: ry, x, y }}
        className="h-full"
      >
        <Card className="flex h-full flex-col">
          {product.image && (
            <Photo
              src={product.image}
              name={product.name[locale]}
              sizes="17rem"
              className="aspect-[4/5] w-full"
            />
          )}
          <div className="flex flex-1 flex-col gap-3 p-4">
            <div className="flex-1">
              <h3 className="text-base">{product.name[locale]}</h3>
              <p className="mt-1 flex justify-between text-sm">
                <span className="text-text-muted">
                  {product.pieces ? t("pieces", { n: product.pieces }) : ""}
                </span>
                <strong className="text-price">{formatPrice(product.price, locale)}</strong>
              </p>
            </div>
            {product.pieces && (
              <Button disabled={!size} onClick={() => addPackFitting(product.id, product.pieces!)}>
                {!size ? t("full") : size !== current ? t("addBigger", { size }) : t("add")}
              </Button>
            )}
          </div>
        </Card>
      </motion.div>
    </li>
  );
}

export function Signature() {
  const t = useTranslations("landing.signature");
  const products = useOrderableProducts();
  const loaded = usePageLoaded();
  const root = useRef<HTMLElement>(null);
  useReveal(root, loaded && products !== undefined);

  return (
    <section ref={root} className="py-[var(--space-section)]">
      <h2 className="px-6 text-2xl lg:px-12">
        <Words text={t("title")} />
      </h2>
      <ul
        data-lenis-prevent-horizontal
        className="mt-8 flex snap-x gap-4 overflow-x-auto scroll-px-6 px-6 pb-6 lg:scroll-px-12 lg:px-12"
      >
        {loaded &&
          products
            ?.filter((p) => p.available && p.categoryId === "churros")
            .sort((a, b) => Number(b.featured) - Number(a.featured))
            .map((p) => <ProductCard key={p.id} product={p} />)}
      </ul>
    </section>
  );
}
