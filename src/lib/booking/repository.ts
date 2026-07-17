import "server-only";

import type { AppLocale } from "@/i18n/routing";
import type { BookingStatus, Database } from "@/lib/supabase/database.types";
import type { createClient } from "@/lib/supabase/server";

type Supabase = Awaited<ReturnType<typeof createClient>>;
type BookingRow = Database["public"]["Tables"]["bookings"]["Row"];

export type TravelerBooking = Pick<
  BookingRow,
  | "id"
  | "check_in"
  | "check_out"
  | "guest_count"
  | "status"
  | "rejection_reason"
  | "created_at"
> & { hotel: { slug: string; title: string; city: string } | null };

export async function getTravelerBookings(
  supabase: Supabase,
  locale: AppLocale,
  userId: string,
): Promise<TravelerBooking[]> {
  const { data: bookings, error } = await supabase
    .from("bookings")
    .select(
      "id, hotel_id, check_in, check_out, guest_count, status, rejection_reason, created_at",
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  if (!bookings.length) return [];
  const hotelIds = [...new Set(bookings.map((booking) => booking.hotel_id))];
  const [hotelsResult, translationsResult] = await Promise.all([
    supabase.from("hotels").select("id, slug, city_id").in("id", hotelIds),
    supabase
      .from("hotel_translations")
      .select("hotel_id, title")
      .eq("locale", locale)
      .in("hotel_id", hotelIds),
  ]);
  if (hotelsResult.error || translationsResult.error)
    throw hotelsResult.error ?? translationsResult.error;
  const cityIds = [...new Set(hotelsResult.data.map((hotel) => hotel.city_id))];
  const { data: cities, error: citiesError } = cityIds.length
    ? await supabase
        .from("cities")
        .select("id, name_en, name_fa, name_ps")
        .in("id", cityIds)
    : { data: [], error: null };
  if (citiesError) throw citiesError;
  const cityById = new Map(cities.map((city) => [city.id, city[`name_${locale}`]]));
  const titleByHotelId = new Map(
    translationsResult.data.map((translation) => [
      translation.hotel_id,
      translation.title,
    ]),
  );
  const hotelById = new Map(hotelsResult.data.map((hotel) => [hotel.id, hotel]));
  return bookings.map((booking) => {
    const hotel = hotelById.get(booking.hotel_id);
    const title = titleByHotelId.get(booking.hotel_id);
    return {
      ...booking,
      status: booking.status as BookingStatus,
      hotel:
        hotel && title
          ? { slug: hotel.slug, title, city: cityById.get(hotel.city_id) ?? "" }
          : null,
    };
  });
}

export async function getTravelerBooking(
  supabase: Supabase,
  locale: AppLocale,
  userId: string,
  bookingId: string,
) {
  const bookings = await getTravelerBookings(supabase, locale, userId);
  return bookings.find((booking) => booking.id === bookingId) ?? null;
}
