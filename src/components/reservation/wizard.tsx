"use client";

import { useEffect, useRef, useState } from "react";
import { DayPicker } from "react-day-picker";
import { arDZ, enGB, fr } from "react-day-picker/locale";
import "react-day-picker/style.css";
import { useLocale, useTranslations } from "next-intl";
import { brand, type Locale } from "@/brand/brand.config";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { repo, useSiteData } from "@/data/repo";
import type { Reservation } from "@/data/types";
import { Link } from "@/i18n/navigation";
import { formatPrice } from "@/lib/format";
import { newId, normalizePhone, whatsappUrl } from "@/lib/order";
import { calendarFile, reservationSlots } from "@/lib/reservation";

type Type = Reservation["type"];
type ErrorKey =
  "date" | "time" | "party" | "occasion" | "budget" | "name" | "phone" | "full" | "taken" | "save";

const steps = ["date", "time", "guests", "contact"] as const;
const MAX_DAYS_AHEAD = 60;
const pickerLocales = { fr, ar: arDZ, en: enGB };
const tags = { fr: "fr-DZ", ar: "ar-DZ", en: "en-GB" };
const digits = (s: string) => s.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660));
const control =
  "flex min-h-[var(--tap-target)] items-center justify-center rounded-full border-2 border-border px-4 text-sm font-semibold transition-colors not-disabled:hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40";

export function Wizard({ type }: { type: Type }) {
  const t = useTranslations("reservation");
  const locale = useLocale() as Locale;
  const hours = useSiteData("hours");
  const reservations = useSiteData("reservations");
  const settings = useSiteData("settings");

  const [now, setNow] = useState(() => new Date());
  const [step, setStep] = useState(0);
  const [day, setDay] = useState<Date>();
  const [slot, setSlot] = useState<{ date: string; time: string }>();
  const [party, setParty] = useState("2");
  const [occasion, setOccasion] = useState("");
  const [budget, setBudget] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Partial<Record<ErrorKey, true>>>({});
  const [saved, setSaved] = useState<Reservation>();
  const [busy, setBusy] = useState(false);

  // Move focus to the new step's heading, so keyboard and screen-reader users follow along.
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  useEffect(() => {
    if (moved.current) heading.current?.focus();
  }, [step, saved]);
  const go = (to: number) => {
    moved.current = true;
    setErrors({});
    setNow(new Date());
    setStep(to);
  };

  if (!hours || !reservations || !settings) return <Card className="min-h-96" />;

  if (settings.open === false)
    return (
      <Card className="p-6 sm:p-8">
        <p role="status">{t("paused")}</p>
      </Card>
    );

  const isEvent = type === "event";
  const slotsFor = (d: Date) => reservationSlots(hours, reservations, d, now);
  // Events are requests the shop confirms by hand, so table seats don't limit them.
  const daySlots = day ? reservationSlots(hours, isEvent ? [] : reservations, day, now) : [];
  const chosen = daySlots.find((s) => s.date === slot?.date && s.time === slot?.time);
  const guests = Number(digits(party));
  const maxGuests = isEvent ? Infinity : (chosen?.seats ?? 1);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const last = new Date(today.getFullYear(), today.getMonth(), today.getDate() + MAX_DAYS_AHEAD);
  const err = (key: ErrorKey) => (errors[key] ? t(`errors.${key}`, { n: maxGuests }) : undefined);
  const dateLabel = (date: string) =>
    new Intl.DateTimeFormat(tags[locale], {
      weekday: "long",
      day: "numeric",
      month: "long",
    }).format(new Date(`${date}T12:00`));

  function validate(at: number) {
    const found: Partial<Record<ErrorKey, true>> = {};
    if (at === 0 && !day) found.date = true;
    if (at === 1 && !chosen) found.time = true;
    if (at === 2) {
      if (!Number.isInteger(guests) || guests < 1) found.party = true;
      else if (guests > maxGuests) found.full = true;
      if (isEvent && !occasion.trim()) found.occasion = true;
      if (isEvent && budget.trim() && !/^\d+$/.test(digits(budget).replace(/\s/g, "")))
        found.budget = true;
    }
    if (at === 3) {
      if (!name.trim()) found.name = true;
      if (!normalizePhone(phone)) found.phone = true;
    }
    setErrors(found);
    return Object.keys(found).length === 0;
  }

  async function save() {
    if (!slot || !day || busy) return;
    setBusy(true);
    try {
      // Re-read: the slot may have filled up (another tab) or passed while the form was open.
      const current = await repo.get("reservations");
      const fresh = reservationSlots(hours!, isEvent ? [] : current, day, new Date()).find(
        (s) => s.date === slot.date && s.time === slot.time,
      );
      if (!fresh || (!isEvent && fresh.seats < guests)) {
        go(1);
        setSlot(undefined);
        setErrors({ taken: true });
        return;
      }
      const amount = digits(budget).replace(/\s/g, "");
      const reservation: Reservation = {
        id: newId(),
        ...slot,
        party: guests,
        type,
        customer: { name: name.trim(), phone: normalizePhone(phone)! },
        notes: notes.trim(),
        status: "new",
        ...(isEvent ? { occasion: occasion.trim() } : {}),
        ...(isEvent && amount ? { budget: Number(amount) } : {}),
      };
      await repo.set("reservations", [...current, reservation]);
      moved.current = true;
      setSaved(reservation);
    } catch {
      setErrors({ save: true });
    } finally {
      setBusy(false);
    }
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!validate(step)) return;
    if (step < 3) go(step + 1);
    else void save();
  }

  const stepNames = [...steps, "done"] as const;
  const progress = (
    <ol aria-label={t("steps.label")} className="mb-8 grid grid-cols-5 gap-1.5 text-xs">
      {stepNames.map((key, i) => {
        const at = saved ? 4 : step;
        return (
          <li
            key={key}
            aria-current={i === at ? "step" : undefined}
            className={`border-t-4 pt-2 transition-colors ${i <= at ? "border-accent" : "border-border/15"} ${i === at ? "font-semibold" : "text-text-muted"}`}
          >
            <span className="max-sm:sr-only">{t(`steps.${key}`)}</span>
          </li>
        );
      })}
    </ol>
  );

  if (saved) {
    const summary = [
      `${t("date")}: ${dateLabel(saved.date)}`,
      `${t("time")}: ${saved.time}`,
      t("guestCount", { n: saved.party }),
      ...(saved.occasion ? [`${t("occasion")}: ${saved.occasion}`] : []),
      ...(saved.budget ? [`${t("budget")}: ${formatPrice(saved.budget, locale)}`] : []),
      `${t("name")}: ${saved.customer.name}`,
      `${t("phone")}: ${saved.customer.phone}`,
      ...(saved.notes ? [`${t("notes")}: ${saved.notes}`] : []),
    ];
    const { venue, floor, city } = brand.address;
    const ics = calendarFile(
      saved,
      `${t(`types.${saved.type}`)}, ${brand.name}`,
      `${venue}, ${floor}, ${city}`,
      now,
    );
    const link =
      "inline-flex min-h-[var(--tap-target)] items-center rounded-full px-6 font-semibold";
    return (
      <Card className="p-6 sm:p-8">
        {progress}
        <h2 ref={heading} tabIndex={-1} className="text-xl outline-none">
          {t(saved.type === "event" ? "doneEvent" : "doneTable")}
        </h2>
        <p className="mt-3">{t("doneBody")}</p>
        <ul className="mt-6 space-y-1 rounded-md bg-page p-4 text-sm">
          {summary.map((line, i) => (
            <li key={i}>
              <bdi>{line}</bdi>
            </li>
          ))}
        </ul>
        {!settings.whatsapp && (
          <p className="mt-4 rounded-md border-2 border-dashed border-border p-3 text-sm">
            {t("noNumber")}
          </p>
        )}
        <div className="mt-6 flex flex-wrap gap-3">
          <a
            className={`${link} bg-accent text-on-accent`}
            href={whatsappUrl(settings.whatsapp, [t("hello"), ...summary].join("\n"))}
            target="_blank"
            rel="noreferrer"
          >
            {t("whatsapp")}
          </a>
          <a
            className={`${link} border-2 border-border`}
            href={`data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`}
            download="churros-setif.ics"
          >
            {t("calendar")}
          </a>
        </div>
        <button
          type="button"
          className="mt-4 inline-flex min-h-[var(--tap-target)] items-center text-sm underline"
          onClick={() => {
            setSaved(undefined);
            setDay(undefined);
            setSlot(undefined);
            setNotes("");
            go(0);
          }}
        >
          {t("again")}
        </button>
      </Card>
    );
  }

  const titles = [
    "dateTitle",
    "timeTitle",
    isEvent ? "eventTitle" : "guestsTitle",
    "contactTitle",
  ] as const;
  const alert = (key: ErrorKey) =>
    err(key) && (
      <p role="alert" className="text-sm text-error">
        {err(key)}
      </p>
    );

  return (
    <Card className="p-6 sm:p-8">
      {progress}
      <form noValidate onSubmit={submit} className="space-y-6">
        <h2 ref={heading} tabIndex={-1} className="text-xl outline-none">
          {t(titles[step])}
        </h2>

        {step === 0 && (
          <>
            <DayPicker
              mode="single"
              className="reservation-calendar"
              locale={pickerLocales[locale]}
              dir={locale === "ar" ? "rtl" : "ltr"}
              numerals="latn"
              selected={day}
              onSelect={(d) => {
                setDay(d);
                setSlot(undefined);
                setErrors({});
              }}
              defaultMonth={day ?? today}
              startMonth={today}
              endMonth={last}
              disabled={[
                { before: today },
                { after: last },
                (d: Date) =>
                  (isEvent ? reservationSlots(hours, [], d, now) : slotsFor(d)).length === 0,
              ]}
            />
            {alert("date")}
          </>
        )}

        {step === 1 && day && (
          <>
            {daySlots.length ? (
              <fieldset>
                <legend className="text-sm text-text-muted">{dateLabel(daySlots[0].date)}</legend>
                <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {daySlots.map((s) => (
                    <label
                      key={`${s.date}T${s.time}`}
                      className={`${control} cursor-pointer tabular-nums has-checked:bg-accent has-checked:text-on-accent has-checked:hover:bg-text has-focus-visible:outline-2`}
                    >
                      <input
                        type="radio"
                        name="time"
                        className="sr-only"
                        checked={s.date === slot?.date && s.time === slot?.time}
                        onChange={() => {
                          setSlot({ date: s.date, time: s.time });
                          setErrors({});
                        }}
                      />
                      {s.time}
                    </label>
                  ))}
                </div>
              </fieldset>
            ) : (
              <p>{t("noTimes")}</p>
            )}
            {alert("time")}
            {alert("taken")}
          </>
        )}

        {step === 2 && !isEvent && (
          <div>
            <label htmlFor="party" className="text-sm font-semibold">
              {t("party")}
            </label>
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                className={control}
                aria-label={t("fewer")}
                disabled={guests <= 1}
                onClick={() => setParty(String(Math.max(1, (guests || 2) - 1)))}
              >
                −
              </button>
              <input
                id="party"
                inputMode="numeric"
                value={party}
                onChange={(e) => setParty(e.target.value)}
                aria-invalid={errors.party || undefined}
                className="min-h-[var(--tap-target)] w-20 rounded-md border-2 border-border bg-page text-center aria-[invalid]:border-error"
              />
              <button
                type="button"
                className={control}
                aria-label={t("more")}
                disabled={guests >= maxGuests}
                onClick={() => setParty(String((guests || 0) + 1))}
              >
                +
              </button>
            </div>
            <p className="mt-2 text-sm text-text-muted">{t("seats", { n: maxGuests })}</p>
            {alert("party")}
            {alert("full")}
            <Link
              href="/reservation?type=event#events"
              className="mt-2 inline-flex min-h-[var(--tap-target)] items-center text-sm underline"
            >
              {t("bigGroup")}
            </Link>
          </div>
        )}

        {step === 2 && isEvent && (
          <>
            <Input
              label={t("occasion")}
              placeholder={t("occasionHint")}
              value={occasion}
              onChange={(e) => setOccasion(e.target.value)}
              error={err("occasion")}
            />
            <Input
              label={t("headcount")}
              inputMode="numeric"
              value={party}
              onChange={(e) => setParty(e.target.value)}
              error={err("party")}
            />
            <Input
              label={t("budget")}
              inputMode="numeric"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              error={err("budget")}
            />
          </>
        )}

        {step === 3 && (
          <>
            <Input
              label={t("name")}
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={err("name")}
            />
            <Input
              label={t("phone")}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder={t("phoneHint")}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              error={err("phone")}
            />
            <label className="flex flex-col gap-1">
              <span className="text-sm font-semibold">{t("notes")}</span>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                maxLength={500}
                className="rounded-md border-2 border-border bg-page px-4 py-2"
              />
            </label>
            {alert("save")}
          </>
        )}

        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={busy || (step === 1 && !daySlots.length)}>
            {step < 3 ? t("next") : t(isEvent ? "submitEvent" : "submitTable")}
          </Button>
          {step > 0 && (
            <Button variant="outline" onClick={() => go(step - 1)}>
              {t("back")}
            </Button>
          )}
        </div>
      </form>
    </Card>
  );
}
