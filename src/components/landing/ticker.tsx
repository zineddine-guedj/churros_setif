"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLocale } from "next-intl";
import type { Locale } from "@/brand/brand.config";
import { useMotionPaused } from "@/components/motion/paused";
import { Star } from "@/components/motion/star";
import { useSiteData } from "@/data/repo";

export function Ticker() {
  const locale = useLocale() as Locale;
  const items = useSiteData("content")?.ticker;
  const track = useRef<HTMLDivElement>(null);
  const paused = useMotionPaused();

  useEffect(() => {
    if (!items?.length || !track.current || paused) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const loop = gsap.to(track.current, {
        xPercent: -50,
        duration: 28,
        ease: "none",
        repeat: -1,
      });
      ScrollTrigger.create({
        onUpdate: (self) => {
          const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 400, 4);
          gsap.killTweensOf(loop);
          loop.timeScale(boost);
          gsap.to(loop, { timeScale: 1, duration: 1.2 });
        },
      });
    });
    return () => mm.revert();
  }, [items, paused]);

  if (!items?.length) return null;
  const repeated = Array.from({ length: 4 }, () => items).flat();
  return (
    <div className="relative overflow-hidden bg-inverse py-4 text-on-inverse" dir="ltr">
      <p className="sr-only">{items.map((i) => i[locale]).join(", ")}</p>
      <div ref={track} aria-hidden className="flex w-max">
        {[0, 1].map((half) => (
          <div key={half} className="flex">
            {repeated.map((item, i) => (
              <span key={i} className="flex items-center gap-8 pe-8 font-display text-lg font-bold">
                <bdi>{item[locale]}</bdi>
                <Star className="size-5 text-brand" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
