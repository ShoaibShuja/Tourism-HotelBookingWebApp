import "server-only";

import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import type { AppLocale } from "@/i18n/routing";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { Database } from "@/lib/supabase/database.types";
import {
  getListingFallbackCover,
  getListingFallbackImages,
} from "@/lib/catalog/fallback-images";
import type {
  CatalogCard,
  CatalogDetail,
  CatalogFilterOptions,
  CatalogFilters,
  CatalogImage,
  CatalogKind,
  CatalogPage,
  CatalogQuery,
  CatalogReview,
} from "@/lib/catalog/types";

const PAGE_SIZE = 12;

type CityRow = Database["public"]["Tables"]["cities"]["Row"];
type ProvinceRow = Database["public"]["Tables"]["provinces"]["Row"];

export class CatalogUnavailableError extends Error {
  constructor() {
    super("Public catalog data is not configured.");
  }
}

export type UnavailableRange = { checkIn: string; checkOut: string };

export async function getHotelUnavailableRanges(
  hotelId: string,
  start: string,
  end: string,
): Promise<UnavailableRange[]> {
  const { data, error } = await publicClient().rpc("get_hotel_unavailable_ranges", {
    p_hotel_id: hotelId,
    p_start: start,
    p_end: end,
  });
  if (error) throw error;
  return data.map((range) => ({ checkIn: range.check_in, checkOut: range.check_out }));
}

function publicClient() {
  if (!isSupabaseConfigured()) throw new CatalogUnavailableError();
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false } },
  );
}

function localizedName(
  row: { name_en: string; name_fa: string; name_ps: string },
  locale: AppLocale,
) {
  return row[`name_${locale}`];
}

function imageAlt(
  row: { alt_en: string; alt_fa: string; alt_ps: string },
  locale: AppLocale,
) {
  return row[`alt_${locale}`];
}

async function signedImages(
  bucket: "hotel-images" | "attraction-images",
  rows: Array<{ storage_path: string; alt_en: string; alt_fa: string; alt_ps: string }>,
  locale: AppLocale,
  supabase = publicClient(),
): Promise<CatalogImage[]> {
  if (!rows.length) return [];
  const { data, error } = await supabase.storage.from(bucket).createSignedUrls(
    rows.map((row) => row.storage_path),
    3_600,
  );
  const urls = new Map(error ? [] : data.map((item) => [item.path, item.signedUrl]));
  return rows.map((row) => ({
    alt: imageAlt(row, locale),
    url: urls.get(row.storage_path) ?? null,
  }));
}

async function filterOptions(
  locale: AppLocale,
  kind: CatalogKind,
): Promise<{
  options: CatalogFilterOptions;
  cities: CityRow[];
  provinces: ProvinceRow[];
}> {
  const supabase = publicClient();
  const [citiesResult, provincesResult, categoriesResult] = await Promise.all([
    supabase
      .from("cities")
      .select("id, province_id, slug, name_en, name_fa, name_ps, created_at, updated_at")
      .order("slug"),
    supabase
      .from("provinces")
      .select("id, slug, name_en, name_fa, name_ps, created_at, updated_at")
      .order("slug"),
    supabase
      .from(kind === "hotel" ? "hotel_translations" : "attraction_translations")
      .select("category")
      .eq("locale", locale),
  ]);
  if (citiesResult.error || provincesResult.error || categoriesResult.error)
    throw citiesResult.error ?? provincesResult.error ?? categoriesResult.error;
  const provinces = provincesResult.data;
  const provinceById = new Map(provinces.map((province) => [province.id, province]));
  return {
    cities: citiesResult.data,
    provinces,
    options: {
      provinces: provinces.map((province) => ({
        slug: province.slug,
        name: localizedName(province, locale),
      })),
      cities: citiesResult.data.flatMap((city) => {
        const province = provinceById.get(city.province_id);
        return province
          ? [
              {
                slug: city.slug,
                name: localizedName(city, locale),
                provinceSlug: province.slug,
              },
            ]
          : [];
      }),
      categories: [...new Set(categoriesResult.data.map((row) => row.category))].sort(
        (left, right) => left.localeCompare(right, locale),
      ),
    },
  };
}

function cityIdsForFilters(
  cities: CityRow[],
  provinces: ProvinceRow[],
  filters: CatalogFilters,
) {
  const provinceById = new Map(provinces.map((province) => [province.id, province.slug]));
  const ids = cities
    .filter(
      (city) =>
        (!filters.city || city.slug === filters.city) &&
        (!filters.province || provinceById.get(city.province_id) === filters.province),
    )
    .map((city) => city.id);
  return filters.city || filters.province ? ids : null;
}

async function matchingIds(
  kind: CatalogKind,
  locale: AppLocale,
  filters: CatalogFilters,
) {
  if (!filters.q && !filters.category) return null;
  if (kind === "hotel") {
    let query = publicClient()
      .from("hotel_translations")
      .select("hotel_id")
      .eq("locale", locale);
    if (filters.q)
      query = query.textSearch("search_document", filters.q, {
        config: "simple",
        type: "plain",
      });
    if (filters.category) query = query.eq("category", filters.category);
    const { data, error } = await query;
    if (error) throw error;
    return data.map((row) => row.hotel_id);
  }
  let query = publicClient()
    .from("attraction_translations")
    .select("attraction_id")
    .eq("locale", locale);
  if (filters.q)
    query = query.textSearch("search_document", filters.q, {
      config: "simple",
      type: "websearch",
    });
  if (filters.category) query = query.eq("category", filters.category);
  const { data, error } = await query;
  if (error) throw error;
  return data.map((row) => row.attraction_id);
}

async function cardTranslations(
  supabase: ReturnType<typeof publicClient>,
  kind: CatalogKind,
  locale: AppLocale,
  recordIds: string[],
) {
  if (kind === "hotel") {
    const { data, error } = await supabase
      .from("hotel_translations")
      .select("hotel_id, title, summary, category, address")
      .eq("locale", locale)
      .in("hotel_id", recordIds);
    if (error) throw error;
    return data.map(({ hotel_id, ...translation }) => ({
      ...translation,
      listingId: hotel_id,
    }));
  }
  const { data, error } = await supabase
    .from("attraction_translations")
    .select("attraction_id, title, summary, category")
    .eq("locale", locale)
    .in("attraction_id", recordIds);
  if (error) throw error;
  return data.map(({ attraction_id, ...translation }) => ({
    ...translation,
    address: null,
    listingId: attraction_id,
  }));
}

async function cardImages(
  supabase: ReturnType<typeof publicClient>,
  kind: CatalogKind,
  recordIds: string[],
) {
  if (kind === "hotel") {
    const { data, error } = await supabase
      .from("hotel_images")
      .select("hotel_id, storage_path, alt_en, alt_fa, alt_ps, display_order, is_cover")
      .in("hotel_id", recordIds)
      .order("is_cover", { ascending: false })
      .order("display_order");
    if (error) throw error;
    return data.map(({ hotel_id, ...image }) => ({ ...image, listingId: hotel_id }));
  }
  const { data, error } = await supabase
    .from("attraction_images")
    .select(
      "attraction_id, storage_path, alt_en, alt_fa, alt_ps, display_order, is_cover",
    )
    .in("attraction_id", recordIds)
    .order("is_cover", { ascending: false })
    .order("display_order");
  if (error) throw error;
  return data.map(({ attraction_id, ...image }) => ({
    ...image,
    listingId: attraction_id,
  }));
}

async function detailTranslation(
  supabase: ReturnType<typeof publicClient>,
  kind: CatalogKind,
  locale: AppLocale,
  recordId: string,
) {
  if (kind === "hotel") {
    const { data, error } = await supabase
      .from("hotel_translations")
      .select("title, summary, description, category, address")
      .eq("hotel_id", recordId)
      .eq("locale", locale)
      .maybeSingle();
    if (error) throw error;
    return data;
  }
  const { data, error } = await supabase
    .from("attraction_translations")
    .select("title, summary, description, category")
    .eq("attraction_id", recordId)
    .eq("locale", locale)
    .maybeSingle();
  if (error) throw error;
  return data ? { ...data, address: null } : null;
}

async function detailImages(
  supabase: ReturnType<typeof publicClient>,
  kind: CatalogKind,
  recordId: string,
) {
  const { data, error } =
    kind === "hotel"
      ? await supabase
          .from("hotel_images")
          .select("storage_path, alt_en, alt_fa, alt_ps, display_order")
          .order("is_cover", { ascending: false })
          .eq("hotel_id", recordId)
          .order("display_order")
      : await supabase
          .from("attraction_images")
          .select("storage_path, alt_en, alt_fa, alt_ps, display_order")
          .order("is_cover", { ascending: false })
          .eq("attraction_id", recordId)
          .order("display_order");
  if (error) throw error;
  return data;
}

async function catalogPageRecords(
  supabase: ReturnType<typeof publicClient>,
  kind: CatalogKind,
  filters: CatalogFilters,
  cityIds: number[] | null,
  ids: string[] | null,
  start: number,
  end: number,
) {
  if (kind === "hotel") {
    let query = supabase
      .from("hotels")
      .select("id, slug, city_id, star_rating, base_price_afn, latitude, longitude", {
        count: "exact",
      })
      .eq("is_active", true);
    if (cityIds) query = query.in("city_id", cityIds);
    if (ids) query = query.in("id", ids);
    if (filters.minPrice !== undefined)
      query = query.gte("base_price_afn", filters.minPrice);
    if (filters.maxPrice !== undefined)
      query = query.lte("base_price_afn", filters.maxPrice);
    if (filters.minStars !== undefined)
      query = query.gte("star_rating", filters.minStars);
    const { data, error, count } = await query
      .order("base_price_afn")
      .order("id")
      .range(start, end);
    if (error) throw error;
    return { records: data, count };
  }
  let query = supabase
    .from("attractions")
    .select("id, slug, city_id, latitude, longitude", { count: "exact" })
    .eq("is_active", true);
  if (cityIds) query = query.in("city_id", cityIds);
  if (ids) query = query.in("id", ids);
  const { data, error, count } = await query.order("slug").order("id").range(start, end);
  if (error) throw error;
  return {
    records: data.map((record) => ({
      ...record,
      base_price_afn: null,
      star_rating: null,
    })),
    count,
  };
}

async function catalogDetailRecord(
  supabase: ReturnType<typeof publicClient>,
  kind: CatalogKind,
  slug: string,
  preview = false,
) {
  if (kind === "hotel") {
    const query = supabase
      .from("hotels")
      .select(
        "id, slug, city_id, star_rating, base_price_afn, max_guests, latitude, longitude",
      )
      .eq("slug", slug);
    if (!preview) query.eq("is_active", true);
    const { data, error } = await query.maybeSingle();
    if (error) throw error;
    return data;
  }
  const { data, error } = await supabase
    .from("attractions")
    .select("id, slug, city_id, latitude, longitude")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();
  if (error) throw error;
  return data
    ? { ...data, base_price_afn: null, max_guests: null, star_rating: null }
    : null;
}

function reviewSummary(rows: Array<{ hotel_id: string; rating: number }>, id: string) {
  const ratings = rows.filter((row) => row.hotel_id === id).map((row) => row.rating);
  return {
    reviewCount: ratings.length,
    averageRating: ratings.length
      ? ratings.reduce((total, rating) => total + rating, 0) / ratings.length
      : null,
  };
}

export async function getCatalogPage({
  locale,
  filters,
  kind,
}: CatalogQuery & { kind: CatalogKind }): Promise<CatalogPage> {
  const [{ options, cities, provinces }, ids] = await Promise.all([
    filterOptions(locale, kind),
    matchingIds(kind, locale, filters),
  ]);
  const cityIds = cityIdsForFilters(cities, provinces, filters);
  if ((ids && !ids.length) || (cityIds && !cityIds.length))
    return { items: [], filters, options, pageCount: 0, total: 0 };
  const start = (filters.page - 1) * PAGE_SIZE;
  const end = start + PAGE_SIZE - 1;
  const supabase = publicClient();
  const { records, count } = await catalogPageRecords(
    supabase,
    kind,
    filters,
    cityIds,
    ids,
    start,
    end,
  );
  const recordIds = records.map((record) => record.id);
  if (!recordIds.length)
    return {
      items: [],
      filters,
      options,
      pageCount: Math.ceil((count ?? 0) / PAGE_SIZE),
      total: count ?? 0,
    };
  const imageBucket = kind === "hotel" ? "hotel-images" : "attraction-images";
  const [translations, images, reviewsResult] = await Promise.all([
    cardTranslations(supabase, kind, locale, recordIds),
    cardImages(supabase, kind, recordIds),
    kind === "hotel"
      ? supabase
          .from("reviews")
          .select("hotel_id, rating")
          .in("hotel_id", recordIds)
          .eq("is_visible", true)
      : Promise.resolve({ data: [], error: null }),
  ]);
  if (reviewsResult.error) throw reviewsResult.error;
  const translationById = new Map(
    translations.map((translation) => [translation.listingId, translation]),
  );
  const cityById = new Map(cities.map((city) => [city.id, city]));
  const provinceById = new Map(provinces.map((province) => [province.id, province]));
  const coverById = new Map<string, CatalogImage>();
  const seen = new Set<string>();
  const covers = images.filter((image) => {
    if (seen.has(image.listingId)) return false;
    seen.add(image.listingId);
    return true;
  });
  const signedCovers = await signedImages(imageBucket, covers, locale);
  covers.forEach((image, index) => coverById.set(image.listingId, signedCovers[index]));
  const reviews = reviewsResult.data;
  const items = records.flatMap((record) => {
    const translation = translationById.get(record.id);
    const city = cityById.get(record.city_id);
    const province = city ? provinceById.get(city.province_id) : undefined;
    if (!translation || !city || !province) return [];
    const summary =
      kind === "hotel"
        ? reviewSummary(reviews, record.id)
        : { reviewCount: 0, averageRating: null };
    const managedCover = coverById.get(record.id);
    return [
      {
        id: record.id,
        kind,
        slug: record.slug,
        title: translation.title,
        summary: translation.summary,
        category: translation.category,
        location: {
          city: localizedName(city, locale),
          citySlug: city.slug,
          province: localizedName(province, locale),
          provinceSlug: province.slug,
          latitude: record.latitude,
          longitude: record.longitude,
          address: translation.address ?? null,
        },
        image: managedCover?.url
          ? managedCover
          : getListingFallbackCover(kind, record.slug, translation.title, locale),
        priceFrom: kind === "hotel" ? record.base_price_afn : null,
        starRating: kind === "hotel" ? Number(record.star_rating) : null,
        ...summary,
      } satisfies CatalogCard,
    ];
  });
  return {
    items,
    filters,
    options,
    pageCount: Math.ceil((count ?? 0) / PAGE_SIZE),
    total: count ?? 0,
  };
}

export const getCatalogDetail = cache(async function getCatalogDetail(
  kind: CatalogKind,
  locale: AppLocale,
  slug: string,
  previewClient?: ReturnType<typeof publicClient>,
): Promise<CatalogDetail | null> {
  const supabase = previewClient ?? publicClient();
  const imageBucket = kind === "hotel" ? "hotel-images" : "attraction-images";
  const record = await catalogDetailRecord(supabase, kind, slug, Boolean(previewClient));
  if (!record) return null;
  const [translation, cityResult, imagesData, reviewsResult, amenitiesLinkResult] =
    await Promise.all([
      detailTranslation(supabase, kind, locale, record.id),
      supabase
        .from("cities")
        .select(
          "id, province_id, slug, name_en, name_fa, name_ps, created_at, updated_at",
        )
        .eq("id", record.city_id)
        .maybeSingle(),
      detailImages(supabase, kind, record.id),
      kind === "hotel"
        ? supabase
            .from("reviews")
            .select("id, hotel_id, rating, title, body, created_at")
            .eq("hotel_id", record.id)
            .eq("is_visible", true)
            .order("created_at", { ascending: false })
        : Promise.resolve({ data: [], error: null }),
      kind === "hotel"
        ? supabase.from("hotel_amenities").select("amenity_id").eq("hotel_id", record.id)
        : Promise.resolve({ data: [], error: null }),
    ]);
  if (cityResult.error || reviewsResult.error || amenitiesLinkResult.error)
    throw cityResult.error ?? reviewsResult.error ?? amenitiesLinkResult.error;
  if (!translation || !cityResult.data) return null;
  const { data: province, error: provinceError } = await supabase
    .from("provinces")
    .select("id, slug, name_en, name_fa, name_ps, created_at, updated_at")
    .eq("id", cityResult.data.province_id)
    .maybeSingle();
  if (provinceError) throw provinceError;
  if (!province) return null;
  const amenityIds = amenitiesLinkResult.data.map((item) => item.amenity_id);
  const { data: amenities, error: amenitiesError } = amenityIds.length
    ? await supabase
        .from("amenities")
        .select("id, name_en, name_fa, name_ps")
        .in("id", amenityIds)
    : { data: [], error: null };
  if (amenitiesError) throw amenitiesError;
  const managedImages = await signedImages(imageBucket, imagesData, locale, supabase);
  const availableManagedImages = managedImages.filter((image) => image.url);
  const images = availableManagedImages.length
    ? availableManagedImages
    : getListingFallbackImages(kind, record.slug, translation.title, locale);
  const reviews: CatalogReview[] = reviewsResult.data.slice(0, 5).map((review) => ({
    id: review.id,
    rating: review.rating,
    title: review.title,
    body: review.body,
    createdAt: review.created_at,
  }));
  const summary =
    kind === "hotel"
      ? reviewSummary(reviewsResult.data, record.id)
      : { reviewCount: 0, averageRating: null };
  return {
    id: record.id,
    kind,
    slug: record.slug,
    title: translation.title,
    summary: translation.summary,
    description: translation.description,
    category: translation.category,
    location: {
      city: localizedName(cityResult.data, locale),
      citySlug: cityResult.data.slug,
      province: localizedName(province, locale),
      provinceSlug: province.slug,
      latitude: record.latitude,
      longitude: record.longitude,
      address: translation.address,
    },
    images,
    image: images[0] ?? null,
    priceFrom: kind === "hotel" ? record.base_price_afn : null,
    starRating: kind === "hotel" ? record.star_rating : null,
    maxGuests: kind === "hotel" ? record.max_guests : null,
    amenities: amenities.map((amenity) => localizedName(amenity, locale)),
    reviews,
    ...summary,
  };
});
