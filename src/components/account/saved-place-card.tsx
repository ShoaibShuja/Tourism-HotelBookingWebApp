import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ResilientImage } from "@/components/ui/resilient-image";
import type { AppLocale } from "@/i18n/routing";
import type { SavedPlace } from "@/lib/account/repository";

export function SavedPlaceCard({
  locale,
  place,
  labels,
  compact = false,
}: {
  locale: AppLocale;
  place: SavedPlace;
  labels: { hotel: string; attraction: string; unavailable: string; view: string };
  compact?: boolean;
}) {
  const segment = place.kind === "hotel" ? "hotels" : "attractions";

  return (
    <article
      className={`bg-surface group relative overflow-hidden rounded-xl border ${compact ? "grid grid-cols-[6.5rem_minmax(0,1fr)]" : ""}`}
    >
      <div className={`relative ${compact ? "min-h-28" : "aspect-[4/3]"}`}>
        <ResilientImage
          alt={place.image?.alt ?? ""}
          fallbackTone={place.kind === "hotel" ? "green" : "sky"}
          key={place.image?.url ?? "fallback"}
          sizes={compact ? "104px" : "(max-width: 639px) 100vw, 50vw"}
          src={place.image?.url}
        />
      </div>
      <div className="min-w-0 p-4">
        <p className="text-secondary-foreground text-xs font-semibold tracking-wide uppercase">
          {place.kind === "hotel" ? labels.hotel : labels.attraction}
        </p>
        <h3 className="mt-1 font-semibold tracking-tight">
          <Link
            className="hover:text-primary transition-colors after:absolute after:inset-0"
            href={`/${locale}/${segment}/${place.slug}`}
          >
            {place.title ?? labels.unavailable}
          </Link>
        </h3>
        <span className="text-primary mt-3 inline-flex items-center gap-1 text-sm font-semibold">
          {labels.view}
          <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
        </span>
      </div>
    </article>
  );
}
