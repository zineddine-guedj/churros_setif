import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { use } from "react";
import { BoxBuilder } from "@/components/boxes/box-builder";
import { Checkout } from "@/components/boxes/checkout";

export default function Page({ params }: { params: Promise<{ locale: string }> }) {
  setRequestLocale(use(params).locale);
  const t = useTranslations("builder");
  return (
    <>
      <section className="bg-surface px-6 py-12 lg:px-12">
        <h1 className="text-2xl">{t("title")}</h1>
        <p className="mb-10 mt-3">{t("body")}</p>
        <BoxBuilder withExtras />
      </section>
      <Checkout />
    </>
  );
}
