import Image from "next/image";
import Link from "next/link";
import { BookOpen, CheckCircle2, Clock3, Heart } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { signOut } from "@/app/actions/auth";
import { BookingCard } from "@/components/account/booking-card";
import { DashboardStatistics } from "@/components/account/dashboard-statistics";
import { SavedPlaceCard } from "@/components/account/saved-place-card";
import { ProfileForm } from "@/components/booking/profile-form";
import { EmptyState, EmptyStateLink } from "@/components/ui/empty-state";
import type { AppLocale } from "@/i18n/routing";
import { getSavedPlaces } from "@/lib/account/repository";
import { requireUser } from "@/lib/auth/require-user";
import { getTravelerBookings } from "@/lib/booking/repository";

export const dynamic = "force-dynamic";

export default async function AccountPage({
  params,
}: {
  params: Promise<{ locale: AppLocale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, common, favoritesText, { supabase, user }] = await Promise.all([
    getTranslations("Account"),
    getTranslations("Common"),
    getTranslations("Favorites"),
    requireUser(locale),
  ]);
  const [{ data: profile, error: profileError }, bookings, savedPlaces] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("display_name, preferred_locale")
        .eq("id", user.id)
        .maybeSingle(),
      getTravelerBookings(supabase, locale, user.id),
      getSavedPlaces(supabase, locale, user.id),
    ]);
  if (profileError) throw profileError;

  const statusLabels = {
    pending: t("pending"),
    confirmed: t("confirmed"),
    rejected: t("rejected"),
    completed: t("completed"),
  };
  const displayName = profile?.display_name?.trim() || t("traveler");
  const savedCardLabels = {
    hotel: favoritesText("hotel"),
    attraction: favoritesText("attraction"),
    unavailable: favoritesText("unavailable"),
    view: favoritesText("view"),
  };
  const bookingCardLabels = {
    hotelUnavailable: t("hotelUnavailable"),
    checkIn: t("checkIn"),
    checkOut: t("checkOut"),
    guests: t("guests"),
    viewDetails: t("viewDetails"),
    rejectionReason: t("rejectionReason"),
  };

  return (
    <section className="shell section-space">
      <header className="bg-surface-muted relative overflow-hidden rounded-2xl border px-5 py-7 sm:px-7 lg:grid lg:grid-cols-[minmax(0,1fr)_14rem] lg:items-center lg:gap-8">
        <div className="relative z-10">
          <p className="eyebrow">{t("title")}</p>
          <h1 className="display-title mt-2 text-4xl leading-tight font-semibold tracking-tight">
            {t("welcome", { name: displayName })}
          </h1>
          <p className="text-muted-foreground mt-3 max-w-2xl">{t("description")}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              className="bg-surface hover:border-secondary inline-flex min-h-11 items-center rounded-md border px-4 font-medium transition-colors"
              href={`/${locale}/account/favorites`}
            >
              {favoritesText("title")}
            </Link>
            <Link
              className="bg-surface inline-flex min-h-11 items-center rounded-md border px-4 font-medium"
              href={`/${locale}/account/business`}
            >
              {(await getTranslations("Business"))("title")}
            </Link>
            <Link
              className="bg-surface inline-flex min-h-11 items-center rounded-md border px-4 font-medium"
              href={`/${locale}/account/settings`}
            >
              {(await getTranslations("Settings"))("title")}
            </Link>
            <form action={signOut.bind(null, locale)}>
              <button
                className="hover:border-cultural min-h-11 rounded-md border px-4 font-medium transition-colors"
                type="submit"
              >
                {t("signOut")}
              </button>
            </form>
          </div>
        </div>
        <Image
          alt=""
          className="mx-auto mt-6 h-auto w-44 lg:mt-0 lg:w-56"
          height={176}
          src="/images/illustrations/travel-window.svg"
          width={240}
        />
      </header>

      <div className="mt-6">
        <DashboardStatistics
          items={[
            {
              label: t("totalBookings"),
              value: bookings.length,
              icon: BookOpen,
              tone: "primary",
            },
            {
              label: t("pendingRequests"),
              value: bookings.filter((booking) => booking.status === "pending").length,
              icon: Clock3,
              tone: "featured",
            },
            {
              label: t("confirmedStays"),
              value: bookings.filter((booking) => booking.status === "confirmed").length,
              icon: CheckCircle2,
              tone: "secondary",
            },
            {
              label: favoritesText("title"),
              value: savedPlaces.length,
              icon: Heart,
              tone: "cultural",
            },
          ]}
          locale={locale}
        />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <section aria-labelledby="booking-history-heading">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow">{t("recentActivity")}</p>
              <h2 className="mt-2 text-2xl font-semibold" id="booking-history-heading">
                {t("bookings")}
              </h2>
            </div>
          </div>
          {bookings.length ? (
            <ul className="mt-5 grid gap-4">
              {bookings.map((booking) => (
                <li key={booking.id}>
                  <BookingCard
                    booking={booking}
                    labels={bookingCardLabels}
                    locale={locale}
                    statusLabels={statusLabels}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-5">
              <EmptyState
                action={
                  <EmptyStateLink
                    href={`/${locale}/hotels`}
                    label={favoritesText("browseHotels")}
                  />
                }
                description={t("emptyBookingsDescription")}
                illustration
                title={t("emptyBookings")}
              />
            </div>
          )}
        </section>

        <aside className="grid h-fit gap-6">
          <section aria-labelledby="saved-places-heading">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-semibold" id="saved-places-heading">
                {favoritesText("title")}
              </h2>
              <Link
                className="text-primary hover:text-primary-hover inline-flex min-h-11 items-center text-sm font-semibold transition-colors"
                href={`/${locale}/account/favorites`}
              >
                {favoritesText("viewAll")}
              </Link>
            </div>
            {savedPlaces.length ? (
              <div className="mt-3 grid gap-3">
                {savedPlaces.slice(0, 3).map((place) => (
                  <SavedPlaceCard
                    compact
                    key={`${place.kind}-${place.id}`}
                    labels={savedCardLabels}
                    locale={locale}
                    place={place}
                  />
                ))}
              </div>
            ) : (
              <p className="bg-surface-muted text-muted-foreground mt-3 rounded-xl border border-dashed p-4 text-sm">
                {favoritesText("empty")}
              </p>
            )}
          </section>

          <section
            className="bg-surface rounded-xl border p-5"
            aria-labelledby="profile-heading"
          >
            <h2 className="text-xl font-semibold" id="profile-heading">
              {t("profile")}
            </h2>
            <div className="mt-4">
              <ProfileForm
                defaults={{
                  displayName: profile?.display_name ?? "",
                  preferredLocale: profile?.preferred_locale ?? locale,
                }}
                labels={{
                  displayName: t("displayName"),
                  preferredLocale: t("preferredLocale"),
                  save: t("save"),
                  saving: common("loading"),
                  saved: t("profileSaved"),
                  failed: t("profileFailed"),
                  invalidName: t("profileInvalidName"),
                  english: t("english"),
                  dari: t("dari"),
                  pashto: t("pashto"),
                }}
              />
            </div>
          </section>
        </aside>
      </div>
    </section>
  );
}
