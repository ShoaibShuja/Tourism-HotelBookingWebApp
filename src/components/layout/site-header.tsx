import { getTranslations } from "next-intl/server";
import type { AppLocale } from "@/i18n/routing";
import { SiteNavigation } from "@/components/layout/site-navigation";

export async function SiteHeader({ locale }: { locale: AppLocale }) {
  const t = await getTranslations("Navigation");
  return (
    <SiteNavigation
      locale={locale}
      labels={{
        label: t("label"),
        brand: t("brand"),
        brandShort: t("brandShort"),
        brandTagline: t("brandTagline"),
        hotels: t("hotels"),
        attractions: t("attractions"),
        contact: t("contact"),
        signIn: t("signIn"),
        menu: t("menu"),
        closeMenu: t("closeMenu"),
        locale: t("locale"),
        themeToggle: t("themeToggle"),
        useDarkTheme: t("useDarkTheme"),
        useLightTheme: t("useLightTheme"),
      }}
    />
  );
}
