"use client";

import { useLocale } from "next-intl";
import type { Locale } from "@/brand/brand.config";
import { useSiteData } from "@/data/repo";

export function AnnouncementBar() {
  const locale = useLocale() as Locale;
  const banner = useSiteData("content")?.banners.find((b) => b.visible);
  if (!banner) return null;
  return (
    <p className="site-chrome bg-inverse px-4 py-2 text-center text-xs font-semibold text-on-inverse">
      {banner.text[locale]}
    </p>
  );
}
