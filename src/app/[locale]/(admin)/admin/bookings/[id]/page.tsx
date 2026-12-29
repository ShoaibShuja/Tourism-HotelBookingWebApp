import { getTranslations } from "next-intl/server";
import { BookingStatusBadge } from "@/components/booking/booking-status";
import { kabulToday } from "@/lib/booking/dates";
import { formatDate, formatNumber } from "@/lib/format";
import { notFound } from "next/navigation";
import { BookingActions } from "@/components/admin/booking-actions";
import { requireAdministrator } from "@/lib/auth/require-user";
export default async function BookingPage({
  params,
}: {
  params: Promise<{ locale: "en" | "fa" | "ps"; id: string }>;
}) {
  const { locale, id } = await params;
  const { supabase } = await requireAdministrator(locale);
  const { data: booking, error } = await supabase
    .from("bookings")
    .select(
      "id, guest_name, contact_email, contact_phone, guest_count, check_in, check_out, status, rejection_reason, hotel_id, created_at",
    )
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  if (!booking) notFound();
  const [t, account] = await Promise.all([
    getTranslations("HotelAdmin"),
    getTranslations("Account"),
  ]);
  const statusLabels = {
    pending: account("pending"),
    confirmed: account("confirmed"),
    rejected: account("rejected"),
    completed: account("completed"),
  };
  return (
    <section className="shell section-space">
      <p className="eyebrow">{t("bookingRequest")}</p>
      <h1 className="mt-2 text-4xl font-semibold">{booking.guest_name}</h1>
      <dl className="bg-surface mt-7 grid gap-3 rounded-lg border p-5 sm:grid-cols-2">
        <div>
          <dt className="text-muted-foreground text-sm">{t("status")}</dt>
          <dd className="font-semibold">
            <BookingStatusBadge labels={statusLabels} status={booking.status} />
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground text-sm">{t("stay")}</dt>
          <dd>
            {t("dateRange", {
              start: formatDate(booking.check_in, locale),
              end: formatDate(booking.check_out, locale),
            })}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground text-sm">{t("guests")}</dt>
          <dd>{formatNumber(booking.guest_count, locale)}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground text-sm">{t("contact")}</dt>
          <dd dir="ltr" className="text-start break-all">
            {booking.contact_email}
            {booking.contact_phone ? ` · ${booking.contact_phone}` : ""}
          </dd>
        </div>
        {booking.rejection_reason ? (
          <div className="sm:col-span-2">
            <dt className="text-muted-foreground text-sm">{t("rejectionReason")}</dt>
            <dd>{booking.rejection_reason}</dd>
          </div>
        ) : null}
      </dl>
      <div className="mt-6">
        <BookingActions
          id={booking.id}
          locale={locale}
          status={booking.status}
          canComplete={booking.check_out <= kabulToday()}
        />
      </div>
    </section>
  );
}
