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

      // The buttons lean toward the pointer, then spring back.
      const magnets = [...el.querySelectorAll<HTMLElement>("[data-magnet]")].map((button) => {
        const pull = (e: PointerEvent) => {
          const r = button.getBoundingClientRect();
          gsap.to(button, {
            x: (e.clientX - r.left - r.width / 2) * 0.3,
            y: (e.clientY - r.top - r.height / 2) * 0.4,
            duration: 0.4,
            ease: "power3.out",
          });
        };
        const release = () =>
          gsap.to(button, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.4)" });
        button.addEventListener("pointermove", pull);
        button.addEventListener("pointerleave", release);
        return () => {
          button.removeEventListener("pointermove", pull);
          button.removeEventListener("pointerleave", release);
        };
      });
      return () => {
        el.removeEventListener("pointermove", move);
        magnets.forEach((off) => off());
      };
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
          <ButtonLink href="/boxes" variant="brand" data-magnet>
            {t("home.order")}
          </ButtonLink>
          <ButtonLink
            href="/menu"
            variant="outline"
            data-magnet
            className="!border-current !text-on-inverse"
          >
            {t("home.menu")}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
