"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useTranslations } from "next-intl";
import { usePageLoaded } from "@/components/motion/use-page-loaded";
import { useOrderableProducts } from "@/data/repo";

/**
 * Without JS or with reduced motion: three stacked chapters.
 * Otherwise: the section pins and scrolling crossfades between them.
 */
export function Story() {
  const t = useTranslations("landing.story");
  const root = useRef<HTMLElement>(null);
  const loaded = usePageLoaded();
  const products = useOrderableProducts();

  const ways = products?.filter((p) => p.categoryId === "churros").length ?? 0;
  const iced = products?.find((p) => p.id === "churros-ice-cream")?.price ?? 0;
  const sauces = products?.filter((p) => p.categoryId === "toppings").length ?? 0;
  const chapters = [
    {
      key: "crisp",
      image: "/media/churros-closeup.jpg",
      stat: ways,
      tone: "bg-brand text-on-brand",
    },
    {
      key: "melt",
      image: "/media/ice-cream-churros.jpg",
      stat: iced,
      tone: "bg-surface text-text",
    },
    {
      key: "endless",
      image: "/media/box-mona-lisa.jpg",
      stat: sauces,
      tone: "bg-inverse text-on-inverse",
    },
  ] as const;
  const ready = products !== undefined;

  useEffect(() => {
    const el = root.current;
    if (!el || !ready) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(el);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const panels = gsap.utils.toArray<HTMLElement>(".chapter");
      el.classList.add("is-pinned");
      gsap.set(panels.slice(1), { autoAlpha: 0 });
      const tl = gsap.timeline({
        scrollTrigger: { trigger: el, start: "top top", end: "+=240%", pin: true, scrub: 0.6 },
      });
      panels.forEach((panel, i) => {
        const num = panel.querySelector<HTMLElement>("[data-count]");
        if (num) {
          const state = { v: 0 };
          const to = Number(num.dataset.count);
          tl.to(
            state,
            {
              v: to,
              duration: 0.2,
              onUpdate: () => void (num.textContent = String(Math.round(state.v))),
            },
            i,
          );
        }
        if (i > 0) {
          tl.to(panels[i - 1], { autoAlpha: 0, duration: 0.3 }, i - 0.15);
          tl.to(panel, { autoAlpha: 1, duration: 0.3 }, i - 0.15);
        }
      });
      tl.to({}, { duration: 0.4 });
      return () => {
        el.classList.remove("is-pinned");
        panels.forEach((p) => {
          const num = p.querySelector<HTMLElement>("[data-count]");
          if (num) num.textContent = num.dataset.count ?? "";
        });
      };
    });
    return () => mm.revert();
  }, [ready]);

  return (
    // The wrapper stays where React put it; GSAP's pin re-parents the section inside it.
    <div>
      <section
        ref={root}
        aria-label={t("label")}
        className="group relative [&.is-pinned]:h-svh [&.is-pinned]:overflow-hidden"
      >
        {chapters.map(({ key, image, stat, tone }) => (
          <article
            key={key}
            className={`chapter grid items-center gap-8 px-6 py-16 md:grid-cols-2 lg:px-12 group-[.is-pinned]:absolute group-[.is-pinned]:inset-0 group-[.is-pinned]:content-center group-[.is-pinned]:py-6 ${tone}`}
          >
            <div>
              <h2 className="text-3xl">{t(`${key}.title`)}</h2>
              <p className="mt-4 max-w-[40ch] text-lg">{t(`${key}.body`)}</p>
              <p className="mt-6 flex items-baseline gap-3">
                <span data-count={stat} className="font-display text-3xl font-bold tabular-nums">
                  {stat}
                </span>
                <span className="text-sm font-semibold">{t(`${key}.stat`)}</span>
              </p>
            </div>
            <div className="relative mx-auto aspect-[4/5] w-full max-w-sm overflow-hidden rounded-lg group-[.is-pinned]:max-md:max-w-[min(15rem,32svh)]">
              {loaded && (
                <Image
                  src={image}
                  alt=""
                  fill
                  sizes="(min-width: 768px) 24rem, 90vw"
                  className="object-cover"
                />
              )}
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
