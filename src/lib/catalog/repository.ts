import "server-only";

import { createClient } from "@supabase/supabase-js";
import type { AppLocale } from "@/i18n/routing";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { Database } from "@/lib/supabase/database.types";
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
type HotelRow = Database["public"]["Tables"]["hotels"]["Row"];
type AttractionRow = Database["public"]["Tables"]["attractions"]["Row"];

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
): Promise<CatalogImage[]> {
  if (!rows.length) return [];
  const { data, error } = await publicClient()
    .storage.from(bucket)
    .createSignedUrls(
      rows.map((row) => row.storage_path),
      3_600,
    );
  if (error) throw error;
  const urls = new Map(data.map((item) => [item.path, item.signedUrl]));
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
  const table = kind === "hotel" ? "hotel_translations" : "attraction_translations";
  const foreignKey = kind === "hotel" ? "hotel_id" : "attraction_id";
  let query = publicClient().from(table).select(foreignKey).eq("locale", locale);
  if (filters.q)
    query = query.textSearch("search_document", filters.q, {
      config: "simple",
      type: "websearch",
    });
  if (filters.category) query = query.eq("category", filters.category);
  const { data, error } = await query;
  if (error) throw error;
  return data.map((row) => row[foreignKey]);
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
  const table = kind === "hotel" ? "hotels" : "attractions";
  let query = supabase
    .from(table)
    .select(
      kind === "hotel"
        ? "id, slug, city_id, star_rating, base_price_afn, latitude, longitude"
        : "id, slug, city_id, latitude, longitude",
      { count: "exact" },
    )
    .eq("is_active", true);
  if (cityIds) query = query.in("city_id", cityIds);
  if (ids) query = query.in("id", ids);
  if (kind === "hotel" && filters.minPrice !== undefined)
    query = query.gte("base_price_afn", filters.minPrice);
  if (kind === "hotel" && filters.maxPrice !== undefined)
    query = query.lte("base_price_afn", filters.maxPrice);
  if (kind === "hotel" && filters.minStars !== undefined)
    query = query.gte("star_rating", filters.minStars);
  const {
    data: records,
    error,
    count,
  } = await query
    .order(kind === "hotel" ? "base_price_afn" : "slug")
    .order("id")
    .range(start, end);
  if (error) throw error;
  const recordIds = records.map((record) => record.id);
  if (!recordIds.length)
    return {
      items: [],
      filters,
      options,
      pageCount: Math.ceil((count ?? 0) / PAGE_SIZE),
      total: count ?? 0,
    };
  const translationTable =
    kind === "hotel" ? "hotel_translations" : "attraction_translations";
  const imageTable = kind === "hotel" ? "hotel_images" : "attraction_images";
  const foreignKey = kind === "hotel" ? "hotel_id" : "attraction_id";
  const imageBucket = kind === "hotel" ? "hotel-images" : "attraction-images";
  const [translationsResult, imagesResult, reviewsResult] = await Promise.all([
    supabase
      .from(translationTable)
      .select(`${foreignKey}, title, summary, category, address`)
      .eq("locale", locale)
      .in(foreignKey, recordIds),
    supabase
      .from(imageTable)
      .select(
        `${foreignKey}, storage_path, alt_en, alt_fa, alt_ps, display_order, is_cover`,
      )
      .in(foreignKey, recordIds)
      .order("is_cover", { ascending: false })
      .order("display_order"),
    kind === "hotel"
      ? supabase
          .from("reviews")
          .select("hotel_id, rating")
          .in("hotel_id", recordIds)
          .eq("is_visible", true)
      : Promise.resolve({ data: [], error: null }),
  ]);
  if (translationsResult.error || imagesResult.error || reviewsResult.error)
    throw translationsResult.error ?? imagesResult.error ?? reviewsResult.error;
  const translationById = new Map(
    translationsResult.data.map((translation) => [translation[foreignKey], translation]),
  );
  const cityById = new Map(cities.map((city) => [city.id, city]));
  const provinceById = new Map(provinces.map((province) => [province.id, province]));
  const coverById = new Map<string, CatalogImage>();
  const covers = imagesResult.data.filter((image) => !coverById.has(image[foreignKey]));
  const signedCovers = await signedImages(imageBucket, covers, locale);
  covers.forEach((image, index) => coverById.set(image[foreignKey], signedCovers[index]));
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
        image: coverById.get(record.id) ?? null,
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

export async function getCatalogDetail(
  kind: CatalogKind,
  locale: AppLocale,
  slug: string,
): Promise<CatalogDetail | null> {
  const supabase = publicClient();
  const table = kind === "hotel" ? "hotels" : "attractions";
  const translationTable =
    kind === "hotel" ? "hotel_translations" : "attraction_translations";
  const imageTable = kind === "hotel" ? "hotel_images" : "attraction_images";
  const foreignKey = kind === "hotel" ? "hotel_id" : "attraction_id";
  const imageBucket = kind === "hotel" ? "hotel-images" : "attraction-images";
  const { data: record, error } = await supabase
    .from(table)
    .select(
      kind === "hotel"
        ? "id, slug, city_id, star_rating, base_price_afn, max_guests, latitude, longitude"
        : "id, slug, city_id, latitude, longitude",
    )
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();
  if (error) throw error;
  if (!record) return null;
  const [
    translationResult,
    cityResult,
    imagesResult,
    reviewsResult,
    amenitiesLinkResult,
  ] = await Promise.all([
    supabase
      .from(translationTable)
      .select(
        kind === "hotel"
          ? "title, summary, description, category, address"
          : "title, summary, description, category",
      )
      .eq(foreignKey, record.id)
      .eq("locale", locale)
      .maybeSingle(),
    supabase
      .from("cities")
      .select("id, province_id, slug, name_en, name_fa, name_ps, created_at, updated_at")
      .eq("id", record.city_id)
      .maybeSingle(),
    supabase
      .from(imageTable)
      .select("storage_path, alt_en, alt_fa, alt_ps, display_order")
      .eq(foreignKey, record.id)
      .order("display_order"),
    kind === "hotel"
      ? supabase
          .from("reviews")
          .select("hotel_id, rating, title, body, created_at")
          .eq("hotel_id", record.id)
          .eq("is_visible", true)
          .order("created_at", { ascending: false })
          .limit(5)
      : Promise.resolve({ data: [], error: null }),
    kind === "hotel"
      ? supabase.from("hotel_amenities").select("amenity_id").eq("hotel_id", record.id)
      : Promise.resolve({ data: [], error: null }),
  ]);
  if (
    translationResult.error ||
    cityResult.error ||
    imagesResult.error ||
    reviewsResult.error ||
    amenitiesLinkResult.error
  )
    throw (
      translationResult.error ??
      cityResult.error ??
      imagesResult.error ??
      reviewsResult.error ??
      amenitiesLinkResult.error
    );
  if (!translationResult.data || !cityResult.data) return null;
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
  const images = await signedImages(imageBucket, imagesResult.data, locale);
  const reviews: CatalogReview[] = reviewsResult.data.map((review) => ({
    rating: review.rating,
    title: review.title,
    body: review.body,
    createdAt: review.created_at,
  }));
  const summary =
    kind === "hotel"
      ? reviewSummary(reviewsResult.data, record.id)
      : { reviewCount: 0, averageRating: null };
  const address =
    "address" in translationResult.data ? translationResult.data.address : null;
  return {
    id: record.id,
    kind,
    slug: record.slug,
    title: translationResult.data.title,
    summary: translationResult.data.summary,
    description: translationResult.data.description,
    category: translationResult.data.category,
    location: {
      city: localizedName(cityResult.data, locale),
      citySlug: cityResult.data.slug,
      province: localizedName(province, locale),
      provinceSlug: province.slug,
      latitude: record.latitude,
      longitude: record.longitude,
      address,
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
}
