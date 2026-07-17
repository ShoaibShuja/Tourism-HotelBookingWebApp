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
  return (
    <section className="shell section-space">
      <p className="eyebrow">Booking request</p>
      <h1 className="mt-2 text-4xl font-semibold">{booking.guest_name}</h1>
      <dl className="bg-surface mt-7 grid gap-3 rounded-lg border p-5 sm:grid-cols-2">
        <div>
          <dt className="text-muted-foreground text-sm">Status</dt>
          <dd className="font-semibold">{booking.status}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground text-sm">Stay</dt>
          <dd>
            {booking.check_in} to {booking.check_out}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground text-sm">Guests</dt>
          <dd>{booking.guest_count}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground text-sm">Contact</dt>
          <dd>
            {booking.contact_email}
            {booking.contact_phone ? ` · ${booking.contact_phone}` : ""}
          </dd>
        </div>
        {booking.rejection_reason ? (
          <div className="sm:col-span-2">
            <dt className="text-muted-foreground text-sm">Rejection reason</dt>
            <dd>{booking.rejection_reason}</dd>
          </div>
        ) : null}
      </dl>
      <div className="mt-6">
        <BookingActions id={booking.id} locale={locale} status={booking.status} />
      </div>
    </section>
  );
}
