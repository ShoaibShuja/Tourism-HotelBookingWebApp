import "server-only";

import type { AppLocale } from "@/i18n/routing";
import type { CatalogImage } from "@/lib/catalog/types";
import type { createClient } from "@/lib/supabase/server";

type Supabase = Awaited<ReturnType<typeof createClient>>;

export type ListingCoverRow = {
  listingId: string;
  storage_path: string;
  alt_en: string;
  alt_fa: string;
  alt_ps: string;
};

export async function signListingCovers(
  supabase: Supabase,
  bucket: "hotel-images" | "attraction-images",
  rows: ListingCoverRow[],
  locale: AppLocale,
): Promise<Map<string, CatalogImage>> {
  const firstCoverByListing = new Map<string, ListingCoverRow>();

  for (const row of rows) {
    if (!firstCoverByListing.has(row.listingId)) {
      firstCoverByListing.set(row.listingId, row);
    }
  }

  const covers = [...firstCoverByListing.values()];
  if (!covers.length) return new Map();

  const { data, error } = await supabase.storage.from(bucket).createSignedUrls(
    covers.map((cover) => cover.storage_path),
    3_600,
  );

  if (error) throw error;

  const signedUrlByPath = new Map(data.map((item) => [item.path, item.signedUrl]));

  return new Map(
    covers.map((cover) => [
      cover.listingId,
      {
        alt: cover[`alt_${locale}`],
        url: signedUrlByPath.get(cover.storage_path) ?? null,
      },
    ]),
  );
}
