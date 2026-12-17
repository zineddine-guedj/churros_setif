"use client";

import { useState } from "react";
import { DayPicker } from "react-day-picker";
import { fr } from "react-day-picker/locale";
import "react-day-picker/style.css";
import { Button } from "@/components/ui/button";
import { useSiteData } from "@/data/repo";
import type { DeliveryZone, Hours, Order, Reservation, Status } from "@/data/types";
import { localDay, nextStatuses, onDay, parseAmount } from "@/lib/admin";
import { formatPrice } from "@/lib/format";
import { newId } from "@/lib/order";
import { Danger, Field, LocalizedField, Page, Panel, Saved, Toggle, field, useMutate } from "./kit";

export const statusLabels: Record<Status, string> = {
  new: "Nouvelle",
  confirmed: "Confirmée",
  done: "Terminée",
  cancelled: "Annulée",
};
const actions: Record<Status, string> = {
  new: "",
  confirmed: "Confirmer",
  done: "Marquer terminée",
  cancelled: "Refuser ou annuler",
};

function StatusActions({ status, onChange }: { status: Status; onChange: (s: Status) => void }) {
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {nextStatuses(status).map((next) =>
        next === "cancelled" ? (
          <Danger
            key={next}
            confirm="Annuler définitivement cette demande ?"
            onConfirm={() => onChange(next)}
          >
            {actions[next]}
          </Danger>
        ) : (
          <Button key={next} className="text-sm" onClick={() => onChange(next)}>
            {actions[next]}
          </Button>
        ),
      )}
    </div>
  );
}

export function Orders() {
  const orders = useSiteData("orders");
  const products = useSiteData("products");
  const templates = useSiteData("boxTemplates");
  const { mutate, notice } = useMutate();
  if (!orders || !products || !templates) return null;
  const name = (id: string) =>
    [...products, ...templates].find((p) => p.id === id)?.name.fr ?? "Produit supprimé";
  const set = (o: Order, status: Status) =>
    mutate("orders", (list) =>
      list.map((x) =>
        x.id === o.id && nextStatuses(x.status).includes(status) ? { ...x, status } : x,
      ),
    );
  const sorted = [...orders].sort((a, b) => b.slot.localeCompare(a.slot));
  return (
    <Page title="Commandes">
      {notice}
      {!orders.length && (
        <p className="text-sm text-text-muted">
          Les commandes passées sur le site apparaîtront ici.
        </p>
      )}
      <ul className="space-y-3">
        {sorted.map((o) => (
          <li key={o.id}>
            <Panel>
              <div className="flex flex-wrap justify-between gap-2">
                <p className="font-semibold">
                  {o.customer.name}, {o.slot.replace("T", " à ")}
                </p>
                <p className="text-sm font-semibold">{statusLabels[o.status]}</p>
              </div>
              <p className="mt-1 text-sm">
                {o.type === "delivery"
                  ? `Livraison : ${o.customer.address ?? ""}`
                  : "Retrait en boutique"}
                .{" "}
                <a className="underline" href={`tel:${o.customer.phone}`}>
                  {o.customer.phone}
                </a>
              </p>
              <ul className="mt-2 text-sm">
                {o.items.map((i) => (
                  <li key={i.productId}>
                    {i.qty} × {name(i.productId)} ({formatPrice(i.qty * i.unitPrice, "fr")})
                  </li>
                ))}
                {o.fee > 0 && <li>Livraison ({formatPrice(o.fee, "fr")})</li>}
              </ul>
              <p className="mt-2 text-sm font-semibold">Total : {formatPrice(o.total, "fr")}</p>
              <StatusActions status={o.status} onChange={(s) => set(o, s)} />
            </Panel>
          </li>
        ))}
      </ul>
    </Page>
  );
}

export function Reservations() {
  const reservations = useSiteData("reservations");
  const { mutate, notice } = useMutate();
  const [view, setView] = useState<"list" | "calendar">("list");
  const [day, setDay] = useState(() => new Date());
  if (!reservations) return null;
  const set = (r: Reservation, status: Status) =>
    mutate("reservations", (list) =>
      list.map((x) =>
        x.id === r.id && nextStatuses(x.status).includes(status) ? { ...x, status } : x,
      ),
    );
  const shown = (view === "list" ? [...reservations] : onDay(reservations, localDay(day))).sort(
    (a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`),
  );
  const tab =
    "min-h-[var(--tap-target)] rounded-full border-2 border-border px-5 text-sm font-semibold transition-colors hover:bg-surface aria-pressed:bg-accent aria-pressed:text-on-accent aria-pressed:hover:bg-text";
  return (
    <Page title="Réservations">
      {notice}
      <div className="flex gap-2">
        <button
          type="button"
          className={tab}
          aria-pressed={view === "list"}
          onClick={() => setView("list")}
        >
          Liste
        </button>
        <button
          type="button"
          className={tab}
          aria-pressed={view === "calendar"}
          onClick={() => setView("calendar")}
        >
          Calendrier
        </button>
      </div>
      {view === "calendar" && (
        <Panel className="w-fit max-w-full">
          <DayPicker
            mode="single"
            required
            className="reservation-calendar"
            locale={fr}
            selected={day}
            onSelect={setDay}
            modifiers={{
              booked: reservations
                .filter((r) => r.status !== "cancelled")
                .map((r) => new Date(`${r.date}T12:00`)),
            }}
            modifiersClassNames={{ booked: "font-bold underline" }}
          />
        </Panel>
      )}
      {!shown.length && (
        <p className="text-sm text-text-muted">
          {view === "list"
            ? "Les réservations faites sur le site apparaîtront ici."
            : "Aucune réservation ce jour-là."}
        </p>
      )}
      <ul className="space-y-3">
        {shown.map((r) => (
          <li key={r.id}>
            <Panel>
              <div className="flex flex-wrap justify-between gap-2">
                <p className="font-semibold">
                  {r.customer.name}, {r.date} à {r.time}
                </p>
                <p className="text-sm font-semibold">{statusLabels[r.status]}</p>
              </div>
              <p className="mt-1 text-sm">
                {r.type === "event" ? `Événement${r.occasion ? ` : ${r.occasion}` : ""}` : "Table"},{" "}
                {r.party} pers.
                {r.budget ? `, budget ${formatPrice(r.budget, "fr")}` : ""}.{" "}
                <a className="underline" href={`tel:${r.customer.phone}`}>
                  {r.customer.phone}
                </a>
              </p>
              {r.notes && <p className="mt-2 text-sm text-text-muted">{r.notes}</p>}
              <StatusActions status={r.status} onChange={(s) => set(r, s)} />
            </Panel>
          </li>
        ))}
      </ul>
    </Page>
  );
}

function ZoneForm({
  initial,
  onSave,
  onCancel,
}: {
  initial: DeliveryZone;
  onSave: (z: DeliveryZone) => void;
  onCancel: () => void;
}) {
  const [z, setZ] = useState(initial);
  const [fee, setFee] = useState(initial.id ? String(initial.fee) : "");
  const [min, setMin] = useState(initial.id ? String(initial.minOrder) : "");
  const [error, setError] = useState("");
  function submit(e: React.FormEvent) {
    e.preventDefault();
    const f = parseAmount(fee),
      m = parseAmount(min);
    const name = z.name.fr.trim();
    if (!name) return setError("Indique au moins le nom en français.");
    if (f === null || m === null)
      return setError(
        "Les frais et le minimum sont des nombres entiers de dinars (0 est possible).",
      );
    onSave({
      id: z.id || newId(),
      name: { fr: name, ar: z.name.ar.trim() || name, en: z.name.en.trim() || name },
      fee: f,
      minOrder: m,
    });
  }
  return (
    <Panel>
      <form noValidate onSubmit={submit} className="space-y-4">
        <h2 className="text-base">
          {initial.id ? `Modifier « ${initial.name.fr} »` : "Nouvelle zone"}
        </h2>
        <LocalizedField
          label="Nom de la zone"
          value={z.name}
          onChange={(name) => setZ({ ...z, name })}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Frais de livraison (DA)">
            <input
              className={field}
              inputMode="numeric"
              value={fee}
              onChange={(e) => setFee(e.target.value)}
            />
          </Field>
          <Field label="Commande minimum (DA)">
            <input
              className={field}
              inputMode="numeric"
              value={min}
              onChange={(e) => setMin(e.target.value)}
            />
          </Field>
        </div>
        {error && (
          <p role="alert" className="text-sm text-error">
            {error}
          </p>
        )}
        <div className="flex flex-wrap gap-3">
          <Button type="submit">Enregistrer</Button>
          <Button variant="outline" onClick={onCancel}>
            Annuler
          </Button>
        </div>
      </form>
    </Panel>
  );
}

export function Delivery() {
  const zones = useSiteData("deliveryZones");
  const { mutate, notice } = useMutate();
  const [editing, setEditing] = useState<DeliveryZone | null>(null);
  if (!zones) return null;
  return (
    <Page
      title="Livraison"
      hint="Sans aucune zone, la livraison est indiquée comme indisponible sur le site."
    >
      {notice}
      {editing ? (
        <ZoneForm
          key={editing.id}
          initial={editing}
          onCancel={() => setEditing(null)}
          onSave={async (z) => {
            const ok = await mutate("deliveryZones", (list) =>
              list.some((x) => x.id === z.id)
                ? list.map((x) => (x.id === z.id ? z : x))
                : [...list, z],
            );
            if (ok) setEditing(null);
          }}
        />
      ) : (
        <>
          <Button
            onClick={() =>
              setEditing({ id: "", name: { fr: "", ar: "", en: "" }, fee: 0, minOrder: 0 })
            }
          >
            Ajouter une zone
          </Button>
          <ul className="space-y-2">
            {zones.map((z) => (
              <li key={z.id}>
                <Panel className="flex flex-wrap items-center gap-3">
                  <div className="min-w-40 flex-1">
                    <p className="font-semibold">{z.name.fr}</p>
                    <p className="text-xs text-text-muted">
                      Frais {formatPrice(z.fee, "fr")}, minimum {formatPrice(z.minOrder, "fr")}
                    </p>
                  </div>
                  <Button variant="outline" className="text-sm" onClick={() => setEditing(z)}>
                    Modifier
                  </Button>
                  <Danger
                    confirm={`Supprimer « ${z.name.fr} » ?`}
                    onConfirm={() =>
                      mutate("deliveryZones", (list) => list.filter((x) => x.id !== z.id))
                    }
                  >
                    Supprimer
                  </Danger>
                </Panel>
              </li>
            ))}
          </ul>
        </>
      )}
    </Page>
  );
}

const weekdays = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];

function HoursForm({ initial }: { initial: Hours }) {
  const { mutate, notice } = useMutate();
  const [weekly, setWeekly] = useState(initial.weekly);
  const [exceptions, setExceptions] = useState(initial.exceptions);
  const [capacity, setCapacity] = useState(String(initial.slotCapacity));
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const touch = () => {
    setSaved(false);
    setError("");
  };
  const setDay = (day: number, patch: Partial<Hours["weekly"][number]>) => {
    touch();
    setWeekly(weekly.map((d) => (d.day === day ? { ...d, ...patch } : d)));
  };
  const setException = (i: number, patch: Partial<Hours["exceptions"][number]>) => {
    touch();
    setExceptions(exceptions.map((e, j) => (j === i ? { ...e, ...patch } : e)));
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const n = parseAmount(capacity);
    if (!n) return setError("La capacité par créneau doit être un nombre entier, au moins 1.");
    if (weekly.some((d) => !d.closed && (!d.open || !d.close)))
      return setError("Chaque jour ouvert a besoin d’une heure d’ouverture et de fermeture.");
    if (exceptions.some((x) => !x.date || (!x.closed && (!x.open || !x.close))))
      return setError(
        "Chaque exception a besoin d’une date, et de ses heures si la boutique est ouverte.",
      );
    if (new Set(exceptions.map((x) => x.date)).size !== exceptions.length)
      return setError("Deux exceptions portent sur la même date.");
    if (await mutate("hours", () => ({ weekly, exceptions, slotCapacity: n }))) setSaved(true);
  }

  return (
    <form noValidate onSubmit={submit} className="space-y-6">
      {notice}
      <Panel className="space-y-3">
        <h2 className="text-base">Semaine</h2>
        <p className="text-xs text-text-muted">
          Une fermeture avant l’heure d’ouverture (par ex. 01:00) veut dire après minuit.
        </p>
        {[6, 0, 1, 2, 3, 4, 5].map((n) => {
          const d = weekly.find((x) => x.day === n);
          if (!d) return null;
          return (
            <fieldset
              key={n}
              className="grid grid-cols-2 items-end gap-2 border-t border-border pt-2 sm:grid-cols-[1fr_10rem_10rem]"
            >
              <legend className="sr-only">{weekdays[n]}</legend>
              <div className="col-span-2 sm:col-span-1">
                <Toggle
                  label={`${weekdays[n]}${d.closed ? " (fermé)" : ""}`}
                  checked={!d.closed}
                  onChange={(open) => setDay(n, { closed: !open })}
                />
              </div>
              {!d.closed && (
                <>
                  <Field label="Ouvre">
                    <input
                      className={field}
                      type="time"
                      value={d.open}
                      onChange={(e) => setDay(n, { open: e.target.value })}
                    />
                  </Field>
                  <Field label="Ferme">
                    <input
                      className={field}
                      type="time"
                      value={d.close}
                      onChange={(e) => setDay(n, { close: e.target.value })}
                    />
                  </Field>
                </>
              )}
            </fieldset>
          );
        })}
      </Panel>
      <Panel className="space-y-3">
        <h2 className="text-base">Jours exceptionnels</h2>
        {exceptions.map((x, i) => (
          <div key={i} className="grid gap-2 border-t border-border pt-3 sm:grid-cols-2">
            <Field label="Date">
              <input
                className={field}
                type="date"
                value={x.date}
                onChange={(e) => setException(i, { date: e.target.value })}
              />
            </Field>
            <Toggle
              label={x.closed ? "Fermé ce jour-là" : "Ouvert ce jour-là"}
              checked={!x.closed}
              onChange={(open) =>
                setException(
                  i,
                  open
                    ? { closed: false, open: x.open ?? "10:00", close: x.close ?? "22:00" }
                    : { closed: true },
                )
              }
            />
            {!x.closed && (
              <>
                <Field label="Ouvre">
                  <input
                    className={field}
                    type="time"
                    value={x.open ?? ""}
                    onChange={(e) => setException(i, { open: e.target.value })}
                  />
                </Field>
                <Field label="Ferme">
                  <input
                    className={field}
                    type="time"
                    value={x.close ?? ""}
                    onChange={(e) => setException(i, { close: e.target.value })}
                  />
                </Field>
              </>
            )}
            <div>
              <Button
                variant="outline"
                className="text-sm"
                onClick={() => {
                  touch();
                  setExceptions(exceptions.filter((_, j) => j !== i));
                }}
              >
                Retirer
              </Button>
            </div>
          </div>
        ))}
        <Button
          variant="outline"
          className="text-sm"
          onClick={() => {
            touch();
            setExceptions([...exceptions, { date: "", closed: true }]);
          }}
        >
          Ajouter une date
        </Button>
      </Panel>
      <Panel>
        <Field label="Capacité par créneau de 30 min (places pour les tables, nombre de commandes pour le retrait)">
          <input
            className={`${field} !w-28`}
            inputMode="numeric"
            value={capacity}
            onChange={(e) => {
              touch();
              setCapacity(e.target.value);
            }}
          />
        </Field>
      </Panel>
      {error && (
        <p role="alert" className="text-sm text-error">
          {error}
        </p>
      )}
      <div className="flex items-center gap-3">
        <Button type="submit">Enregistrer les horaires</Button>
        <Saved show={saved} />
      </div>
    </form>
  );
}

export function HoursEditor() {
  const hours = useSiteData("hours");
  if (!hours) return null;
  return (
    <Page title="Horaires">
      <HoursForm initial={hours} />
    </Page>
  );
}
