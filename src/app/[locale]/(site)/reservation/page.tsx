import { getTranslations, setRequestLocale } from "next-intl/server";
import { Wizard } from "@/components/reservation/wizard";
import { Link } from "@/i18n/navigation";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ type?: string | string[] }>;
};

export default async function Page({ params, searchParams }: Props) {
  setRequestLocale((await params).locale);
  const type = (await searchParams).type === "event" ? "event" : "table";
  const t = await getTranslations("reservation");
  return (
    <section id="events" className="px-6 pb-[var(--space-section)] pt-12 lg:px-12">
      <h1 className="text-2xl">{t("title")}</h1>
      <p className="mt-3">{t("intro")}</p>
      <nav aria-label={t("types.label")} className="my-8 flex gap-2">
        {(["table", "event"] as const).map((value) => (
          <Link
            key={value}
            href={value === "event" ? "/reservation?type=event#events" : "/reservation"}
            replace
            scroll={false}
            aria-current={value === type ? "page" : undefined}
            className="flex min-h-[var(--tap-target)] items-center rounded-full border-2 border-border px-5 text-sm font-semibold aria-[current]:bg-accent aria-[current]:text-on-accent"
          >
            {t(`types.${value}`)}
          </Link>
        ))}
      </nav>
      <Wizard key={type} type={type} />
    </section>
  );
}
