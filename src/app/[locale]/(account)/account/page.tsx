import { getTranslations, setRequestLocale } from "next-intl/server";
import { ProfileForm } from "@/components/booking/profile-form";
import { BookingStatusBadge } from "@/components/booking/booking-status";
import { EmptyState } from "@/components/ui/empty-state";
import { signOut } from "@/app/actions/auth";
import { getTravelerBookings } from "@/lib/booking/repository";
import { formatDate, formatNumber } from "@/lib/format";
import { requireUser } from "@/lib/auth/require-user";
import type { AppLocale } from "@/i18n/routing";

export const dynamic = "force-dynamic";

export default async function AccountPage({
  params,
}: {
  params: Promise<{ locale: AppLocale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, common, { supabase, user }] = await Promise.all([
    getTranslations("Account"),
    getTranslations("Common"),
    requireUser(locale),
  ]);
  const [{ data: profile, error: profileError }, bookings] = await Promise.all([
    supabase
      .from("profiles")
      .select("display_name, preferred_locale")
      .eq("id", user.id)
      .maybeSingle(),
    getTravelerBookings(supabase, locale, user.id),
  ]);
  if (profileError) throw profileError;
  const statusLabels = {
    pending: t("pending"),
    confirmed: t("confirmed"),
    rejected: t("rejected"),
    completed: t("completed"),
  };

  return (
    <section className="shell section-space">
      <p className="eyebrow">{t("title")}</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight">{t("title")}</h1>
      <p className="text-muted-foreground mt-3">{t("description")}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <a
          className="inline-flex min-h-11 items-center rounded-md border px-4 font-medium"
          href={`/${locale}/account/favorites`}
        >
          {t("bookings")}
        </a>
        <form action={signOut.bind(null, locale)}>
          <button className="min-h-11 rounded-md border px-4 font-medium" type="submit">
            {t("signOut")}
          </button>
        </form>
      </div>
      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section aria-labelledby="booking-history-heading">
          <h2 className="text-2xl font-semibold" id="booking-history-heading">
            {t("bookings")}
          </h2>
          {bookings.length ? (
            <ul className="mt-4 grid gap-3">
              {bookings.map((booking) => (
                <li className="bg-surface rounded-lg border p-4" key={booking.id}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold">
                        {booking.hotel?.title ?? t("hotelUnavailable")}
                      </h3>
                      {booking.hotel?.city ? (
                        <p className="text-muted-foreground mt-1 text-sm">
                          {booking.hotel.city}
                        </p>
                      ) : null}
                    </div>
                    <BookingStatusBadge labels={statusLabels} status={booking.status} />
                  </div>
                  <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="text-muted-foreground">{t("checkIn")}</dt>
                      <dd className="font-medium">
                        {formatDate(booking.check_in, locale)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">{t("checkOut")}</dt>
                      <dd className="font-medium">
                        {formatDate(booking.check_out, locale)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">{t("guests")}</dt>
                      <dd className="font-medium">
                        {formatNumber(booking.guest_count, locale)}
                      </dd>
                    </div>
                  </dl>
                  {booking.status === "rejected" && booking.rejection_reason ? (
                    <p className="border-destructive/30 bg-destructive/10 text-destructive mt-4 rounded-md border p-3 text-sm">
                      <span className="font-semibold">{t("rejectionReason")}: </span>
                      {booking.rejection_reason}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-4">
              <EmptyState description={t("emptyBookings")} title={t("bookings")} />
            </div>
          )}
        </section>
        <section
          className="bg-surface h-fit rounded-lg border p-5"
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
                english: t("english"),
                dari: t("dari"),
                pashto: t("pashto"),
              }}
            />
          </div>
        </section>
      </div>
    </section>
  );
}
