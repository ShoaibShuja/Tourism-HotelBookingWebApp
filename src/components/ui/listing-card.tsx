import Link from "next/link";
import { MapPin, Star } from "lucide-react";
import { ResilientImage } from "@/components/ui/resilient-image";
import type { AppLocale } from "@/i18n/routing";
import type { CatalogCard } from "@/lib/catalog/types";
import { formatAfn, formatNumber } from "@/lib/format";

export function ListingCard({
  listing,
  locale,
  labels,
  headingLevel = 2,
  directoryRating,
  imageNote,
}: {
  listing: CatalogCard;
  locale: AppLocale;
  labels: { from: string; perNight: string; reviews: string; noReviews: string };
  headingLevel?: 2 | 3;
  directoryRating?: string;
  imageNote?: string;
}) {
  const isHotel = listing.kind === "hotel";
  const Heading = headingLevel === 3 ? "h3" : "h2";

  return (
    <article className="bg-surface hover:border-accent group relative flex h-full flex-col overflow-hidden rounded-xl border transition-colors">
      <div
        className={`bg-surface-muted relative overflow-hidden ${isHotel && !directoryRating ? "aspect-[4/3]" : "aspect-[3/2]"}`}
      >
        <ResilientImage
          alt={listing.image?.alt ?? ""}
          className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          fallbackTone={isHotel ? "green" : "sky"}
          key={listing.image?.url ?? "fallback"}
          sizes="(max-width: 767px) calc(100vw - 2rem), (max-width: 1279px) 50vw, 33vw"
          src={listing.image?.url}
        />
        {imageNote ? (
          <span className="bg-surface text-muted-foreground absolute end-2 bottom-2 rounded-md px-2 py-1 text-xs">
            {imageNote}
          </span>
        ) : null}
        {directoryRating ? (
          <span className="bg-surface text-foreground absolute start-3 top-3 rounded-md px-2 py-1 text-xs font-semibold">
            {directoryRating}
          </span>
        ) : null}
      </div>
      <div className="grid flex-1 gap-3 p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-muted-foreground text-sm">
              <MapPin aria-hidden="true" className="me-1 inline size-4" />
              {listing.location.city}, {listing.location.province}
            </p>
            <Heading className="mt-1 text-xl font-semibold tracking-tight">
              <Link
                className="hover:text-primary transition-colors after:absolute after:inset-0"
                href={`/${locale}/${isHotel ? "hotels" : "attractions"}/${listing.slug}`}
              >
                {listing.title}
              </Link>
            </Heading>
          </div>
          {listing.averageRating !== null ? (
            <span
              aria-label={`${formatNumber(listing.averageRating, locale)} ${labels.reviews}`}
              className="bg-surface-muted shrink-0 rounded-sm px-2 py-1 text-sm font-medium"
            >
              <Star aria-hidden="true" className="me-1 inline size-3.5 fill-current" />
              {formatNumber(listing.averageRating, locale)}
            </span>
          ) : null}
        </div>
        <p className="text-muted-foreground text-sm">{listing.summary}</p>
        <div className="mt-auto flex items-end justify-between gap-3 border-t pt-3 text-sm">
          <span>{listing.category}</span>
          {listing.priceFrom !== null ? (
            <span className="text-primary text-end font-semibold">
              <span className="text-muted-foreground block text-xs font-normal">
                {labels.from}
              </span>
              {formatAfn(listing.priceFrom, locale)}{" "}
              <span className="text-muted-foreground font-normal">{labels.perNight}</span>
            </span>
          ) : (
            <span>
              {listing.reviewCount
                ? `${formatNumber(listing.reviewCount, locale)} ${labels.reviews}`
                : labels.noReviews}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
