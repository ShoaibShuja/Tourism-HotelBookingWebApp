import { createAccount } from "@/app/actions/create-account";
import Link from "next/link";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ProfileForm } from "@/components/booking/profile-form";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { settingsRole } from "@/lib/account/settings-role";
import { requireUser } from "@/lib/auth/require-user";
import type { AppLocale } from "@/i18n/routing";

export const dynamic = "force-dynamic";

export default async function SettingsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: AppLocale }>;
  searchParams: Promise<{ accountResult?: string }>;
}) {
  const { locale } = await params;
  const { accountResult } = await searchParams;
  setRequestLocale(locale);
  const [{ supabase, user }, t, account, common, nav] = await Promise.all([
    requireUser(locale),
    getTranslations("Settings"),
    getTranslations("Account"),
    getTranslations("Common"),
    getTranslations("Navigation"),
  ]);
  const [profile, administrator, business] = await Promise.all([
    supabase
      .from("profiles")
      .select("display_name, preferred_locale")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("administrator_users")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase
      .from("business_accounts")
      .select("active, expires_at")
      .eq("user_id", user.id)
      .maybeSingle(),
  ]);
  if (profile.error || administrator.error || business.error)
    throw profile.error ?? administrator.error ?? business.error;
  const role = settingsRole(!!administrator.data, business.data);
  return (
    <section className="shell section-space max-w-3xl">
      <Link
        className="text-primary underline"
        href={`/${locale}/${role === "admin" ? "admin" : "account"}`}
      >
        {t("back")}
      </Link>
      <h1 className="mt-5 text-3xl font-semibold">{t("title")}</h1>
      <p className="text-muted-foreground mt-2">{t(role)}</p>
      <div className="mt-8 grid gap-8">
        {role === "admin" && (
          <section
            aria-labelledby="create-account"
            className="bg-surface rounded-xl border p-5"
          >
            <h2 id="create-account" className="text-xl font-semibold">
              {t("createAccount")}
            </h2>
            <p className="text-muted-foreground my-3 text-sm">{t("createHelp")}</p>
            {accountResult &&
              ["created", "invalid", "unavailable", "failed", "partial"].includes(
                accountResult,
              ) && (
                <p role="status" className="my-3">
                  {t(`result_${accountResult}`)}
                </p>
              )}
            <form action={createAccount.bind(null, locale)} className="grid gap-4">
              <label className="grid gap-1">
                {t("newName")}
                <input
                  className="bg-background rounded border p-2"
                  name="name"
                  required
                  maxLength={120}
                />
              </label>
              <label className="grid gap-1">
                {t("newEmail")}
                <input
                  className="bg-background rounded border p-2"
                  name="email"
                  type="email"
                  required
                  maxLength={254}
                />
              </label>
              <label className="grid gap-1">
                {t("newPassword")}
                <input
                  className="bg-background rounded border p-2"
                  name="password"
                  type="password"
                  required
                  minLength={8}
                  maxLength={72}
                  autoComplete="new-password"
                />
              </label>
              <label className="grid gap-1">
                {t("accountType")}
                <select className="bg-background rounded border p-2" name="type">
                  <option value="regular">{t("regular")}</option>
                  <option value="business">{t("business")}</option>
                </select>
              </label>
              <button
                className="bg-primary text-primary-foreground min-h-11 rounded px-4 font-semibold"
                type="submit"
              >
                {t("createAccount")}
              </button>
            </form>
          </section>
        )}
        <section
          aria-labelledby="settings-profile"
          className="bg-surface rounded-xl border p-5"
        >
          <h2 id="settings-profile" className="mb-4 text-xl font-semibold">
            {account("profile")}
          </h2>
          <ProfileForm
            defaults={{
              displayName: profile.data?.display_name ?? "",
              preferredLocale: profile.data?.preferred_locale ?? locale,
            }}
            labels={{
              displayName: account("displayName"),
              preferredLocale: account("preferredLocale"),
              save: account("save"),
              saving: common("loading"),
              saved: account("profileSaved"),
              failed: account("profileFailed"),
              invalidName: account("profileInvalidName"),
              english: account("english"),
              dari: account("dari"),
              pashto: account("pashto"),
            }}
          />
        </section>
        <section
          aria-labelledby="settings-appearance"
          className="bg-surface rounded-xl border p-5"
        >
          <h2 id="settings-appearance" className="text-xl font-semibold">
            {t("appearance")}
          </h2>
          <p className="text-muted-foreground my-3 text-sm">{t("appearanceHelp")}</p>
          <ThemeToggle
            showLabel
            labels={{
              dark: nav("useDarkTheme"),
              light: nav("useLightTheme"),
              toggle: nav("themeToggle"),
            }}
          />
        </section>
        <section
          aria-labelledby="settings-role"
          className="bg-surface rounded-xl border p-5"
        >
          <h2 id="settings-role" className="text-xl font-semibold">
            {t("roleHeading")}
          </h2>
          <p className="text-muted-foreground mt-2">{t(`${role}Help`)}</p>
          <Link
            className="text-primary mt-4 inline-flex min-h-11 items-center font-semibold underline"
            href={`/${locale}/${role === "admin" ? "admin/business" : role === "business" ? "account/business" : "account/favorites"}`}
          >
            {t(`${role}Link`)}
          </Link>
          {role === "traveler" && (
            <Link
              className="text-primary ms-5 inline-flex min-h-11 items-center font-semibold underline"
              href={`/${locale}/account/business`}
            >
              {t("applyBusiness")}
            </Link>
          )}
        </section>
      </div>
    </section>
  );
}
