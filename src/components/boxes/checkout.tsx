"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { useLocale, useTranslations } from "next-intl";
import { z } from "zod";
import type { Locale } from "@/brand/brand.config";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { repo, useOrderableProducts, useSiteData } from "@/data/repo";
import type { Order } from "@/data/types";
import { formatPrice } from "@/lib/format";
import { availableSlots, newId, normalizePhone, orderItems, whatsappUrl } from "@/lib/order";
import { useBox } from "@/store/box";

const schema = z
  .object({
    type: z.enum(["pickup", "delivery"]),
    zoneId: z.string(),
    slot: z.string().min(1, "slot"),
    name: z.string().trim().min(1, "name"),
    phone: z.string().refine((v) => normalizePhone(v) !== null, "phone"),
    address: z.string().trim(),
  })
  .superRefine((v, ctx) => {
    if (v.type !== "delivery") return;
    if (!v.zoneId) ctx.addIssue({ code: "custom", path: ["zoneId"], message: "zone" });
    if (!v.address) ctx.addIssue({ code: "custom", path: ["address"], message: "address" });
  });
type Values = z.infer<typeof schema>;
type ErrorKey = "name" | "phone" | "address" | "slot" | "zone";

const select =
  "min-h-[var(--tap-target)] rounded-md border-2 border-border bg-page px-4 aria-[invalid]:border-error";

export function Checkout() {
  const t = useTranslations("checkout");
  const locale = useLocale() as Locale;
  const box = useBox();
  const products = useOrderableProducts();
  const zones = useSiteData("deliveryZones") ?? [];
  const hours = useSiteData("hours");
  const orders = useSiteData("orders");
  const settings = useSiteData("settings");
  const [review, setReview] = useState<Order | null>(null);
  const [sentUrl, setSentUrl] = useState<string | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const { register, handleSubmit, control, setError, formState } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { type: "pickup", zoneId: "", slot: "", name: "", phone: "", address: "" },
  });
  const [type, zoneId] = useWatch({ control, name: ["type", "zoneId"] });
  const [now, setNow] = useState(() => new Date());

  if (!products || !hours || !orders || !settings) return null;

  const items = orderItems(box, products);
  const subtotal = items.reduce((sum, i) => sum + i.qty * i.unitPrice, 0);
  const zone = type === "delivery" ? zones.find((z) => z.id === zoneId) : undefined;
  const fee = zone?.fee ?? 0;
  const missing = zone ? Math.max(0, zone.minOrder - subtotal) : 0;
  const slots = availableSlots(hours, orders, now);
  const money = (n: number) => formatPrice(n, locale);
  const slotLabel = (slot: string) =>
    new Intl.DateTimeFormat({ fr: "fr-DZ", ar: "ar-DZ", en: "en-GB" }[locale], {
      weekday: "short",
      day: "numeric",
      month: "short",
      hour: "2-digit",
      hourCycle: "h23",
      minute: "2-digit",
    }).format(new Date(slot));
  const error = (field: keyof Values) => {
    const key = formState.errors[field]?.message as ErrorKey | undefined;
    return key ? t(`errors.${key}`) : undefined;
  };

  const message = (order: Order) =>
    [
      t("message.hello"),
      ...order.items.map(
        (i) =>
          `${i.qty} × ${products.find((p) => p.id === i.productId)?.name[locale]} (${money(i.qty * i.unitPrice)})`,
      ),
      ...(order.fee ? [`${t("fee")}: ${money(order.fee)}`] : []),
      `${t("total")}: ${money(order.total)}`,
      "",
      t(order.type),
      `${t("slot")}: ${slotLabel(order.slot)}`,
      `${t("name")}: ${order.customer.name}`,
      `${t("phone")}: ${order.customer.phone}`,
      ...(order.customer.address ? [`${t("address")}: ${order.customer.address}`] : []),
    ].join("\n");

  const onReview = handleSubmit((v) => {
    const fresh = new Date();
    setNow(fresh);
    if (!availableSlots(hours, orders, fresh).includes(v.slot))
      return setError("slot", { message: "slot" });
    if (missing > 0) return;
    setReview({
      id: newId(),
      type: v.type,
      items,
      ...(zone ? { zoneId: zone.id } : {}),
      fee,
      total: subtotal + fee,
      slot: v.slot,
      customer: {
        name: v.name,
        phone: normalizePhone(v.phone)!,
        ...(v.type === "delivery" ? { address: v.address } : {}),
      },
      status: "new",
    });
  });

  // Runs on click of a real link, which opens WhatsApp itself (no popup blocker involved).
  const send = (order: Order, url: string) => {
    setSaveFailed(false);
    void (async () => {
      try {
        const current = await repo.get("orders");
        if (!current.some((o) => o.id === order.id)) await repo.set("orders", [...current, order]);
        setSentUrl(url);
        setReview(null);
        box.clear();
      } catch {
        setSaveFailed(true);
      }
    })();
  };

  let body: React.ReactNode;
  if (sentUrl) {
    body = (
      <div role="status" className="space-y-4">
        <h3 className="text-lg">{t("sent")}</h3>
        <p>{t("sentBody")}</p>
        <a
          className="inline-flex min-h-[var(--tap-target)] items-center underline"
          href={sentUrl}
          target="_blank"
          rel="noreferrer"
        >
          {t("reopen")}
        </a>
      </div>
    );
  } else if (settings.open === false) {
    body = <p role="status">{t("paused")}</p>;
  } else if (items.length === 0) {
    body = <p>{t("empty")}</p>;
  } else if (review) {
    const url = whatsappUrl(settings.whatsapp, message(review));
    body = (
      <div className="space-y-4">
        <h3 className="text-lg">{t("summary")}</h3>
        <ul className="divide-y divide-border">
          {review.items.map((i) => (
            <li key={i.productId} className="flex justify-between gap-4 py-2">
              <span>
                {i.qty} × {products.find((p) => p.id === i.productId)?.name[locale]}
              </span>
              <span className="tabular-nums">{money(i.qty * i.unitPrice)}</span>
            </li>
          ))}
        </ul>
        <dl className="space-y-1">
          <div className="flex justify-between">
            <dt>{t("subtotal")}</dt>
            <dd className="tabular-nums">{money(review.total - review.fee)}</dd>
          </div>
          {review.type === "delivery" && (
            <div className="flex justify-between">
              <dt>{t("fee")}</dt>
              <dd className="tabular-nums">{money(review.fee)}</dd>
            </div>
          )}
          <div className="flex justify-between text-lg font-semibold">
            <dt>{t("total")}</dt>
            <dd className="tabular-nums text-price">{money(review.total)}</dd>
          </div>
        </dl>
        <p className="text-sm">
          {t(review.type)}, {slotLabel(review.slot)}
          <br />
          {review.customer.name}, <bdi dir="ltr">{review.customer.phone}</bdi>
          {review.customer.address && (
            <>
              <br />
              {review.customer.address}
            </>
          )}
        </p>
        <p className="text-sm text-text-muted">{t("cod")}</p>
        {!settings.whatsapp && (
          <p className="rounded-md border-2 border-dashed border-border p-3 text-sm">
            {t("noNumber")}
          </p>
        )}
        {saveFailed && (
          <p role="alert" className="text-sm text-error">
            {t("errors.save")}
          </p>
        )}
        <div className="flex flex-wrap gap-3">
          <a
            className="inline-flex min-h-[var(--tap-target)] items-center rounded-full bg-accent px-6 font-semibold text-on-accent"
            href={url}
            target="_blank"
            rel="noreferrer"
            onClick={() => send(review, url)}
          >
            {t("send")}
          </a>
          <Button variant="outline" onClick={() => setReview(null)}>
            {t("edit")}
          </Button>
        </div>
      </div>
    );
  } else {
    body = (
      <form noValidate onSubmit={onReview} className="space-y-5">
        <fieldset>
          <legend className="text-sm font-semibold">{t("type")}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {(["pickup", "delivery"] as const).map((value) => (
              <label
                key={value}
                className="flex min-h-[var(--tap-target)] cursor-pointer items-center gap-2 rounded-full border-2 border-border px-4 text-sm font-semibold has-checked:bg-accent has-checked:text-on-accent has-focus-visible:outline-2"
              >
                <input
                  type="radio"
                  value={value}
                  className="size-4 accent-current"
                  {...register("type")}
                />
                {t(value)}
              </label>
            ))}
          </div>
        </fieldset>
        {type === "delivery" &&
          (zones.length === 0 ? (
            <p className="text-sm text-error">{t("noZones")}</p>
          ) : (
            <>
              <label className="flex flex-col gap-1">
                <span className="text-sm font-semibold">{t("zone")}</span>
                <select
                  className={select}
                  aria-invalid={error("zoneId") ? true : undefined}
                  {...register("zoneId")}
                >
                  <option value="" />
                  {zones.map((z) => (
                    <option key={z.id} value={z.id}>
                      {t("zoneOption", { name: z.name[locale], fee: money(z.fee) })}
                    </option>
                  ))}
                </select>
                {error("zoneId") && <span className="text-xs text-error">{error("zoneId")}</span>}
              </label>
              {missing > 0 && (
                <p role="alert" className="text-sm text-error">
                  {t("minOrder", { min: money(zone!.minOrder), missing: money(missing) })}
                </p>
              )}
              <Input
                label={t("address")}
                autoComplete="street-address"
                error={error("address")}
                {...register("address")}
              />
            </>
          ))}
        <label className="flex flex-col gap-1">
          <span className="text-sm font-semibold">{t("slot")}</span>
          {slots.length ? (
            <select
              className={select}
              aria-invalid={error("slot") ? true : undefined}
              {...register("slot")}
            >
              <option value="" />
              {slots.map((s) => (
                <option key={s} value={s}>
                  {slotLabel(s)}
                </option>
              ))}
            </select>
          ) : (
            <span className="text-sm">{t("noSlots")}</span>
          )}
          {error("slot") && <span className="text-xs text-error">{error("slot")}</span>}
        </label>
        <Input label={t("name")} autoComplete="name" error={error("name")} {...register("name")} />
        <Input
          label={t("phone")}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder={t("phoneHint")}
          error={error("phone")}
          {...register("phone")}
        />
        <p className="flex justify-between text-lg">
          {t("total")}
          <strong className="tabular-nums text-price">{money(subtotal + fee)}</strong>
        </p>
        <Button type="submit" disabled={!slots.length || (type === "delivery" && !zones.length)}>
          {t("review")}
        </Button>
      </form>
    );
  }

  return (
    <section id="order" className="scroll-mt-6 px-6 py-[var(--space-section)] lg:px-12">
      <h2 className="text-2xl">{t("title")}</h2>
      <Card className="mt-8 max-w-xl p-6">{body}</Card>
    </section>
  );
}
