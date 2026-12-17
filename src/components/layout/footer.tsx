import { useTranslations } from "next-intl";
import { brand } from "@/brand/brand.config";
import { Drip } from "@/components/motion/drip";

export function Footer() {
  const t = useTranslations("footer");
  const { address, contact, socials, slogan } = brand;
  return (
    <footer className="site-chrome overflow-hidden bg-inverse text-on-inverse">
      <div className="bg-page">
        <Drip className="h-12 text-inverse lg:h-20" />
      </div>
      <div className="grid gap-8 px-6 py-12 sm:grid-cols-2 lg:px-12">
        <div>
          <p className="font-display text-xl">{brand.name}</p>
          <p lang="ar" dir="rtl" className="mt-2 w-fit font-display text-lg text-on-inverse-accent">
            {slogan.text}
          </p>
        </div>
        <div className="sm:justify-self-end">
          <h2 className="text-sm">{t("find")}</h2>
          <address className="mt-2 flex flex-col items-start not-italic">
            <span>
              {address.venue}, {address.floor}
            </span>
            <a
              className="inline-flex min-h-[var(--tap-target)] items-center underline"
              href={`tel:${contact.phone.e164}`}
            >
              <bdi dir="ltr">{contact.phone.display}</bdi>
            </a>
            <a
              className="inline-flex min-h-[var(--tap-target)] items-center underline"
              href={socials.instagram}
              target="_blank"
              rel="noreferrer"
            >
              {t("follow")}
            </a>
          </address>
        </div>
      </div>
      <p
        aria-hidden
        dir="ltr"
        className="select-none text-center font-display text-[17vw] leading-[0.8] text-on-inverse-accent"
      >
        churros
      </p>
    </footer>
  );
}
