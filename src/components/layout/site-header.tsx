import Link from "next/link";
import { getTranslations } from "next-intl/server";
import type { AppLocale } from "@/i18n/routing";

export async function SiteHeader({ locale }: { locale: AppLocale }) {
  const t = await getTranslations("Navigation");

  return (
    <header className="border-b border-border bg-background">
      <nav aria-label={t("label")} className="shell flex min-h-16 items-center justify-between gap-6">
        <Link className="font-semibold tracking-tight text-primary" href={`/${locale}`}>
          {t("brand")}
        </Link>
        <div className="flex items-center gap-4 text-sm">
          <Link href={`/${locale}/hotels`}>{t("hotels")}</Link>
          <Link href={`/${locale}/attractions`}>{t("attractions")}</Link>
          <Link href={`/${locale}/contact`}>{t("contact")}</Link>
        </div>
      </nav>
    </header>
  );
}
