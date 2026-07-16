import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";

export async function SiteFooter() { const [t, nav, locale] = await Promise.all([getTranslations("Footer"), getTranslations("Navigation"), getLocale()]); return <footer className="border-t bg-surface-muted"><div className="shell grid gap-6 py-8 text-sm sm:grid-cols-[1fr_auto]"><div><p className="font-semibold text-primary">{nav("brand")}</p><p className="mt-2 max-w-md text-muted-foreground">{t("notice")}</p><p className="mt-3 text-xs text-muted-foreground">{t("sample")}</p></div><nav aria-label={t("explore")} className="flex flex-wrap gap-x-5 gap-y-2"><Link href={`/${locale}/hotels`}>{t("explore")}</Link><Link href={`/${locale}/contact`}>{t("support")}</Link></nav></div></footer>; }
