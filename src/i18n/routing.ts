import { defineRouting } from "next-intl/routing";
import { brand } from "@/brand/brand.config";

export const routing = defineRouting({
  locales: brand.locales,
  defaultLocale: brand.defaultLocale,
  localeDetection: false,
});
