"use client";

import { useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useSiteData } from "@/data/repo";
import { brand } from "@/brand/brand.config";
import { Link, usePathname, useRouter } from "@/i18n/navigation";

const names = { fr: "Français", ar: "العربية", en: "English" };
const order = ["en", "fr", "ar"] as const;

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
    <ul
      aria-label={t("language")}
      className="flex w-fit items-center gap-1 rounded-full border border-border/20 bg-page p-1"
    >
      {order
        .filter((l) => (enabled ?? brand.locales).includes(l))
        .map((locale) => (
          <li key={locale}>
            <Link
              href={pathname}
              locale={locale}
              hrefLang={locale}
              aria-label={`${locale === "ar" ? "ع" : locale.toUpperCase()}, ${names[locale]}`}
              aria-current={locale === current ? "true" : undefined}
              className={`grid size-[var(--tap-target)] place-items-center rounded-full text-text-muted transition-colors hover:bg-surface/60 hover:text-text aria-[current]:bg-surface aria-[current]:hover:bg-brand/40 aria-[current]:text-text ${locale === "ar" ? "text-lg" : "text-sm"}`}
            >
              {locale === "ar" ? "ع" : locale.toUpperCase()}
            </Link>
          </li>
        ))}
    </ul>
  );
}
