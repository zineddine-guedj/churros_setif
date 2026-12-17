"use client";

import { useEffect, type RefObject } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const all = <T extends HTMLElement>(root: HTMLElement, selector: string) => [
  ...root.querySelectorAll<T>(selector),
];

/**
 * Scroll reveals for everything inside `root`, by data attribute:
 * - [data-words]: words rise from their masks (pair with <Words>)
 * - [data-rise]: cards rise and swing into place, in a wave
 * - [data-clip]: photos wipe in from the bottom while settling from a zoom
 * - [data-parallax="n"]: drifts n% against the scroll
 * - [data-count="n"]: counts up to n
 * - [data-pop]: spins and pops in
 * Nothing moves with reduced motion. Run again when `ready` changes, for content that loads late.
 */
export function useReveal(root: RefObject<HTMLElement | null>, ready = true) {
  useEffect(() => {
    const el = root.current;
    if (!el || !ready) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const once = (trigger: Element, start = "top 88%") => ({ trigger, start, once: true });
      // Words and counters inside a rising card start with the card: their own position is off while it rises.
      const inCard = (node: Element) => !!node.closest("[data-rise]");

      const words = (group: Element, extra: gsap.TweenVars) =>
        gsap.from(group.querySelectorAll("[data-word]"), {
          yPercent: 115,
          rotate: 7,
          duration: 1,
          ease: "expo.out",
          stagger: 0.07,
          clearProps: "transform",
          ...extra,
        });
      // Words in a card start hidden and rise when the card does.
      const cardWords = new Map<Element, gsap.core.Tween>();
      for (const group of all(el, "[data-words]"))
        if (inCard(group)) cardWords.set(group, words(group, { paused: true }));
        else words(group, { scrollTrigger: once(group, "top 92%") });

      const counters = all(el, "[data-count]");
      const count = (counter: HTMLElement, delay = 0) => {
        const state = { v: 0 };
        gsap.to(state, {
          v: Number(counter.dataset.count),
          duration: 1.8,
          delay,
          ease: "power3.out",
          onUpdate: () => void (counter.textContent = String(Math.round(state.v))),
        });
      };
      for (const counter of counters) {
        counter.textContent = "0";
        if (!inCard(counter))
          ScrollTrigger.create({ ...once(counter, "top 95%"), onEnter: () => count(counter) });
      }

      const rise = all(el, "[data-rise]");
      // Opacity, not visibility: buttons in a card must stay reachable with Tab before it rises.
      gsap.set(rise, { opacity: 0, y: 90, rotate: (i) => (i % 2 ? 4 : -4) });
      ScrollTrigger.batch(rise, {
        start: "top 92%",
        once: true,
        onEnter: (batch) => {
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            rotate: 0,
            duration: 1.1,
            ease: "back.out(1.5)",
            stagger: 0.12,
            clearProps: "transform,opacity",
          });
          batch.forEach((card, i) => {
            card
              .querySelectorAll("[data-words]")
              .forEach((g) =>
                gsap.delayedCall(0.35 + i * 0.12, () => void cardWords.get(g)?.play()),
              );
            card
              .querySelectorAll<HTMLElement>("[data-count]")
              .forEach((c) => count(c, 0.3 + i * 0.12));
          });
        },
      });

      const clip = all(el, "[data-clip]");
      gsap.set(clip, { clipPath: "inset(100% 0% 0% 0%)" });
      ScrollTrigger.batch(clip, {
        start: "top 90%",
        once: true,
        onEnter: (batch) => {
          gsap.to(batch, {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.2,
            ease: "expo.inOut",
            stagger: 0.09,
            clearProps: "clipPath",
          });
          gsap.from(
            batch.map((b) => b.querySelector("img")),
            {
              scale: 1.35,
              duration: 1.6,
              ease: "expo.out",
              stagger: 0.09,
              clearProps: "transform",
            },
          );
        },
      });

      for (const layer of all(el, "[data-parallax]")) {
        const n = Number(layer.dataset.parallax);
        gsap.fromTo(
          layer,
          { yPercent: -n },
          {
            yPercent: n,
            ease: "none",
            scrollTrigger: {
              trigger: layer.parentElement,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      }

      gsap.from(all(el, "[data-pop]"), {
        scale: 0,
        rotate: -200,
        duration: 1.2,
        ease: "elastic.out(1, 0.6)",
        stagger: 0.18,
        clearProps: "transform",
        scrollTrigger: once(el, "top 75%"),
      });

      return () => {
        for (const counter of counters) counter.textContent = counter.dataset.count ?? "";
      };
    });
    return () => mm.revert();
  }, [root, ready]);
}
