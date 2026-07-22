import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SavedPlaceCard } from "@/components/account/saved-place-card";
import { EmptyState, EmptyStateLink } from "@/components/ui/empty-state";
import type { AppLocale } from "@/i18n/routing";
import { getSavedPlaces } from "@/lib/account/repository";
import { requireUser } from "@/lib/auth/require-user";

export const dynamic = "force-dynamic";

export default async function FavoritesPage({
  params,
}: {
  params: Promise<{ locale: AppLocale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, accountText, { supabase, user }] = await Promise.all([
    getTranslations("Favorites"),
    getTranslations("Account"),
    requireUser(locale),
  ]);
  const savedPlaces = await getSavedPlaces(supabase, locale, user.id);
  const cardLabels = {
    hotel: t("hotel"),
    attraction: t("attraction"),
    unavailable: t("unavailable"),
    view: t("view"),
  };

  return (
    <section className="shell section-space">
      <Link
        className="text-primary hover:text-primary-hover inline-flex min-h-11 items-center gap-2 text-sm font-semibold transition-colors"
        href={`/${locale}/account`}
      >
        <ArrowLeft aria-hidden="true" className="size-4 rtl:rotate-180" />
        {accountText("returnToAccount")}
      </Link>
      <div className="mt-5 max-w-2xl">
        <p className="eyebrow">{accountText("title")}</p>
        <h1 className="display-title mt-2 text-4xl font-semibold tracking-tight">
          {t("title")}
        </h1>
        <p className="text-muted-foreground mt-3">{t("description")}</p>
      </div>
      {savedPlaces.length ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {savedPlaces.map((place) => (
            <SavedPlaceCard
              key={`${place.kind}-${place.id}`}
              labels={cardLabels}
              locale={locale}
              place={place}
            />
          ))}
        </div>
      ) : (
        <div className="mt-8">
          <EmptyState
            action={
              <div className="flex flex-wrap justify-center gap-3">
                <EmptyStateLink href={`/${locale}/hotels`} label={t("browseHotels")} />
                <Link
                  className="bg-surface hover:border-secondary inline-flex min-h-11 items-center rounded-md border px-4 font-semibold transition-colors"
                  href={`/${locale}/attractions`}
                >
                  {t("browseAttractions")}
                </Link>
              </div>
            }
            description={t("emptyDescription")}
            illustration
            title={t("empty")}
          />
        </div>
      )}
    </section>
  );
}
