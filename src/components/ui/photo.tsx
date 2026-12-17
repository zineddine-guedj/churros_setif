"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

type Props = {
  src: string;
  /** What the photo shows. Leave empty for photos with no name. */
  name?: string;
  sizes: string;
  className?: string;
  imageClassName?: string;
};

/** A photo that opens a bigger preview when clicked. Escape, the close button or a click anywhere closes it. */
export function Photo({ src, name, sizes, className = "", imageClassName = "" }: Props) {
  const t = useTranslations("photo");
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-label={name ? t("openNamed", { name }) : t("open")}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className={`group/photo relative block cursor-zoom-in overflow-hidden ${className}`}
      >
        <Image
          src={src}
          alt=""
          fill
          sizes={sizes}
          className={`object-cover transition-[scale,filter] duration-500 group-hover/photo:brightness-105 motion-safe:group-hover/photo:scale-105 ${imageClassName}`}
        />
      </button>
      {open && (
        <dialog
          ref={dialog}
          aria-label={name || t("open")}
          onClose={() => setOpen(false)}
          onClick={() => dialog.current?.close()}
          className="photo-preview m-auto size-full max-h-none max-w-none cursor-zoom-out bg-transparent p-4 backdrop:bg-inverse/85 sm:p-10"
        >
          <figure className="relative mx-auto flex size-full max-w-5xl flex-col gap-3">
            <div className="relative min-h-0 flex-1">
              <Image
                src={src}
                alt={name ?? ""}
                fill
                sizes="(min-width: 1024px) 64rem, 100vw"
                className="object-contain"
              />
            </div>
            {name && (
              <figcaption className="text-center font-semibold text-on-inverse">{name}</figcaption>
            )}
          </figure>
          <button
            type="button"
            aria-label={t("close")}
            className="absolute end-4 top-4 grid size-[var(--tap-target)] place-items-center rounded-full bg-page text-2xl leading-none text-text shadow-lg transition-colors hover:bg-surface"
          >
            <span aria-hidden>×</span>
          </button>
        </dialog>
      )}
    </>
  );
}
