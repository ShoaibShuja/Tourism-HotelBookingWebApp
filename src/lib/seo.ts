import type { Metadata } from "next";
import type { AppLocale } from "@/i18n/routing";

const localePath = (locale: AppLocale, path: string) => `/${locale}${path}`;

export function localizedMetadata(locale: AppLocale, path: string, title: string, description: string): Metadata {
  return {
    title,
    description,
    alternates: {
      canonical: localePath(locale, path),
      languages: { en: localePath("en", path), fa: localePath("fa", path), ps: localePath("ps", path) },
    },
  };
}
