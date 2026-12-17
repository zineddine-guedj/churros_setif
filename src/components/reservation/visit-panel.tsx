"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { brand } from "@/brand/brand.config";
import { FooterPhone } from "@/components/layout/footer-contact";
import { useSiteData } from "@/data/repo";
import type { Reservation } from "@/data/types";

const photos = {
  table: "/media/box-with-drink.jpg",
  event: "/media/churros-loaded.jpg",
};

export function VisitPanel({ type }: { type: Reservation["type"] }) {
  const t = useTranslations();
  const hours = useSiteData("hours");
  const today = hours?.weekly.find((d) => d.day === new Date().getDay());
  const { venue, floor, city } = brand.address;
  return (
    <aside className="relative isolate flex min-h-[28rem] items-end overflow-hidden rounded-lg bg-inverse p-4 sm:p-6 lg:sticky lg:top-6 lg:h-[min(46rem,calc(100svh-3rem))]">
      <Image
        src={photos[type]}
        alt=""
        fill
        sizes="(min-width: 1024px) 50vw, 100vw"
        className="-z-10 object-cover"
      />
      <dl className="grid w-full gap-x-6 gap-y-4 rounded-md bg-page p-5 text-sm shadow-lg sm:grid-cols-2">
        <div className="sm:col-span-2">
          <dt className="text-text-muted">{t("landing.find.title")}</dt>
          <dd className="mt-1 text-base font-semibold">
            {venue}, {floor}, {city}
          </dd>
        </div>
        <div>
          <dt className="text-text-muted">{t("reservation.today")}</dt>
          <dd className="mt-1 flex min-h-[var(--tap-target)] items-center text-base font-semibold tabular-nums">
            {today &&
              (today.closed ? (
                t("landing.find.closed")
              ) : (
                <bdi>{`${today.open} – ${today.close}`}</bdi>
              ))}
          </dd>
        </div>
        <div>
          <dt className="text-text-muted">{t("reservation.phone")}</dt>
          <dd className="mt-1">
            <FooterPhone className="flex min-h-[var(--tap-target)] items-center text-base font-semibold underline underline-offset-4" />
          </dd>
        </div>
      </dl>
    </aside>
  );
}
