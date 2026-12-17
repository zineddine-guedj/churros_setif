import { getTranslations, setRequestLocale } from "next-intl/server";
import { VisitPanel } from "@/components/reservation/visit-panel";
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
    <section
      id="events"
      className="mx-auto grid max-w-7xl items-start gap-10 px-6 pb-[var(--space-section)] pt-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16 lg:px-12 lg:pt-12"
    >
      <div>
        <h1 className="text-2xl">{t("title")}</h1>
        <p className="mt-3">{t("intro")}</p>
        <nav
          aria-label={t("types.label")}
          className="my-8 flex w-fit gap-1 rounded-full border border-border/20 bg-page p-1"
        >
          {(["table", "event"] as const).map((value) => (
            <Link
              key={value}
              href={value === "event" ? "/reservation?type=event#events" : "/reservation"}
              replace
              scroll={false}
              aria-current={value === type ? "page" : undefined}
              className="flex min-h-[var(--tap-target)] items-center rounded-full px-5 text-sm font-semibold text-text-muted transition-colors hover:bg-surface hover:text-text aria-[current]:bg-accent aria-[current]:text-on-accent aria-[current]:hover:bg-text"
            >
              {t(`types.${value}`)}
            </Link>
          ))}
        </nav>
        <Wizard key={type} type={type} />
      </div>
      <VisitPanel type={type} />
    </section>
  );
}
