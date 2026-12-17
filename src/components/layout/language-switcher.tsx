"use client";

import { useLocale, useTranslations } from "next-intl";
import { brand } from "@/brand/brand.config";
import { Link, usePathname } from "@/i18n/navigation";

const names = { fr: "Français", ar: "العربية", en: "English" };

export function LanguageSwitcher() {
  const t = useTranslations("nav");
  const current = useLocale();
  const pathname = usePathname();
  return (
    <ul aria-label={t("language")} className="flex gap-1">
      {brand.locales.map((locale) => (
        <li key={locale}>
          <Link
            href={pathname}
            locale={locale}
            hrefLang={locale}
            aria-label={names[locale]}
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
