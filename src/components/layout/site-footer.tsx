import Link from "next/link";
import { hasLocale } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { Brand } from "@/components/layout/brand";
import { routing } from "@/i18n/routing";

export async function SiteFooter() {
  const [t, nav, locale] = await Promise.all([
    getTranslations("Footer"),
    getTranslations("Navigation"),
    getLocale(),
  ]);
  const appLocale = hasLocale(routing.locales, locale) ? locale : routing.defaultLocale;
  return (
    <footer className="bg-surface-muted border-t">
      <div className="shell grid gap-6 py-8 text-sm sm:grid-cols-[1fr_auto]">
        <div>
          <Brand
            label={nav("brand")}
            locale={appLocale}
            name={nav("brandShort")}
            showTagline
            tagline={nav("brandTagline")}
          />
          <p className="text-muted-foreground mt-2 max-w-md">{t("notice")}</p>
          <p className="text-muted-foreground mt-3 text-xs">{t("sample")}</p>
        </div>
        <nav aria-label={t("explore")} className="flex flex-wrap gap-x-5 gap-y-2">
          <Link href={`/${appLocale}/hotels`}>{t("explore")}</Link>
          <Link href={`/${appLocale}/contact`}>{t("support")}</Link>
        </nav>
      </div>
    </footer>
  );
}
