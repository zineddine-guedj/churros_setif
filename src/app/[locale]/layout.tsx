import type { Metadata } from "next";
import { Baloo_Bhaijaan_2, Figtree, IBM_Plex_Sans_Arabic, Unbounded } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { brand } from "@/brand/brand.config";
import { routing } from "@/i18n/routing";
import "./globals.css";

const unbounded = Unbounded({ subsets: ["latin"], weight: "700", variable: "--font-unbounded" });
const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree" });
const baloo = Baloo_Bhaijaan_2({
  subsets: ["arabic"],
  weight: "700",
  variable: "--font-baloo",
  preload: false,
});
const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "600"],
  variable: "--font-plex-arabic",
  preload: false,
});
const fonts = [unbounded, figtree, baloo, plexArabic].map((f) => f.variable).join(" ");

type Props = { children: React.ReactNode; params: Promise<{ locale: string }> };

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Omit<Props, "children">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale });
  const description = t("meta.description");
  const title = `${brand.name} | ${t("home.title")}`;
  // The card each shared link shows; rendered by scripts/og-cards.mjs.
  const image = { url: `/og/${locale}.jpg`, width: 1200, height: 630, alt: title };
  return {
    metadataBase: new URL(brand.url),
    title: brand.name,
    description,
    openGraph: {
      type: "website",
      siteName: brand.name,
      title,
      description,
      url: `/${locale}`,
      locale: { fr: "fr_DZ", en: "en_GB", ar: "ar_DZ" }[locale],
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} className={fonts}>
      <body>
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
