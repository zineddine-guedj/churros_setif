import { useTranslations } from "next-intl";
import { Reveal } from "@/components/motion/reveal";
import { Star } from "@/components/motion/star";
import { Words } from "@/components/motion/words";

const steps = ["choose", "order", "enjoy"] as const;

export function Steps() {
  const t = useTranslations("landing.steps");
  return (
    <Reveal className="px-6 py-[var(--space-section)] lg:px-12">
      <h2 className="text-2xl">
        <Words text={t("title")} />
      </h2>
      <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-6">
        {steps.map((key, i) => (
          <li key={key} className="relative">
            <div className="flex items-center">
              <span
                data-pop
                className="relative grid size-16 shrink-0 place-items-center text-on-brand"
              >
                <Star className="absolute inset-0 size-full text-brand" />
                <span className="relative font-display font-bold">{i + 1}</span>
              </span>
              {i < steps.length - 1 && (
                <svg
                  aria-hidden
                  viewBox="0 0 100 20"
                  preserveAspectRatio="none"
                  className="ms-3 hidden h-5 flex-1 text-accent md:block rtl:-scale-x-100"
                >
                  <path
                    className="draw"
                    pathLength={1}
                    d="M0 10 C 25 -4, 75 24, 100 10"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              )}
            </div>
            <h3 className="mt-4 text-lg">{t(`${key}.title`)}</h3>
            <p className="mt-2 max-w-[32ch]">{t(`${key}.body`)}</p>
          </li>
        ))}
      </ol>
    </Reveal>
  );
}
