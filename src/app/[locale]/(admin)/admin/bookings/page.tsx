import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { BookingStatusBadge } from "@/components/booking/booking-status";
import { getAdminListings } from "@/lib/admin/repository";
import { requireAdministrator } from "@/lib/auth/require-user";
import { formatDate } from "@/lib/format";
import type { AppLocale } from "@/i18n/routing";

const statuses = ["pending", "confirmed", "rejected", "completed"] as const;

export default async function BookingsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: AppLocale }>;
  searchParams: Promise<{ status?: string | string[] }>;
}) {
  const [{ locale }, query] = await Promise.all([params, searchParams]);
  const { supabase } = await requireAdministrator(locale);
  const status = statuses.find((item) => item === query.status);
  const request = supabase
    .from("bookings")
    .select("id, guest_name, check_in, check_out, status, hotel_id, created_at")
    .order("created_at", { ascending: false });
  if (status) request.eq("status", status);
  const [result, hotels, t, account] = await Promise.all([
    request,
    getAdminListings(supabase, "hotel", locale),
    getTranslations("HotelAdmin"),
    getTranslations("Account"),
  ]);
  if (result.error) throw result.error;
  const hotelName = new Map(hotels.map((hotel) => [hotel.id, hotel.title]));
  const labels = {
    pending: account("pending"),
    confirmed: account("confirmed"),
    rejected: account("rejected"),
    completed: account("completed"),
  };
  return (
    <section className="shell section-space">
      <Link className="text-primary text-sm underline" href={`/${locale}/admin/hotels`}>
        {t("hotels")}
      </Link>
      <h1 className="mt-3 text-4xl font-semibold">{t("bookingRequests")}</h1>
      <nav aria-label={t("status")} className="mt-5 flex flex-wrap gap-2 text-sm">
        {[undefined, ...statuses].map((item) => (
          <Link
            aria-current={status === item ? "page" : undefined}
            className="aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground min-h-11 rounded-md border px-3 py-3"
            key={item ?? "all"}
            href={`/${locale}/admin/bookings${item ? `?status=${item}` : ""}`}
          >
            {item ? labels[item] : t("allBookings")}
          </Link>
        ))}
      </nav>
      {result.data.length ? (
        <ul className="bg-surface mt-5 divide-y rounded-xl border">
          {result.data.map((booking) => (
            <li key={booking.id}>
              <Link
                className="hover:bg-surface-muted flex flex-wrap items-start justify-between gap-3 rounded-md p-4"
                href={`/${locale}/admin/bookings/${booking.id}`}
              >
                <div className="min-w-0">
                  <p className="font-semibold break-words">{booking.guest_name}</p>
                  <p className="mt-1 text-sm">
                    {hotelName.get(booking.hotel_id) ?? t("hotel")}
                  </p>
                  <p className="text-muted-foreground mt-1 text-sm">
                    {t("dateRange", {
                      start: formatDate(booking.check_in, locale),
                      end: formatDate(booking.check_out, locale),
                    })}
                  </p>
                </div>
                <BookingStatusBadge labels={labels} status={booking.status} />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="bg-surface-muted mt-5 rounded-lg border p-4">{t("noBookings")}</p>
      )}
    </section>
  );
}
