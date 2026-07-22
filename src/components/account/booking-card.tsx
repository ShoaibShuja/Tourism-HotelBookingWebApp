import Link from "next/link";
import { CalendarDays, MapPin, Users } from "lucide-react";
import { BookingStatusBadge } from "@/components/booking/booking-status";
import { ResilientImage } from "@/components/ui/resilient-image";
import type { AppLocale } from "@/i18n/routing";
import type { TravelerBooking } from "@/lib/booking/repository";
import { formatDate, formatNumber } from "@/lib/format";
import type { BookingStatus } from "@/lib/supabase/database.types";

export function BookingCard({
  booking,
  locale,
  labels,
  statusLabels,
}: {
  booking: TravelerBooking;
  locale: AppLocale;
  labels: {
    hotelUnavailable: string;
    checkIn: string;
    checkOut: string;
    guests: string;
    viewDetails: string;
    rejectionReason: string;
  };
  statusLabels: Record<BookingStatus, string>;
}) {
  return (
    <article className="bg-surface overflow-hidden rounded-xl border sm:grid sm:grid-cols-[10rem_minmax(0,1fr)]">
      <div className="relative aspect-[3/2] sm:aspect-auto sm:min-h-48">
        <ResilientImage
          alt={booking.hotel?.image?.alt ?? ""}
          fallbackTone="stone"
          key={booking.hotel?.image?.url ?? "fallback"}
          sizes="(max-width: 639px) calc(100vw - 2rem), 160px"
          src={booking.hotel?.image?.url}
        />
      </div>
      <div className="min-w-0 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-lg font-semibold tracking-tight">
              {booking.hotel?.title ?? labels.hotelUnavailable}
            </h3>
            {booking.hotel?.city ? (
              <p className="text-muted-foreground mt-1 flex items-center gap-1 text-sm">
                <MapPin aria-hidden="true" className="size-4 shrink-0" />
                {booking.hotel.city}
              </p>
            ) : null}
          </div>
          <BookingStatusBadge labels={statusLabels} status={booking.status} />
        </div>
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-muted-foreground flex items-center gap-1">
              <CalendarDays aria-hidden="true" className="size-4" />
              {labels.checkIn}
            </dt>
            <dd className="mt-1 font-medium">{formatDate(booking.check_in, locale)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground flex items-center gap-1">
              <CalendarDays aria-hidden="true" className="size-4" />
              {labels.checkOut}
            </dt>
            <dd className="mt-1 font-medium">{formatDate(booking.check_out, locale)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground flex items-center gap-1">
              <Users aria-hidden="true" className="size-4" />
              {labels.guests}
            </dt>
            <dd className="mt-1 font-medium">
              {formatNumber(booking.guest_count, locale)}
            </dd>
          </div>
        </dl>
        {booking.status === "rejected" && booking.rejection_reason ? (
          <p className="border-status-rejected-border bg-status-rejected-background text-status-rejected-foreground mt-4 rounded-md border p-3 text-sm">
            <span className="font-semibold">{labels.rejectionReason}: </span>
            {booking.rejection_reason}
          </p>
        ) : null}
        <Link
          className="text-primary hover:text-primary-hover mt-4 inline-flex min-h-11 items-center font-semibold transition-colors"
          href={`/${locale}/account/bookings/${booking.id}`}
        >
          {labels.viewDetails}
        </Link>
      </div>
    </article>
  );
}
