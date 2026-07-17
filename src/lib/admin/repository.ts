import "server-only";
import type { AppLocale } from "@/i18n/routing";
import type { createClient } from "@/lib/supabase/server";

type Supabase = Awaited<ReturnType<typeof createClient>>;
const name = (
  row: { name_en: string; name_fa: string; name_ps: string },
  locale: AppLocale,
) => row[`name_${locale}`];

export async function getAdminOverview(supabase: Supabase, locale: AppLocale) {
  const [all, pending, confirmed, hotels, attractions, popular] = await Promise.all([
    supabase.from("bookings").select("id", { count: "exact", head: true }),
    supabase
      .from("bookings")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending"),
    supabase
      .from("bookings")
      .select("id", { count: "exact", head: true })
      .eq("status", "confirmed"),
    supabase
      .from("hotels")
      .select("id", { count: "exact", head: true })
      .eq("is_active", true),
    supabase
      .from("attractions")
      .select("id", { count: "exact", head: true })
      .eq("is_active", true),
    supabase.from("bookings").select("hotel_id").in("status", ["confirmed", "completed"]),
  ]);
  const error = [all, pending, confirmed, hotels, attractions, popular].find(
    (result) => result.error,
  )?.error;
  if (error) throw error;
  const totals = new Map<string, number>();
  for (const row of popular.data ?? [])
    totals.set(row.hotel_id, (totals.get(row.hotel_id) ?? 0) + 1);
  const ids = [...totals.keys()].slice(0, 5);
  const { data: rows, error: hotelError } = ids.length
    ? await supabase.from("hotels").select("id, slug").in("id", ids)
    : { data: [], error: null };
  if (hotelError) throw hotelError;
  const { data: translations, error: translationError } = ids.length
    ? await supabase
        .from("hotel_translations")
        .select("hotel_id, title")
        .eq("locale", locale)
        .in("hotel_id", ids)
    : { data: [], error: null };
  if (translationError) throw translationError;
  const titleById = new Map(
    (translations ?? []).map((item) => [item.hotel_id, item.title]),
  );
  return {
    bookings: all.count ?? 0,
    pending: pending.count ?? 0,
    confirmed: confirmed.count ?? 0,
    hotels: hotels.count ?? 0,
    attractions: attractions.count ?? 0,
    popular: (rows ?? [])
      .map((row) => ({
        ...row,
        title: titleById.get(row.id) ?? row.slug,
        count: totals.get(row.id) ?? 0,
      }))
      .toSorted((a, b) => b.count - a.count),
  };
}

export async function getAdminListings(
  supabase: Supabase,
  kind: "hotel" | "attraction",
  locale: AppLocale,
) {
  const table = kind === "hotel" ? "hotels" : "attractions";
  const { data: rows, error } = await supabase
    .from(table)
    .select("id, slug, city_id, is_active, created_at")
    .order("created_at", { ascending: false });
  if (error) throw error;
  const ids = rows.map((row) => row.id);
  let translations: Array<{ listingId: string; title: string; category: string }> = [];
  if (ids.length && kind === "hotel") {
    const result = await supabase
      .from("hotel_translations")
      .select("hotel_id, title, category")
      .eq("locale", locale)
      .in("hotel_id", ids);
    if (result.error) throw result.error;
    translations = result.data.map(({ hotel_id, ...translation }) => ({
      ...translation,
      listingId: hotel_id,
    }));
  } else if (ids.length) {
    const result = await supabase
      .from("attraction_translations")
      .select("attraction_id, title, category")
      .eq("locale", locale)
      .in("attraction_id", ids);
    if (result.error) throw result.error;
    translations = result.data.map(({ attraction_id, ...translation }) => ({
      ...translation,
      listingId: attraction_id,
    }));
  }
  const byId = new Map(
    translations.map((translation) => [translation.listingId, translation]),
  );
  return rows.map((row) => ({
    ...row,
    title: byId.get(row.id)?.title ?? row.slug,
    category: byId.get(row.id)?.category ?? "",
  }));
}

export async function getAdminReferences(supabase: Supabase, locale: AppLocale) {
  const [cities, provinces, amenities] = await Promise.all([
    supabase
      .from("cities")
      .select("id, province_id, name_en, name_fa, name_ps")
      .order("slug"),
    supabase.from("provinces").select("id, name_en, name_fa, name_ps").order("slug"),
    supabase.from("amenities").select("id, name_en, name_fa, name_ps").order("slug"),
  ]);
  if (cities.error || provinces.error || amenities.error)
    throw cities.error ?? provinces.error ?? amenities.error;
  return {
    cities: cities.data.map((city) => ({
      id: city.id,
      provinceId: city.province_id,
      name: name(city, locale),
    })),
    provinces: provinces.data.map((province) => ({
      id: province.id,
      name: name(province, locale),
    })),
    amenities: amenities.data.map((amenity) => ({
      id: amenity.id,
      name: name(amenity, locale),
    })),
  };
}
