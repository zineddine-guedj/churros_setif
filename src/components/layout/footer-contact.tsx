"use client";

import { useTranslations } from "next-intl";
import { brand } from "@/brand/brand.config";
import { useSiteData } from "@/data/repo";

function usePhone() {
  const phone = useSiteData("settings")?.contact.phone ?? brand.contact.phone.e164;
  return { phone, display: phone.replace(/^\+213(\d{3})(\d{2})(\d{2})(\d{2})$/, "0$1 $2 $3 $4") };
}

export function FooterPhone({ className }: { className: string }) {
  const { phone, display } = usePhone();
  return (
    <a className={className} href={`tel:${phone}`}>
      <bdi dir="ltr">{display}</bdi>
    </a>
  );
}

export function FooterInstagram() {
  const t = useTranslations("footer");
  const settings = useSiteData("settings");
  const url = settings ? settings.socials.instagram : brand.socials.instagram;
  if (!url) return null;
  return (
    <a
      className="mt-6 inline-flex min-h-[var(--tap-target)] items-center gap-3 rounded-full border border-border/20 bg-page px-6 text-sm text-text transition-colors hover:border-brand hover:bg-surface"
      href={url}
      target="_blank"
      rel="noreferrer"
      aria-label={`@${brand.handle.replace(/^@/, "")}, ${t("follow")}`}
    >
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className="size-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" />
      </svg>
      <bdi dir="ltr">@{brand.handle.replace(/^@/, "")}</bdi>
    </a>
  );
}
