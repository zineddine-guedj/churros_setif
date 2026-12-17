import { Photo } from "@/components/ui/photo";
import { useTranslations } from "next-intl";
import { Reveal } from "@/components/motion/reveal";
import { Words } from "@/components/motion/words";

const photos = [
  "churros-box-open",
  "mojito",
  "ice-cream-cone",
  "box-with-drink",
  "iced-latte",
  "churros-kids",
  "tiramisu",
  "shop-mona-lisa",
];

export function Social() {
  const t = useTranslations("landing.social");
  return (
    <Reveal className="py-[var(--space-section)]">
      <h2 className="px-6 text-2xl lg:px-12">
        <Words text={t("title")} />
      </h2>
      <ul className="mt-8 grid grid-cols-2 gap-2 px-2 md:grid-cols-4">
        {photos.map((name) => (
          <li key={name} data-clip className="relative aspect-square overflow-hidden rounded-md">
            <Photo
              src={`/media/${name}.jpg`}
              sizes="(min-width: 768px) 25vw, 50vw"
              className="size-full"
            />
          </li>
        ))}
      </ul>
      {/* Placeholders on purpose: no invented reviews. Replace with real, permitted quotes. */}
      <div role="group" aria-label={t("reviews")} className="mt-10 overflow-hidden" dir="ltr">
        <div className="reviews-track flex w-max">
          {Array.from({ length: 8 }, (_, i) => (
            <figure
              key={i}
              aria-hidden={i > 0}
              className="me-4 w-72 shrink-0 rounded-lg border-2 border-dashed border-border p-5"
            >
              <blockquote dir="auto">{t("sample")}</blockquote>
            </figure>
          ))}
        </div>
      </div>
    </Reveal>
  );
}
