"use client";

import { useEffect } from "react";
import { brand } from "@/brand/brand.config";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { demoLogin } from "@/lib/admin";
import { setSignedIn, useSignedIn } from "./session";

const links = [
  ["", "Tableau de bord"],
  ["orders", "Commandes"],
  ["reservations", "Réservations"],
  ["products", "Produits"],
  ["categories", "Catégories"],
  ["prices", "Prix"],
  ["boxes", "Boxes"],
  ["delivery", "Livraison"],
  ["hours", "Horaires"],
  ["content", "Contenu"],
  ["media", "Photos"],
  ["settings", "Réglages"],
] as const;

export function Shell({ children }: { children: React.ReactNode }) {
  const signedIn = useSignedIn();
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    if (signedIn === false) router.replace("/admin/login");
  }, [signedIn, router]);
  if (!signedIn) return null;

  const item =
    "flex min-h-[var(--tap-target)] items-center whitespace-nowrap rounded-full px-4 text-sm font-semibold transition-colors hover:bg-on-inverse/10 hover:text-on-inverse";
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15rem_1fr]">
      <aside className="bg-inverse p-3 text-on-inverse lg:p-4">
        <div className="lg:sticky lg:top-4">
          <p className="px-4 font-display text-base font-bold">{brand.name}</p>
          <p className="px-4 text-xs text-on-inverse-accent">Démo, rôle : {demoLogin.role}</p>
          <nav aria-label="Gestion" className="mt-3">
            <ul className="flex gap-1 overflow-x-auto lg:flex-col">
              {links.map(([slug, label]) => {
                const href = slug ? `/admin/${slug}` : "/admin";
                return (
                  <li key={slug}>
                    <Link
                      href={href}
                      aria-current={pathname === href ? "page" : undefined}
                      className={`${item} aria-[current]:bg-brand aria-[current]:text-on-brand aria-[current]:hover:bg-surface aria-[current]:hover:text-text`}
                    >
                      {label}
                    </Link>
                  </li>
                );
              })}
              <li className="lg:mt-4">
                <a href="/fr" target="_blank" rel="noreferrer" className={`${item} underline`}>
                  Voir le site
                </a>
              </li>
              <li>
                <button type="button" className={item} onClick={() => setSignedIn(false)}>
                  Se déconnecter
                </button>
              </li>
            </ul>
          </nav>
        </div>
      </aside>
      <main className="min-w-0 p-4 lg:p-8">{children}</main>
    </div>
  );
}
