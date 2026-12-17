import { useTranslations } from "next-intl";
import { BoxBuilder } from "@/components/boxes/box-builder";

export function BuilderTeaser() {
  const t = useTranslations("builder");
  return (
    <section className="bg-surface px-6 py-[var(--space-section)] lg:px-12">
      <h2 className="text-2xl">{t("title")}</h2>
      <p className="mb-10 mt-3">{t("body")}</p>
      <BoxBuilder />
    </section>
  );
}
