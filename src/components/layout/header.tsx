import Image from "next/image";
import { useTranslations } from "next-intl";
import { brand } from "@/brand/brand.config";
import { Link } from "@/i18n/navigation";
import { BoxCounter } from "./box-counter";
import { LanguageSwitcher } from "./language-switcher";

const links = [
  { key: "menu", href: "/menu" },
  { key: "boxes", href: "/boxes" },
  { key: "reservation", href: "/reservation" },
  { key: "events", href: "/reservation?type=event#events" },
] as const;

export function Header() {
  const t = useTranslations("nav");
  return (
    <header className="site-chrome grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-4 py-2 lg:grid-cols-[1fr_auto_1fr] lg:px-8">
      <nav
        aria-label={t("label")}
        className="order-last col-span-2 overflow-x-auto lg:order-none lg:col-span-1"
      >
        <ul className="flex gap-1">
          {links.map(({ key, href }) => (
            <li key={key}>
              <Link
                href={href}
                className="flex min-h-[var(--tap-target)] items-center whitespace-nowrap rounded-full px-3 text-sm font-semibold"
              >
                {t(key)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <Link href="/" aria-label={t("home")} className="justify-self-start lg:justify-self-center">
        <Image
          src={brand.logo.src}
          alt={brand.name}
          width={brand.logo.minWidthPx}
          height={brand.logo.minWidthPx}
          loading="eager"
        />
      </Link>
      <div className="flex items-center gap-2 justify-self-end">
        <LanguageSwitcher />
        <BoxCounter />
      </div>
    </header>
  );
}
