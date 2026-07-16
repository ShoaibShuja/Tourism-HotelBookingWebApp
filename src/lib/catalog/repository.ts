import "server-only";

import { unstable_cache } from "next/cache";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { AppLocale } from "@/i18n/routing";
import { attractions, getListing, hotels, type Listing, type ListingKind } from "@/lib/fixtures/discovery";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { Database } from "@/lib/supabase/database.types";

function localized(value: string, locale: AppLocale) {
  return { en: value, fa: value, ps: value } satisfies Listing["title"];
}

async function loadLiveListings(kind: ListingKind, locale: AppLocale): Promise<Listing[]> {
  const supabase = createSupabaseClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
  const isHotel = kind === "hotel";
  const table = isHotel ? "hotels" : "attractions";
  const translationTable = isHotel ? "hotel_translations" : "attraction_translations";
  const foreignKey = isHotel ? "hotel_id" : "attraction_id";
  const { data: records, error } = await supabase.from(table).select("id, slug, city_id, is_active, star_rating, base_price_afn").eq("is_active", true);
  if (error || !records) throw new Error("Unable to load public listings.");
  const ids = records.map((record) => record.id);
  if (!ids.length) return [];
  const { data: translations, error: translationError } = await supabase.from(translationTable).select(`${foreignKey}, title, summary, description, category`).eq("locale", locale).in(foreignKey, ids);
  if (translationError || !translations) throw new Error("Unable to load listing translations.");
  const { data: cities, error: cityError } = await supabase.from("cities").select("id, name_en, name_fa, name_ps").in("id", records.map((record) => record.city_id));
  if (cityError || !cities) throw new Error("Unable to load listing locations.");
  const translationsById = new Map(translations.map((translation) => [translation[foreignKey], translation]));
  const citiesById = new Map(cities.map((city) => [city.id, city]));
  return records.flatMap((record) => {
    const translation = translationsById.get(record.id);
    const city = citiesById.get(record.city_id);
    if (!translation || !city) return [];
    return [{ id: record.id, slug: record.slug, kind, imageTone: "stone", rating: isHotel ? Number(record.star_rating) : 0, reviews: 0, priceFrom: isHotel ? record.base_price_afn : undefined, title: localized(translation.title, locale), summary: localized(translation.summary, locale), description: localized(translation.description, locale), location: { en: city.name_en, fa: city.name_fa, ps: city.name_ps }, category: localized(translation.category, locale), amenities: [] }];
  });
}

const getCachedLiveListings = unstable_cache(loadLiveListings, ["public-catalog"], { revalidate: 300, tags: ["public-catalog"] });

export async function getPublicListings(kind: ListingKind, locale: AppLocale) {
  if (!isSupabaseConfigured()) return kind === "hotel" ? hotels : attractions;
  return getCachedLiveListings(kind, locale);
}

export async function getPublicListing(kind: ListingKind, slug: string, locale: AppLocale) {
  if (!isSupabaseConfigured()) return getListing(kind, slug);
  const listings = await getCachedLiveListings(kind, locale);
  return listings.find((listing) => listing.slug === slug);
}
