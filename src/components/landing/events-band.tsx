import { useTranslations } from "next-intl";
import { Drip } from "@/components/motion/drip";
import { ButtonLink } from "@/components/ui/button";

export function EventsBand() {
  const t = useTranslations("landing.events");
  return (
    <section>
      <div className="bg-brand px-6 py-[var(--space-section)] text-on-brand lg:px-12">
        <h2 className="max-w-[20ch] text-2xl">{t("title")}</h2>
        <p className="mt-4 text-lg">{t("body")}</p>
        <ButtonLink href="/reservation?type=event#events" className="mt-8">
          {t("cta")}
        </ButtonLink>
      </div>
      <Drip className="-mt-px h-12 text-brand lg:h-20" />
    </section>
  );
}
