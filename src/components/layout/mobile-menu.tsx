"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { brand } from "@/brand/brand.config";
import { Link } from "@/i18n/navigation";
import { LanguageSwitcher } from "./language-switcher";
import { links } from "./links";

export function MobileMenu() {
  const t = useTranslations("nav");
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);
  const close = () => setOpen(false);
  const bar =
    "block h-0.5 w-6 rounded-full bg-text transition-transform duration-300 motion-reduce:transition-none";
  return (
    <div className="flex items-center gap-4 justify-self-end md:hidden">
      <span className="text-xs uppercase tracking-[0.2em] text-text-muted max-[359px]:hidden rtl:tracking-normal">
        {brand.name}
      </span>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={t(open ? "closeMenu" : "openMenu")}
        onClick={() => setOpen(!open)}
        className="grid size-14 shrink-0 place-content-center gap-1.5 rounded-full bg-surface transition-colors hover:bg-brand"
      >
        <span aria-hidden className={`${bar} ${open ? "translate-y-1 rotate-45" : ""}`} />
        <span aria-hidden className={`${bar} ${open ? "-translate-y-1 -rotate-45" : ""}`} />
      </button>
      <div
        id="mobile-menu"
        inert={!open}
        className={`absolute inset-x-0 top-full z-40 border-b border-border/15 bg-page px-6 pb-6 pt-2 shadow-lg transition-[opacity,translate,visibility] duration-300 motion-reduce:transition-none ${open ? "visible" : "invisible -translate-y-2 opacity-0"}`}
      >
        <ul className="divide-y divide-border/15">
          {links.map(({ key, href }) => (
            <li key={key}>
              <Link
                href={href}
                onClick={close}
                className="flex min-h-14 items-center text-sm font-medium uppercase tracking-[0.14em] transition-[color,padding] hover:ps-2 hover:text-accent rtl:tracking-normal"
              >
                {t(key)}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <LanguageSwitcher />
          <Link
            href="/boxes"
            onClick={close}
            className="flex min-h-[var(--tap-target)] items-center rounded-full border border-brand bg-surface px-5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors hover:bg-brand rtl:tracking-normal"
          >
            {t("order")}
          </Link>
        </div>
      </div>
    </div>
  );
}
