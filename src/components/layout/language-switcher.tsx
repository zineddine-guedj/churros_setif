"use client";

import { useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useSiteData } from "@/data/repo";
import { brand } from "@/brand/brand.config";
import { Link, usePathname, useRouter } from "@/i18n/navigation";

const names = { fr: "Français", ar: "العربية", en: "English" };

export function LanguageSwitcher() {
  const t = useTranslations("nav");
  const current = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const enabled = useSiteData("settings")?.locales;
  const off = enabled !== undefined && !enabled.includes(current as (typeof enabled)[number]);
  useEffect(() => {
    if (off) router.replace(pathname, { locale: brand.defaultLocale });
  }, [off, pathname, router]);
  return (
    <ul aria-label={t("language")} className="flex gap-1">
      {(enabled ?? brand.locales).map((locale) => (
        <li key={locale}>
          <Link
            href={pathname}
            locale={locale}
            hrefLang={locale}
            aria-label={`${locale === "ar" ? "ع" : locale.toUpperCase()}, ${names[locale]}`}
            aria-current={locale === current ? "true" : undefined}
            className="grid size-[var(--tap-target)] place-items-center rounded-full text-xs font-semibold aria-[current]:bg-surface"
          >
            {locale === "ar" ? "ع" : locale.toUpperCase()}
          </Link>
        </li>
      ))}
    </ul>
  );
}
