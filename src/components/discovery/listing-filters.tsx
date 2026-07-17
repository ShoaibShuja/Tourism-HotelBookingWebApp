"use client";

import { useMemo, useState } from "react";
import { Filter, Search } from "lucide-react";
import type { AppLocale } from "@/i18n/routing";
import type { Listing } from "@/lib/fixtures/discovery";
import { ListingCard } from "@/components/ui/listing-card";
import { EmptyState } from "@/components/ui/empty-state";

export function ListingFilters({
  listings,
  locale,
  labels,
}: {
  listings: Listing[];
  locale: AppLocale;
  labels: Record<string, string>;
}) {
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");
  const locations = useMemo(
    () => [...new Set(listings.map((item) => item.location[locale]))],
    [listings, locale],
  );
  const filtered = listings.filter(
    (item) =>
      (!location || item.location[locale] === location) &&
      `${item.title[locale]} ${item.summary[locale]}`
        .toLocaleLowerCase()
        .includes(query.toLocaleLowerCase()),
  );
  return (
    <>
      <form
        className="bg-surface grid gap-3 rounded-lg border p-4 sm:grid-cols-[1fr_auto_auto]"
        onSubmit={(event) => event.preventDefault()}
      >
        <label className="relative">
          <span className="sr-only">{labels.search}</span>
          <Search
            aria-hidden="true"
            className="text-muted-foreground absolute start-3 top-1/2 size-5 -translate-y-1/2"
          />
          <input
            className="bg-background min-h-11 w-full rounded-md border py-2 ps-10 pe-3"
            onChange={(event) => setQuery(event.target.value)}
            placeholder={labels.search}
            type="search"
            value={query}
          />
        </label>
        <label className="relative">
          <span className="sr-only">{labels.location}</span>
          <Filter
            aria-hidden="true"
            className="text-muted-foreground pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2"
          />
          <select
            className="bg-background min-h-11 w-full appearance-none rounded-md border py-2 ps-9 pe-8"
            onChange={(event) => setLocation(event.target.value)}
            value={location}
          >
            <option value="">{labels.allLocations}</option>
            {locations.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <button
          className="hover:bg-surface-muted min-h-11 rounded-md border px-4 font-medium"
          onClick={() => {
            setQuery("");
            setLocation("");
          }}
          type="button"
        >
          {labels.clearFilters}
        </button>
      </form>
      <p aria-live="polite" className="text-muted-foreground mt-5 text-sm">
        {filtered.length} {labels.results}
      </p>
      {filtered.length ? (
        <div className="mt-4 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((listing) => (
            <ListingCard
              key={listing.id}
              labels={{
                from: labels.from,
                perNight: labels.perNight,
                reviews: labels.reviews,
                noReviews: labels.noReviews,
              }}
              listing={{
                id: listing.id,
                kind: listing.kind,
                slug: listing.slug,
                title: listing.title[locale],
                summary: listing.summary[locale],
                category: listing.category[locale],
                location: {
                  city: listing.location[locale],
                  citySlug: "",
                  province: "",
                  provinceSlug: "",
                  latitude: null,
                  longitude: null,
                  address: null,
                },
                image: null,
                priceFrom: listing.priceFrom ?? null,
                starRating: listing.kind === "hotel" ? listing.rating : null,
                reviewCount: listing.reviews,
                averageRating: listing.rating,
              }}
              locale={locale}
            />
          ))}
        </div>
      ) : (
        <div className="mt-4">
          <EmptyState
            action={
              <button
                className="bg-primary text-primary-foreground rounded-md px-4 py-2 font-semibold"
                onClick={() => {
                  setQuery("");
                  setLocation("");
                }}
                type="button"
              >
                {labels.clearFilters}
              </button>
            }
            description={labels.emptyDescription}
            title={labels.emptyTitle}
          />
        </div>
      )}
    </>
  );
}
