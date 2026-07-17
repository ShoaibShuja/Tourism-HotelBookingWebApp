import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";

export async function SiteFooter() {
  const [t, nav, locale] = await Promise.all([
    getTranslations("Footer"),
    getTranslations("Navigation"),
    getLocale(),
  ]);
  return (
    <footer className="bg-surface-muted border-t">
      <div className="shell grid gap-6 py-8 text-sm sm:grid-cols-[1fr_auto]">
        <div>
          <p className="text-primary font-semibold">{nav("brand")}</p>
          <p className="text-muted-foreground mt-2 max-w-md">{t("notice")}</p>
          <p className="text-muted-foreground mt-3 text-xs">{t("sample")}</p>
        </div>
        <nav aria-label={t("explore")} className="flex flex-wrap gap-x-5 gap-y-2">
          <Link href={`/${locale}/hotels`}>{t("explore")}</Link>
          <Link href={`/${locale}/contact`}>{t("support")}</Link>
        </nav>
      </div>
    </footer>
  );
}
