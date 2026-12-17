"use client";

import { useLocale, useTranslations } from "next-intl";
import { brand } from "@/brand/brand.config";
import { Star } from "@/components/motion/star";
import { useSiteData } from "@/data/repo";

export function FindUs() {
  const t = useTranslations("landing.find");
  const hours = useSiteData("hours");
  const locale = useLocale();
  const label = (d: { open: string; close: string; closed: boolean }) =>
    d.closed ? t("closed") : `${d.open} – ${d.close}`;
  // 4 January 2026 was a Sunday, so day N of the week is 4 + N.
  const dayName = (day: number) =>
    new Intl.DateTimeFormat(locale, { weekday: "long" }).format(new Date(2026, 0, 4 + day));
  const week = [6, 0, 1, 2, 3, 4, 5].flatMap((n) => hours?.weekly.filter((d) => d.day === n) ?? []);
  const same = week.length > 0 && week.every((d) => label(d) === label(week[0]));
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
        {same ? (
          <p className="mt-2">
            {t("daily")}, <bdi>{label(week[0])}</bdi>
          </p>
        ) : (
          <dl className="mt-2 grid w-fit grid-cols-[auto_auto] gap-x-6 gap-y-1">
            {week.map((d) => (
              <div key={d.day} className="contents">
                <dt>{dayName(d.day)}</dt>
                <dd className="tabular-nums">
                  <bdi>{label(d)}</bdi>
                </dd>
              </div>
            ))}
          </dl>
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
