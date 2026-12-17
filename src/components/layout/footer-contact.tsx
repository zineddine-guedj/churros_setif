"use client";

import { useTranslations } from "next-intl";
import { brand } from "@/brand/brand.config";
import { useSiteData } from "@/data/repo";

export function FooterContact() {
  const t = useTranslations("footer");
  const settings = useSiteData("settings");
  const phone = settings?.contact.phone ?? brand.contact.phone.e164;
  const instagram = settings ? settings.socials.instagram : brand.socials.instagram;
  const display = phone.replace(/^\+213(\d{3})(\d{2})(\d{2})(\d{2})$/, "0$1 $2 $3 $4");
  const link = "inline-flex min-h-[var(--tap-target)] items-center underline";
  return (
    <>
      <a className={link} href={`tel:${phone}`}>
        <bdi dir="ltr">{display}</bdi>
      </a>
      {instagram && (
        <a className={link} href={instagram} target="_blank" rel="noreferrer">
          {t("follow")}
        </a>
      )}
    </>
  );
}
