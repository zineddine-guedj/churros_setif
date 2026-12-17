"use client";

import { useTranslations } from "next-intl";
import { useSiteData } from "@/data/repo";

/** WhatsApp once a number is confirmed in settings; a call button until then. */
export function ContactButton() {
  const t = useTranslations("landing.find");
  const settings = useSiteData("settings");
  if (!settings) return null;
  const whatsapp = settings.whatsapp?.replace(/\D/g, "");
  return (
    <a
      href={whatsapp ? `https://wa.me/${whatsapp}` : `tel:${settings.contact.phone}`}
      {...(whatsapp ? { target: "_blank", rel: "noreferrer" } : {})}
      className="fixed bottom-4 end-4 z-30 flex min-h-[var(--tap-target)] items-center rounded-full bg-accent px-5 font-semibold text-on-accent"
    >
      {whatsapp ? t("whatsapp") : t("call")}
    </a>
  );
}
