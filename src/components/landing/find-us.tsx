"use client";

import { useLocale, useTranslations } from "next-intl";
import { brand } from "@/brand/brand.config";
import { ButtonLink } from "@/components/ui/button";
import { useRef, useState } from "react";
import { useReveal } from "@/components/motion/use-reveal";
import { Words } from "@/components/motion/words";
import { useSiteData } from "@/data/repo";
import { openStatus } from "@/lib/hours";

export function FindUs() {
  const t = useTranslations("landing.find");
  const hours = useSiteData("hours");
  const locale = useLocale();
  const settings = useSiteData("settings");
  const [now] = useState(() => new Date());
  const root = useRef<HTMLElement>(null);
  useReveal(root);
  const status = hours && openStatus(hours, now);
  const phone = settings?.contact.phone ?? brand.contact.phone.e164;
  const place = encodeURIComponent(`${brand.address.venue}, ${brand.address.city}`);
  const label = (d: { open: string; close: string; closed: boolean }) =>
    d.closed ? t("closed") : `${d.open} – ${d.close}`;
  // 4 January 2026 was a Sunday, so day N of the week is 4 + N.
  const dayName = (day: number) =>
    new Intl.DateTimeFormat(locale, { weekday: "long" }).format(new Date(2026, 0, 4 + day));
  const week = [6, 0, 1, 2, 3, 4, 5].flatMap((n) => hours?.weekly.filter((d) => d.day === n) ?? []);
  const same = week.length > 0 && week.every((d) => label(d) === label(week[0]));
  return (
    <section
      ref={root}
      className="grid gap-10 px-6 py-[var(--space-section)] md:grid-cols-2 lg:px-12"
    >
      <div>
        <h2 className="text-2xl">
          <Words text={t("title")} />
        </h2>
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
      <div data-rise className="flex flex-col overflow-hidden rounded-lg bg-surface shadow-lg">
        <div className="relative min-h-64 flex-1 bg-brand/30">
          <iframe
            title={t("map")}
            src={`https://maps.google.com/maps?q=${place}&hl=${locale}&z=16&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="absolute inset-0 size-full border-0 [filter:sepia(0.3)_saturate(0.85)]"
          />
        </div>
        <div className="flex flex-wrap items-center gap-3 p-5">
          {status && (
            <p
              className={`flex min-h-[var(--tap-target)] items-center gap-2 rounded-full px-4 text-sm font-semibold ${status.open ? "bg-brand text-on-brand" : "bg-page"}`}
            >
              <span
                aria-hidden
                className={`size-2 rounded-full ${status.open ? "bg-accent motion-safe:animate-pulse" : "bg-text-muted"}`}
              />
              <bdi>
                {status.open
                  ? t("openUntil", { time: status.until })
                  : status.opensToday
                    ? t("opensAt", { time: status.opensToday })
                    : t("closedToday")}
              </bdi>
            </p>
          )}
          <p className="text-sm text-text-muted">{t("deliveryArea")}</p>
          <div className="flex w-full flex-wrap gap-2 sm:ms-auto sm:w-auto">
            <ButtonLink
              href={`https://www.google.com/maps/dir/?api=1&destination=${place}`}
              target="_blank"
              rel="noreferrer"
              className="text-sm"
            >
              {t("directions")}
            </ButtonLink>
            <a
              href={`tel:${phone}`}
              className="inline-flex min-h-[var(--tap-target)] items-center rounded-full border-2 border-border px-5 text-sm font-semibold transition hover:bg-page hover:shadow-md motion-safe:hover:-translate-y-0.5"
            >
              {t("call")}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
