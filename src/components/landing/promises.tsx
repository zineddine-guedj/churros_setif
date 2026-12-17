"use client";

import Image from "next/image";
import { useRef } from "react";
import { useTranslations } from "next-intl";
import { useReveal } from "@/components/motion/use-reveal";
import { Words } from "@/components/motion/words";
import { useOrderableProducts } from "@/data/repo";

/** Three promise cards laid out like boxes on the counter. They rise in on scroll; the page never stops. */
export function Promises() {
  const t = useTranslations("landing.story");
  const root = useRef<HTMLElement>(null);
  const products = useOrderableProducts();
  useReveal(root, products !== undefined);

  const cards = [
    {
      key: "crisp",
      image: "/media/churros-closeup.jpg",
      stat: products?.filter((p) => p.categoryId === "churros").length ?? 0,
      tone: "bg-brand text-on-brand",
      tilt: "md:-rotate-2",
    },
    {
      key: "melt",
      image: "/media/ice-cream-churros.jpg",
      stat: products?.find((p) => p.id === "churros-ice-cream")?.price ?? 0,
      tone: "bg-surface text-text",
      tilt: "md:mt-16 md:rotate-1",
    },
    {
      key: "endless",
      image: "/media/box-mona-lisa.jpg",
      stat: products?.filter((p) => p.categoryId === "toppings").length ?? 0,
      tone: "bg-inverse text-on-inverse",
      tilt: "md:-rotate-1",
    },
  ] as const;

  return (
    <section
      ref={root}
      aria-labelledby="promises-title"
      className="overflow-hidden px-6 py-[var(--space-section)] lg:px-12"
    >
      <h2 id="promises-title" className="text-2xl">
        <Words text={t("label")} />
      </h2>
      <ul className="mt-12 grid gap-8 md:grid-cols-3 md:gap-6 lg:gap-10">
        {cards.map(({ key, image, stat, tone, tilt }) => (
          <li
            key={key}
            data-rise
            className={`${tilt} transition-[rotate,translate] duration-500 ease-out hover:rotate-0 motion-safe:hover:-translate-y-3`}
          >
            <article
              className={`flex h-full flex-col overflow-hidden rounded-lg shadow-xl ${tone}`}
            >
              <div data-clip className="relative aspect-[4/5] overflow-hidden">
                <div data-parallax="7" className="absolute inset-x-0 -inset-y-[9%]">
                  <Image
                    src={image}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 30vw, 90vw"
                    className="object-cover"
                  />
                </div>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <p className="flex items-baseline gap-3">
                  <span data-count={stat} className="font-display text-4xl font-bold tabular-nums">
                    {stat}
                  </span>
                  <span className="text-sm font-semibold">{t(`${key}.stat`)}</span>
                </p>
                <h3 className="mt-4 text-xl">
                  <Words text={t(`${key}.title`)} />
                </h3>
                <p className="mt-2 max-w-[36ch]">{t(`${key}.body`)}</p>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}
