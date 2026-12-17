import { brand, type Locale } from "@/brand/brand.config";

export function formatPrice(amount: number, locale: Locale) {
  const tag = { fr: "fr-DZ", ar: "ar-DZ", en: "en-US" }[locale];
  return `${new Intl.NumberFormat(tag).format(amount)} ${brand.currency.label[locale]}`;
}
