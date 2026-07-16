import type { AppLocale } from "@/i18n/routing";

const localeMap: Record<AppLocale, string> = { en: "en-AF", fa: "fa-AF", ps: "ps-AF" };

export function formatAfn(value: number, locale: AppLocale) {
  return new Intl.NumberFormat(localeMap[locale], { style: "currency", currency: "AFN", maximumFractionDigits: 0 }).format(value);
}

export function formatNumber(value: number, locale: AppLocale) {
  return new Intl.NumberFormat(localeMap[locale], { maximumFractionDigits: 1 }).format(value);
}

export function formatDate(value: string, locale: AppLocale) {
  return new Intl.DateTimeFormat(localeMap[locale], { dateStyle: "medium" }).format(new Date(value));
}
