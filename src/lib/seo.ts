import type { Metadata } from "next";
import type { AppLocale } from "@/i18n/routing";

const localePath = (locale: AppLocale, path: string) => `/${locale}${path}`;

export const siteUrl = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://tourism.example.com");

export function localizedMetadata(locale: AppLocale, path: string, title: string, description: string): Metadata {
  return {
    title,
    description,
    metadataBase: siteUrl,
    alternates: {
      canonical: localePath(locale, path),
      languages: { en: localePath("en", path), fa: localePath("fa", path), ps: localePath("ps", path) },
    },
    openGraph: { type: "website", locale, title, description, url: localePath(locale, path) },
    twitter: { card: "summary_large_image", title, description },
  };
}
