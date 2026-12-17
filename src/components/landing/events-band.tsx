import { useTranslations } from "next-intl";
import { Drip } from "@/components/motion/drip";
import { Reveal } from "@/components/motion/reveal";
import { Star } from "@/components/motion/star";
import { Words } from "@/components/motion/words";
import { ButtonLink } from "@/components/ui/button";

/** Churro stars drifting in the orange band: where they sit, how big, how fast. */
const stars = [
  "-top-8 end-[6%] size-40 [--float-time:10s]",
  "top-[58%] end-[22%] size-12 [--float-time:7s] [animation-delay:-2s]",
  "bottom-[14%] end-[4%] size-16 [--float-time:11s] [animation-delay:-5s]",
  "top-[20%] end-[38%] size-8 [--float-time:6s] [animation-delay:-3s] max-md:hidden",
];

export function EventsBand() {
  const t = useTranslations("landing.events");
  return (
    <Reveal>
      <div className="relative isolate overflow-hidden bg-brand px-6 py-[var(--space-section)] text-on-brand lg:px-12">
        {stars.map((place, i) => (
          <span key={i} data-pop aria-hidden className={`absolute -z-10 ${place}`}>
            <Star className="float-star size-full text-page opacity-35" />
          </span>
        ))}
        <h2 className="max-w-[20ch] text-2xl">
          <Words text={t("title")} />
        </h2>
        <p className="mt-4 text-lg">{t("body")}</p>
        <ButtonLink href="/reservation?type=event#events" className="mt-8">
          {t("cta")}
        </ButtonLink>
      </div>
      <Drip className="-mt-px h-12 text-brand lg:h-20" />
    </Reveal>
  );
}
