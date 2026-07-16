import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { BookingStatusBadge } from "@/components/booking/booking-status";
import { ReviewForm } from "@/components/trust/review-form";
import { getTravelerBooking } from "@/lib/booking/repository";
import { requireUser } from "@/lib/auth/require-user";
import { formatDate } from "@/lib/format";
import type { AppLocale } from "@/i18n/routing";

export const dynamic = "force-dynamic";

export default async function BookingReceiptPage({ params }: { params: Promise<{ locale: AppLocale; id: string }> }) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const [t, detail, reviewText, { supabase, user }] = await Promise.all([getTranslations("Account"), getTranslations("Detail"), getTranslations("Review"), requireUser(locale)]);
  const booking = await getTravelerBooking(supabase, locale, user.id, id);
  if (!booking) notFound();
  const statusLabels = { pending: t("pending"), confirmed: t("confirmed"), rejected: t("rejected"), completed: t("completed") };
  const { data: existingReview } = booking.status === "completed" ? await supabase.from("reviews").select("id").eq("booking_id", booking.id).maybeSingle() : { data: null };
  return <section className="shell section-space"><div className="max-w-xl rounded-lg border bg-surface p-6"><p className="eyebrow">{t("requestReceived")}</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">{booking.hotel?.title ?? t("hotelUnavailable")}</h1><div className="mt-4"><BookingStatusBadge labels={statusLabels} status={booking.status} /></div><p className="mt-4 text-muted-foreground">{t("requestReceivedText")}</p><dl className="mt-6 grid gap-3 sm:grid-cols-2"><div><dt className="text-sm text-muted-foreground">{t("checkIn")}</dt><dd className="font-medium">{formatDate(booking.check_in, locale)}</dd></div><div><dt className="text-sm text-muted-foreground">{t("checkOut")}</dt><dd className="font-medium">{formatDate(booking.check_out, locale)}</dd></div></dl><p className="mt-6 rounded-md border bg-surface-muted p-3 text-sm text-muted-foreground">{detail("payAtProperty")}</p>{booking.status === "completed" && !existingReview ? <ReviewForm bookingId={booking.id} labels={{ title: reviewText("title"), rating: reviewText("rating"), body: reviewText("body"), submit: reviewText("submit"), success: reviewText("success"), failed: reviewText("failed") }} locale={locale} /> : null}<Link className="mt-6 inline-flex min-h-11 items-center rounded-md bg-primary px-4 font-semibold text-primary-foreground" href={`/${locale}/account`}>{t("returnToBookings")}</Link></div></section>;
}
