import type { Metadata } from "next";
import type { AppLocale } from "@/i18n/routing";

const localePath = (locale: AppLocale, path: string) => `/${locale}${path}`;

const requiredProductionVariables = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
] as const;

if (process.env.NODE_ENV === "production") {
  const missing = requiredProductionVariables.filter((name) => !process.env[name]);
  if (missing.length)
    throw new Error(
      `Missing required production environment variables: ${missing.join(", ")}`,
    );
}

const vercelSiteHost =
  process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;

export const siteUrl = new URL(
  process.env.NEXT_PUBLIC_SITE_URL ??
    (vercelSiteHost ? `https://${vercelSiteHost}` : "http://localhost:3000"),
);

export function localizedMetadata(
  locale: AppLocale,
  path: string,
  title: string,
  description: string,
): Metadata {
  return {
    title,
    description,
    metadataBase: siteUrl,
    alternates: {
      canonical: localePath(locale, path),
      languages: {
        en: localePath("en", path),
        fa: localePath("fa", path),
        ps: localePath("ps", path),
      },
    },
    openGraph: {
      type: "website",
      locale,
      title,
      description,
      url: localePath(locale, path),
    },
    twitter: { card: "summary_large_image", title, description },
  };
}
