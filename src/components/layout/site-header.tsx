import { getTranslations } from "next-intl/server";
import { SiteNavigation } from "@/components/layout/site-navigation";
import type { AppLocale } from "@/i18n/routing";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

async function getNavigationAccess() {
  if (!isSupabaseConfigured()) return { authenticated: false, administrator: false };
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error || !user) return { authenticated: false, administrator: false };
    const { data, error: roleError } = await supabase
      .from("administrator_users")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();
    return { authenticated: true, administrator: !roleError && !!data };
  } catch {
    return { authenticated: false, administrator: false };
  }
}

export async function SiteHeader({ locale }: { locale: AppLocale }) {
  const [t, access] = await Promise.all([
    getTranslations("Navigation"),
    getNavigationAccess(),
  ]);
  return (
    <SiteNavigation
      authenticated={access.authenticated}
      administrator={access.administrator}
      locale={locale}
      labels={{
        label: t("label"),
        brand: t("brand"),
        brandShort: t("brandShort"),
        brandTagline: t("brandTagline"),
        hotels: t("hotels"),
        attractions: t("attractions"),
        contact: t("contact"),
        account: t("account"),
        admin: t("admin"),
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
