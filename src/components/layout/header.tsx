import Image from "next/image";
import { useTranslations } from "next-intl";
import { brand } from "@/brand/brand.config";
import { Link } from "@/i18n/navigation";
import { LanguageSwitcher } from "./language-switcher";
import { links } from "./links";
import { MobileMenu } from "./mobile-menu";

export function Header() {
  const t = useTranslations();
  return (
    <header className="site-chrome relative z-30 grid max-md:border-b max-md:border-border/15 grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 px-4 py-3 lg:px-10 xl:grid-cols-[1fr_auto_auto] xl:gap-x-8 xl:py-3">
      <div className="flex items-center gap-6">
        <Link
          href="/"
          aria-label={t("nav.home")}
          className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-full border border-border/15 bg-page transition hover:border-brand hover:shadow-md xl:size-20"
        >
          <Image
            src={brand.logo.src}
            alt={brand.name}
            width={brand.logo.minWidthPx}
            height={brand.logo.minWidthPx}
            loading="eager"
            className="w-14 xl:w-[4.25rem]"
          />
        </Link>
        <p className="hidden text-xs uppercase tracking-[0.2em] text-text-muted rtl:tracking-normal min-[1700px]:block">
          {t("home.title")}
        </p>
      </div>
      <nav
        aria-label={t("nav.label")}
        className="order-last col-span-2 overflow-x-auto max-md:hidden xl:order-none xl:col-span-1"
      >
        <ul className="flex gap-1">
          {links.map(({ key, href }) => (
            <li key={key}>
              <Link
                href={href}
                className="flex min-h-[var(--tap-target)] items-center whitespace-nowrap rounded-full px-3 text-xs font-medium uppercase tracking-[0.14em] transition-colors hover:bg-surface rtl:text-sm rtl:tracking-normal"
              >
                {t(`nav.${key}`)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <MobileMenu />
      <div className="flex items-center gap-4 justify-self-end max-md:hidden">
        <LanguageSwitcher />
        <Link
          href="/boxes"
          className="group hidden min-h-12 items-center gap-4 whitespace-nowrap rounded-full border border-brand bg-surface px-7 text-xs font-semibold uppercase tracking-[0.14em] transition-colors hover:bg-brand rtl:text-sm rtl:tracking-normal sm:flex"
        >
          {t("nav.order")}
          <span aria-hidden className="inline-block rtl:-scale-x-100">
            <span className="inline-block text-lg text-accent transition-transform duration-300 group-hover:-translate-y-0.5 motion-reduce:transition-none">
              ↗
            </span>
          </span>
        </Link>
      </div>
    </header>
  );
}
