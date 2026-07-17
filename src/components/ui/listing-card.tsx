import Link from "next/link";
import { MapPin } from "lucide-react";
import type { AppLocale } from "@/i18n/routing";
import type { CatalogCard } from "@/lib/catalog/types";
import { formatAfn, formatNumber } from "@/lib/format";
import { VisualMedia } from "@/components/ui/visual-media";
import Image from "next/image";

export function ListingCard({
  listing,
  locale,
  labels,
}: {
  listing: CatalogCard;
  locale: AppLocale;
  labels: { from: string; perNight: string; reviews: string; noReviews: string };
}) {
  const isHotel = listing.kind === "hotel";
  return (
    <article className="bg-surface hover:border-accent group relative overflow-hidden rounded-lg border transition-colors">
      {listing.image?.url ? (
        <div className="relative aspect-[4/3]">
          <Image
            alt={listing.image.alt}
            className="object-cover"
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
            src={listing.image.url}
          />
        </div>
      ) : (
        <VisualMedia alt={listing.title} className="aspect-[4/3]" />
      )}
      <div className="grid gap-3 p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-muted-foreground text-sm">
              <MapPin aria-hidden="true" className="me-1 inline size-4" />
              {listing.location.city}, {listing.location.province}
            </p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight">
              <Link
                className="after:absolute after:inset-0"
                href={`/${locale}/${isHotel ? "hotels" : "attractions"}/${listing.slug}`}
              >
                {listing.title}
              </Link>
            </h2>
          </div>
          {listing.averageRating !== null ? (
            <span
              aria-label={`${formatNumber(listing.averageRating, locale)} ${labels.reviews}`}
              className="bg-surface-muted shrink-0 rounded-sm px-2 py-1 text-sm font-medium"
            >
              ★ {formatNumber(listing.averageRating, locale)}
            </span>
          ) : null}
        </div>
        <p className="text-muted-foreground text-sm">{listing.summary}</p>
        <div className="flex items-end justify-between gap-3 border-t pt-3 text-sm">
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
