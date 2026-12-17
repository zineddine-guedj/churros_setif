"use client";

import { useSiteData } from "@/data/repo";
import { Link } from "@/i18n/navigation";
import { formatPrice } from "@/lib/format";
import { localDay, onDay, topItems } from "@/lib/admin";
import { Page, Panel, Toggle, useMutate } from "./kit";
import { statusLabels } from "./operations";

export function Dashboard() {
  const orders = useSiteData("orders");
  const reservations = useSiteData("reservations");
  const products = useSiteData("products");
  const templates = useSiteData("boxTemplates");
  const settings = useSiteData("settings");
  const { mutate, notice } = useMutate();
  if (!orders || !reservations || !products || !templates || !settings) return null;

  const today = localDay(new Date());
  const todayOrders = onDay(orders, today);
  const todayBookings = onDay(reservations, today);
  const name = (id: string) =>
    [...products, ...templates].find((p) => p.id === id)?.name.fr ?? "Produit supprimé";
  const top = topItems(orders);

  return (
    <Page title="Tableau de bord">
      {notice}
      <Panel>
        <Toggle
          label={
            settings.open === false
              ? "Fermé : commandes et réservations en pause"
              : "Ouvert aux commandes et réservations"
          }
          checked={settings.open !== false}
          onChange={(open) => mutate("settings", (s) => ({ ...s, open }))}
        />
      </Panel>
      <div className="grid gap-4 md:grid-cols-2">
        <Panel>
          <h2 className="text-base">Commandes du jour ({todayOrders.length})</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {todayOrders.map((o) => (
              <li key={o.id}>
                {o.slot.slice(11)}, {o.customer.name}, {formatPrice(o.total, "fr")},{" "}
                {statusLabels[o.status]}
              </li>
            ))}
            {!todayOrders.length && (
              <li className="text-text-muted">Aucune commande aujourd’hui.</li>
            )}
          </ul>
          <Link
            href="/admin/orders"
            className="mt-2 inline-flex min-h-[var(--tap-target)] items-center text-sm underline"
          >
            Toutes les commandes
          </Link>
        </Panel>
        <Panel>
          <h2 className="text-base">Réservations du jour ({todayBookings.length})</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {todayBookings.map((r) => (
              <li key={r.id}>
                {r.time}, {r.customer.name}, {r.party} pers., {statusLabels[r.status]}
              </li>
            ))}
            {!todayBookings.length && (
              <li className="text-text-muted">Aucune réservation aujourd’hui.</li>
            )}
          </ul>
          <Link
            href="/admin/reservations"
            className="mt-2 inline-flex min-h-[var(--tap-target)] items-center text-sm underline"
          >
            Toutes les réservations
          </Link>
        </Panel>
      </div>
      <Panel>
        <h2 className="text-base">Les plus commandés</h2>
        {top.length ? (
          <ol className="mt-3 space-y-1 text-sm">
            {top.map((t) => (
              <li key={t.productId}>
                {name(t.productId)} : {t.qty}
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-3 text-sm text-text-muted">
            Les produits apparaîtront ici après les premières commandes.
          </p>
        )}
      </Panel>
      <Panel>
        <h2 className="text-base">Épuisé aujourd’hui ?</h2>
        <p className="mt-1 text-xs text-text-muted">
          Décoche un produit pour l’afficher « Épuisé » sur le menu.
        </p>
        <ul className="mt-2 grid sm:grid-cols-2">
          {products.map((p) => (
            <li key={p.id}>
              <Toggle
                label={p.name.fr}
                checked={p.available}
                onChange={(available) =>
                  mutate("products", (list) =>
                    list.map((x) => (x.id === p.id ? { ...x, available } : x)),
                  )
                }
              />
            </li>
          ))}
        </ul>
      </Panel>
    </Page>
  );
}
