import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { BookingStatusBadge } from "@/components/booking/booking-status";
import { ReviewForm } from "@/components/trust/review-form";
import { getTravelerBooking } from "@/lib/booking/repository";
import { requireUser } from "@/lib/auth/require-user";
import { formatDate, formatNumber } from "@/lib/format";
import type { AppLocale } from "@/i18n/routing";

export const dynamic = "force-dynamic";

export default async function BookingReceiptPage({
  params,
}: {
  params: Promise<{ locale: AppLocale; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const [t, detail, reviewText, stay, { supabase, user }] = await Promise.all([
    getTranslations("Account"),
    getTranslations("Detail"),
    getTranslations("Review"),
    getTranslations("HotelStay"),
    requireUser(locale),
  ]);
  const booking = await getTravelerBooking(supabase, locale, user.id, id);
  if (!booking) notFound();
  const statusLabels = {
    pending: t("pending"),
    confirmed: t("confirmed"),
    rejected: t("rejected"),
    completed: t("completed"),
  };
  const { data: existingReview, error: reviewError } =
    booking.status === "completed"
      ? await supabase
          .from("reviews")
          .select("id")
          .eq("booking_id", booking.id)
          .maybeSingle()
      : { data: null, error: null };
  if (reviewError) throw reviewError;
  return (
    <section className="shell section-space">
      <div className="bg-surface max-w-xl rounded-lg border p-6">
        <p className="eyebrow">{stay("bookingDetails")}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">
          {booking.hotel?.title ?? t("hotelUnavailable")}
        </h1>
        <div className="mt-4">
          <BookingStatusBadge labels={statusLabels} status={booking.status} />
        </div>
        <p className="text-muted-foreground mt-4">{stay(`status_${booking.status}`)}</p>
        <dl className="mt-6 grid gap-3 sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground text-sm">{t("checkIn")}</dt>
            <dd className="font-medium">{formatDate(booking.check_in, locale)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground text-sm">{t("checkOut")}</dt>
            <dd className="font-medium">{formatDate(booking.check_out, locale)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground text-sm">{detail("guests")}</dt>
            <dd className="font-medium">{formatNumber(booking.guest_count, locale)}</dd>
          </div>
        </dl>
        {booking.rejection_reason ? (
          <p className="bg-surface-muted mt-4 rounded-md border p-3 text-sm break-words">
            {stay("rejectedReason", { reason: booking.rejection_reason })}
          </p>
        ) : null}
        {booking.status === "pending" || booking.status === "confirmed" ? (
          <p className="bg-surface-muted text-muted-foreground mt-6 rounded-md border p-3 text-sm">
            {detail("payAtProperty")}
          </p>
        ) : null}
        {existingReview ? (
          <p className="text-muted-foreground mt-4 text-sm">{stay("reviewRecorded")}</p>
        ) : null}
        {booking.status === "completed" && !existingReview ? (
          <ReviewForm
            bookingId={booking.id}
            labels={{
              title: reviewText("title"),
              rating: reviewText("rating"),
              body: reviewText("body"),
              submit: reviewText("submit"),
              success: reviewText("success"),
              failed: reviewText("failed"),
            }}
            locale={locale}
          />
        ) : null}
        <Link
          className="bg-primary text-primary-foreground mt-6 inline-flex min-h-11 items-center rounded-md px-4 font-semibold"
          href={`/${locale}/account`}
        >
          {t("returnToBookings")}
        </Link>
      </div>
    </section>
  );
}
