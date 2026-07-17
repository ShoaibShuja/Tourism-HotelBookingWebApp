import Link from "next/link";
import { requireAdministrator } from "@/lib/auth/require-user";
export default async function BookingsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: "en" | "fa" | "ps" }>;
  searchParams: Promise<{ status?: string }>;
}) {
  const { locale } = await params;
  const { status } = await searchParams;
  const { supabase } = await requireAdministrator(locale);
  let query = supabase
    .from("bookings")
    .select("id, guest_name, check_in, check_out, status, hotel_id, created_at")
    .order("created_at", { ascending: false });
  if (["pending", "confirmed", "rejected", "completed"].includes(status ?? ""))
    query = query.eq(
      "status",
      status as "pending" | "confirmed" | "rejected" | "completed",
    );
  const { data, error } = await query;
  if (error) throw error;
  return (
    <section className="shell section-space">
      <p className="eyebrow">Administration</p>
      <h1 className="text-4xl font-semibold">Booking requests</h1>
      <nav className="mt-5 flex flex-wrap gap-3 text-sm">
        <Link href={`/${locale}/admin/bookings`}>All</Link>
        {["pending", "confirmed", "rejected", "completed"].map((item) => (
          <Link key={item} href={`/${locale}/admin/bookings?status=${item}`}>
            {item}
          </Link>
        ))}
      </nav>
      <div className="mt-6 grid gap-3">
        {data.length ? (
          data.map((booking) => (
            <Link
              className="bg-surface rounded-lg border p-4"
              href={`/${locale}/admin/bookings/${booking.id}`}
              key={booking.id}
            >
              <strong>{booking.guest_name}</strong>
              <span className="text-muted-foreground ms-3 text-sm">
                {booking.check_in} to {booking.check_out} · {booking.status}
              </span>
            </Link>
          ))
        ) : (
          <p className="bg-surface-muted rounded-lg border p-5">
            No bookings match this filter.
          </p>
        )}
      </div>
    </section>
  );
}
