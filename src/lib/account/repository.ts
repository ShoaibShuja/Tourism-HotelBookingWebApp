import "server-only";

import type { AppLocale } from "@/i18n/routing";
import type { CatalogImage, CatalogKind } from "@/lib/catalog/types";
import { getListingFallbackCover } from "@/lib/catalog/fallback-images";
import { signListingCovers } from "@/lib/catalog/signed-images";
import type { createClient } from "@/lib/supabase/server";

type Supabase = Awaited<ReturnType<typeof createClient>>;

export type SavedPlace = {
  id: string;
  kind: CatalogKind;
  slug: string;
  title: string | null;
  image: CatalogImage | null;
};

export async function getSavedPlaces(
  supabase: Supabase,
  locale: AppLocale,
  userId: string,
): Promise<SavedPlace[]> {
  const { data: favorites, error } = await supabase
    .from("favorites")
    .select("hotel_id, attraction_id, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  if (!favorites.length) return [];

  const hotelIds = favorites.flatMap((item) => (item.hotel_id ? [item.hotel_id] : []));
  const attractionIds = favorites.flatMap((item) =>
    item.attraction_id ? [item.attraction_id] : [],
  );

  const [
    hotels,
    attractions,
    hotelTranslations,
    attractionTranslations,
    hotelImages,
    attractionImages,
  ] = await Promise.all([
    hotelIds.length
      ? supabase.from("hotels").select("id, slug").in("id", hotelIds)
      : Promise.resolve({ data: [], error: null }),
    attractionIds.length
      ? supabase.from("attractions").select("id, slug").in("id", attractionIds)
      : Promise.resolve({ data: [], error: null }),
    hotelIds.length
      ? supabase
          .from("hotel_translations")
          .select("hotel_id, title")
          .eq("locale", locale)
          .in("hotel_id", hotelIds)
      : Promise.resolve({ data: [], error: null }),
    attractionIds.length
      ? supabase
          .from("attraction_translations")
          .select("attraction_id, title")
          .eq("locale", locale)
          .in("attraction_id", attractionIds)
      : Promise.resolve({ data: [], error: null }),
    hotelIds.length
      ? supabase
          .from("hotel_images")
          .select(
            "hotel_id, storage_path, alt_en, alt_fa, alt_ps, is_cover, display_order",
          )
          .in("hotel_id", hotelIds)
          .order("is_cover", { ascending: false })
          .order("display_order")
      : Promise.resolve({ data: [], error: null }),
    attractionIds.length
      ? supabase
          .from("attraction_images")
          .select(
            "attraction_id, storage_path, alt_en, alt_fa, alt_ps, is_cover, display_order",
          )
          .in("attraction_id", attractionIds)
          .order("is_cover", { ascending: false })
          .order("display_order")
      : Promise.resolve({ data: [], error: null }),
  ]);

  const queryError =
    hotels.error ??
    attractions.error ??
    hotelTranslations.error ??
    attractionTranslations.error ??
    hotelImages.error ??
    attractionImages.error;
  if (queryError) throw queryError;

  const hotelRows = hotels.data ?? [];
  const attractionRows = attractions.data ?? [];
  const hotelTranslationRows = hotelTranslations.data ?? [];
  const attractionTranslationRows = attractionTranslations.data ?? [];
  const hotelImageRows = hotelImages.data ?? [];
  const attractionImageRows = attractionImages.data ?? [];

  const [hotelCoverById, attractionCoverById] = await Promise.all([
    signListingCovers(
      supabase,
      "hotel-images",
      hotelImageRows.map(({ hotel_id, ...image }) => ({
        ...image,
        listingId: hotel_id,
      })),
      locale,
    ),
    signListingCovers(
      supabase,
      "attraction-images",
      attractionImageRows.map(({ attraction_id, ...image }) => ({
        ...image,
        listingId: attraction_id,
      })),
      locale,
    ),
  ]);

  const hotelById = new Map(hotelRows.map((hotel) => [hotel.id, hotel]));
  const attractionById = new Map(
    attractionRows.map((attraction) => [attraction.id, attraction]),
  );
  const hotelTitleById = new Map(
    hotelTranslationRows.map((translation) => [translation.hotel_id, translation.title]),
  );
  const attractionTitleById = new Map(
    attractionTranslationRows.map((translation) => [
      translation.attraction_id,
      translation.title,
    ]),
  );

  const savedPlaces: SavedPlace[] = [];

  for (const favorite of favorites) {
    if (favorite.hotel_id) {
      const hotel = hotelById.get(favorite.hotel_id);
      if (hotel) {
        const managedCover = hotelCoverById.get(hotel.id);
        savedPlaces.push({
          id: hotel.id,
          kind: "hotel",
          slug: hotel.slug,
          title: hotelTitleById.get(hotel.id) ?? null,
          image: managedCover?.url
            ? managedCover
            : getListingFallbackCover(
                "hotel",
                hotel.slug,
                hotelTitleById.get(hotel.id) ?? null,
                locale,
              ),
        });
      }
      continue;
    }

    if (favorite.attraction_id) {
      const attraction = attractionById.get(favorite.attraction_id);
      if (attraction) {
        const managedCover = attractionCoverById.get(attraction.id);
        savedPlaces.push({
          id: attraction.id,
          kind: "attraction",
          slug: attraction.slug,
          title: attractionTitleById.get(attraction.id) ?? null,
          image: managedCover?.url
            ? managedCover
            : getListingFallbackCover(
                "attraction",
                attraction.slug,
                attractionTitleById.get(attraction.id) ?? null,
                locale,
              ),
        });
      }
    }
  }

  return savedPlaces;
}
