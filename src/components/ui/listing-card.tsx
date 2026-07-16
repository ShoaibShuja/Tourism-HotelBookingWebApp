import Link from "next/link";
import { MapPin } from "lucide-react";
import type { Listing } from "@/lib/fixtures/discovery";
import type { AppLocale } from "@/i18n/routing";
import { VisualMedia } from "@/components/ui/visual-media";

export function ListingCard({ listing, locale, labels }: { listing: Listing; locale: AppLocale; labels: { from: string; perNight: string; reviews: string } }) {
  const isHotel = listing.kind === "hotel";
  return <article className="group relative overflow-hidden rounded-lg border bg-surface transition-colors hover:border-accent">
    <VisualMedia alt={listing.title[locale]} className="aspect-[4/3]" tone={listing.imageTone} />
    <div className="grid gap-3 p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3"><div><p className="text-sm text-muted-foreground"><MapPin aria-hidden="true" className="me-1 inline size-4" />{listing.location[locale]}</p><h2 className="mt-1 text-xl font-semibold tracking-tight"><Link className="after:absolute after:inset-0" href={`/${locale}/${isHotel ? "hotels" : "attractions"}/${listing.slug}`}>{listing.title[locale]}</Link></h2></div><span aria-label={`${listing.rating} ${labels.reviews}`} className="shrink-0 rounded-sm bg-surface-muted px-2 py-1 text-sm font-medium">★ {listing.rating}</span></div>
      <p className="text-sm text-muted-foreground">{listing.summary[locale]}</p>
      <div className="flex items-end justify-between gap-3 border-t pt-3 text-sm"><span>{listing.category[locale]}</span>{listing.priceFrom ? <span className="text-end font-semibold text-primary"><span className="block text-xs font-normal text-muted-foreground">{labels.from}</span>AFN {listing.priceFrom.toLocaleString(locale)} <span className="font-normal text-muted-foreground">{labels.perNight}</span></span> : <span>{listing.reviews} {labels.reviews}</span>}</div>
    </div>
  </article>;
}
