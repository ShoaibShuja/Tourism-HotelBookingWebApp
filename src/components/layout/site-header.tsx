import { getTranslations } from "next-intl/server";
import { SiteNavigation } from "@/components/layout/site-navigation";
import type { AppLocale } from "@/i18n/routing";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

async function hasAuthenticatedUser() {
  if (!isSupabaseConfigured()) return false;

  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    return !error && Boolean(user);
  } catch {
    return false;
  }
}

export async function SiteHeader({ locale }: { locale: AppLocale }) {
  const [t, authenticated] = await Promise.all([
    getTranslations("Navigation"),
    hasAuthenticatedUser(),
  ]);
  return (
    <SiteNavigation
      authenticated={authenticated}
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
        signOut: t("signOut"),
        signingOut: t("signingOut"),
        signOutFailed: t("signOutFailed"),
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
