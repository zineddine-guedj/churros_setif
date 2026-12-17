"use client";

import { useTranslations } from "next-intl";
import { brand } from "@/brand/brand.config";
import { Star } from "@/components/motion/star";
import { useSiteData } from "@/data/repo";

export function FindUs() {
  const t = useTranslations("landing.find");
  const hours = useSiteData("hours");
  const today = hours?.weekly.find((d) => !d.closed);
  return (
    <section className="grid gap-10 px-6 py-[var(--space-section)] md:grid-cols-2 lg:px-12">
      <div>
        <h2 className="text-2xl">{t("title")}</h2>
        <address className="mt-6 text-lg not-italic">
          {brand.address.venue}
          <br />
          {brand.address.floor}, {brand.address.city}
        </address>
        <h3 className="mt-8 text-base">{t("hours")}</h3>
        {today && (
          <p className="mt-2">
            {t("daily")},{" "}
            <bdi dir="ltr">
              {today.open} – {today.close}
            </bdi>
          </p>
        )}
        <p className="mt-1 text-xs text-text-muted">{t("hoursNote")}</p>
      </div>
      {/* Placeholder until the client confirms whether and where they deliver. */}
      <figure className="relative grid min-h-64 place-items-center overflow-hidden rounded-lg border-2 border-dashed border-border bg-surface">
        <div aria-hidden className="absolute size-56 rounded-full bg-brand opacity-30" />
        <Star className="relative size-14 text-accent" />
        <figcaption className="absolute bottom-4 px-4 text-center text-sm">
          <strong className="block">{t("delivery")}</strong>
          {t("deliveryNote")}
        </figcaption>
      </figure>
    </section>
  );
}
