import Image from "next/image";
import { useTranslations } from "next-intl";
import { brand } from "@/brand/brand.config";
import { Drip } from "@/components/motion/drip";
import { Link } from "@/i18n/navigation";
import { FooterInstagram, FooterPhone } from "./footer-contact";
import { LanguageSwitcher } from "./language-switcher";
import { PauseAnimations } from "./pause-animations";

const link =
  "flex min-h-[var(--tap-target)] items-center text-on-inverse opacity-80 transition-opacity hover:opacity-100";

export function Footer() {
  const t = useTranslations();
  const { address, slogan } = brand;
  return (
    <footer className="site-chrome [contain-intrinsic-size:auto_32rem] [content-visibility:auto]">
      <Drip className="h-12 -scale-y-100 text-inverse md:h-20" />
      <div className="-mt-px bg-inverse px-6 pb-10 pt-8 text-on-inverse lg:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="grid items-center gap-12 lg:grid-cols-[1fr_auto]">
            <div>
              <span className="grid size-28 place-items-center overflow-hidden rounded-full border border-border/15 bg-page">
                <Image src={brand.logo.src} alt={brand.name} width={96} height={96} />
              </span>
              <p className="mt-6 max-w-[30ch] text-xl leading-snug">{t("home.intro")}</p>
              <div className="mt-4 space-y-2 text-xs uppercase tracking-[0.18em] text-on-inverse-accent rtl:tracking-normal">
                <p>
                  {address.venue}, {address.floor}
                </p>
                <p>{t("footer.cod")}</p>
              </div>
              <FooterInstagram />
            </div>
            <nav
              aria-label={t("footer.links")}
              className="grid grid-cols-2 gap-x-10 text-base sm:grid-cols-3 lg:gap-x-16"
            >
              <ul>
                <li>
                  <Link className={link} href="/">
                    {t("footer.home")}
                  </Link>
                </li>
                <li>
                  <Link className={link} href="/menu">
                    {t("nav.menu")}
                  </Link>
                </li>
                <li>
                  <Link className={link} href="/boxes">
                    {t("nav.boxes")}
                  </Link>
                </li>
              </ul>
              <ul>
                <li>
                  <Link className={link} href="/boxes#order">
                    {t("footer.order")}
                  </Link>
                </li>
                <li>
                  <Link className={link} href="/reservation">
                    {t("nav.reservation")}
                  </Link>
                </li>
                <li>
                  <Link className={link} href="/reservation?type=event#events">
                    {t("nav.events")}
                  </Link>
                </li>
              </ul>
              <ul className="max-sm:col-span-2">
                <li>
                  <FooterPhone className={link} />
                </li>
              </ul>
            </nav>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-brand pt-8">
            <p className="text-xs uppercase tracking-[0.18em] text-on-inverse-accent rtl:tracking-normal">
              © {new Date().getFullYear()} {brand.name}
            </p>
            <p
              lang="ar"
              dir="rtl"
              className="font-display text-base font-bold text-on-inverse-accent"
            >
              {slogan.text}
            </p>
            <div className="flex flex-wrap items-center gap-3 md:ms-auto">
              <PauseAnimations />
              <LanguageSwitcher />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
