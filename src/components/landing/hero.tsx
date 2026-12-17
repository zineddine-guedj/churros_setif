"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLocale, useTranslations } from "next-intl";
import type { Locale } from "@/brand/brand.config";
import { ButtonLink } from "@/components/ui/button";
import { useSiteData } from "@/data/repo";

export function Hero() {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const content = useSiteData("content");
  const title = content?.hero[locale] || t("home.title");
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(el);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.to(".hero-photo", {
        yPercent: 12,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
      });
    });
    mm.add("(pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const glow = el.querySelector<HTMLElement>(".hero-glow")!;
      const move = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        gsap.to(glow, {
          x: e.clientX - r.left,
          y: e.clientY - r.top,
          opacity: 0.45,
          duration: 0.6,
          overwrite: "auto",
        });
      };
      el.addEventListener("pointermove", move);
      return () => el.removeEventListener("pointermove", move);
    });
    return () => mm.revert();
  }, []);

  return (
    <section
      ref={root}
      className="relative isolate flex min-h-[88svh] items-end overflow-hidden bg-inverse text-on-inverse"
    >
      <Image
        src="/media/churros-box-sauces.jpg"
        alt=""
        fill
        preload
        fetchPriority="high"
        quality={50}
        sizes="(max-width: 768px) 60vw, 100vw"
        className="hero-photo -z-20 object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-inverse opacity-55" />
      <div
        aria-hidden
        dir="ltr"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="hero-glow absolute -mt-48 size-96 rounded-full opacity-0 blur-3xl [margin-inline-start:-12rem] bg-brand mix-blend-soft-light" />
      </div>
      <div className="w-full px-6 pb-16 pt-40 lg:px-12 lg:pb-24">
        <h1 key={title} className="max-w-[14ch] text-hero hyphens-auto">
          {title.split(/(?<=[,،])\s*/).map((line, i) => (
            <span key={i} className="mask-line block overflow-hidden pb-[0.08em]">
              <span className="block" style={{ "--i": i } as React.CSSProperties}>
                {line}
              </span>
            </span>
          ))}
        </h1>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/boxes" variant="brand">
            {t("home.order")}
          </ButtonLink>
          <ButtonLink
            href="/reservation"
            variant="outline"
            className="!border-current !text-on-inverse"
          >
            {t("home.reserve")}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
