import type { Metadata } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import "@/app/globals.css";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { rtlLocales, routing } from "@/i18n/routing";
import { siteUrl } from "@/lib/seo";
import { THEME_BOOTSTRAP_SCRIPT } from "@/lib/theme/config";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const [navigation, footer] = await Promise.all([
    getTranslations({ locale, namespace: "Navigation" }),
    getTranslations({ locale, namespace: "Footer" }),
  ]);

  return {
    applicationName: "Khawas Tourism and Hotel Booking",
    title: {
      default: navigation("brand"),
      template: `%s | ${navigation("brand")}`,
    },
    description: footer("notice"),
    metadataBase: siteUrl,
    icons: {
      icon: "/images/brand/khawas-mark.png",
      apple: "/images/brand/khawas-mark.png",
    },
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{ children: React.ReactNode; params: Promise<{ locale: string }> }>) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  setRequestLocale(locale);
  const [messages, common] = await Promise.all([
    getMessages(),
    getTranslations("Common"),
  ]);
  const direction = rtlLocales.has(locale) ? "rtl" : "ltr";

  return (
    <html dir={direction} lang={locale} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP_SCRIPT }}
          id="theme-bootstrap"
        />
      </head>
      <body className="flex min-h-dvh flex-col antialiased">
        <NextIntlClientProvider messages={messages}>
          <a
            className="focus:bg-primary focus:text-primary-foreground sr-only focus:not-sr-only focus:absolute focus:top-3 focus:z-50 focus:rounded-md focus:px-4 focus:py-2"
            href="#main-content"
          >
            {common("skipToContent")}
          </a>
          <SiteHeader locale={locale} />
          <main className="flex-1" id="main-content">
            {children}
          </main>
          <SiteFooter />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
