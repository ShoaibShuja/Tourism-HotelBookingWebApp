import { defineRouting } from "next-intl/routing";

export const locales = ["en", "fa", "ps"] as const;

export const routing = defineRouting({
  locales,
  defaultLocale: "en",
  localePrefix: "always",
});

export type AppLocale = (typeof locales)[number];

export const rtlLocales = new Set<AppLocale>(["fa", "ps"]);
