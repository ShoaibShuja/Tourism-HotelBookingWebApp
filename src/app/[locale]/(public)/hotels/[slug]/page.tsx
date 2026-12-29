import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Check, MapPin, Star, UsersRound } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { BookingRequestForm } from "@/components/booking/booking-request-form";
import { CatalogGallery } from "@/components/discovery/catalog-gallery";
import { MapEmbed } from "@/components/discovery/map-embed";
import { JsonLd } from "@/components/seo/json-ld";
import { FavoriteButton } from "@/components/trust/favorite-button";
import { requireAdministrator } from "@/lib/auth/require-user";
import { addDays, kabulToday } from "@/lib/booking/dates";
import { staySelectionSchema } from "@/lib/booking/schema";
import { formatAfn, formatDate, formatNumber } from "@/lib/format";
import { getCatalogDetail, getHotelUnavailableRanges } from "@/lib/catalog/repository";
import { localizedMetadata } from "@/lib/seo";
import { createClient } from "@/lib/supabase/server";
import type { AppLocale } from "@/i18n/routing";

export const dynamic = "force-dynamic";
type PageProps = {
  params: Promise<{ locale: AppLocale; slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({
  params,
  searchParams,
}: PageProps): Promise<Metadata> {
  const [{ locale, slug }, query] = await Promise.all([params, searchParams]);
  if (query.preview === "1") return { robots: { index: false, follow: false } };
  const hotel = await getCatalogDetail("hotel", locale, slug);
  return hotel
    ? localizedMetadata(locale, `/hotels/${hotel.slug}`, hotel.title, hotel.summary)
    : {};
}

export default async function HotelDetailPage({ params, searchParams }: PageProps) {
  const [{ locale, slug }, query] = await Promise.all([params, searchParams]);
  setRequestLocale(locale);
  const preview = query.preview === "1" ? await requireAdministrator(locale) : null;
  const [hotel, t, stayT, discovery, common] = await Promise.all([
    preview
      ? getCatalogDetail("hotel", locale, slug, preview.supabase)
      : getCatalogDetail("hotel", locale, slug),
    getTranslations("Detail"),
    getTranslations("HotelStay"),
    getTranslations("Discovery"),
    getTranslations("Common"),
  ]);
  if (!hotel) notFound();
  const today = kabulToday();
  const through = addDays(today, 366);
  const guests = Math.min(hotel.maxGuests ?? 1, 100);
  const selection = staySelectionSchema.safeParse(query);
  const initial =
    selection.success &&
    selection.data.checkIn >= today &&
    selection.data.guestCount <= guests
      ? selection.data
      : { checkIn: "", checkOut: "", guestCount: 1 };
  const pathname = `/${locale}/hotels/${hotel.slug}`;
  const cover = hotel.images[0];
  const supabase = preview?.supabase ?? (await createClient());
  const [unavailable, user] = preview
    ? [null, null]
    : await Promise.all([
        getHotelUnavailableRanges(hotel.id, today, through).catch(() => null),
        supabase.auth.getUser().then(({ data }) => data.user),
      ]);
  const [profile, favorite] = user
    ? await Promise.all([
        supabase.from("profiles").select("display_name").eq("id", user.id).maybeSingle(),
        supabase
          .from("favorites")
          .select("id")
          .eq("user_id", user.id)
          .eq("hotel_id", hotel.id)
          .maybeSingle(),
      ])
    : [null, null];

  return (
    <div className="shell pt-6 pb-16 sm:pt-10">
      {!preview ? (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Hotel",
            name: hotel.title,
            description: hotel.summary,
          }}
        />
      ) : null}
      <nav aria-label={common("breadcrumb")} className="mb-5 text-sm">
        <Link
          className="text-primary underline underline-offset-4"
          href={preview ? `/${locale}/admin/hotels/${hotel.id}` : `/${locale}/hotels`}
        >
          {preview ? stayT("backToEditor") : discovery("hotelsTitle")}
        </Link>
      </nav>
      {preview ? (
        <p role="status" className="bg-surface-muted mb-5 rounded-md border p-3 text-sm">
          {stayT("preview")}
        </p>
      ) : null}
      <header className="mb-6 flex flex-wrap items-end justify-between gap-x-5 gap-y-3">
        <div className="min-w-0">
          <p className="text-primary text-sm font-semibold">{hotel.category}</p>
          <h1 className="mt-1 text-4xl font-semibold tracking-tight break-words sm:text-5xl">
            {hotel.title}
          </h1>
          <div className="text-muted-foreground mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            <a
              href="#location"
              className="inline-flex items-center gap-1.5 underline-offset-4 hover:underline"
            >
              <MapPin aria-hidden="true" className="size-4" />
              {hotel.location.city}, {hotel.location.province}
            </a>
            {hotel.averageRating !== null ? (
              <a className="inline-flex items-center gap-1.5" href="#reviews">
                <Star aria-hidden="true" className="text-primary size-4 fill-current" />
                {stayT("guestRating", {
                  rating: hotel.averageRating,
                  count: hotel.reviewCount,
                })}
              </a>
            ) : (
              <span>{discovery("noReviews")}</span>
            )}
          </div>
        </div>
        {!preview ? (
          <FavoriteButton
            kind="hotel"
            listingId={hotel.id}
            locale={locale}
            initialFavorite={Boolean(favorite?.data)}
            signedIn={Boolean(user)}
            returnPath={pathname}
            labels={{
              add: stayT("saveHotel"),
              remove: stayT("removeHotel"),
              signIn: stayT("signInToSave"),
              failed: stayT("favoriteFailed"),
            }}
          />
        ) : null}
      </header>
      <figure>
        <CatalogGallery
          images={hotel.images}
          title={hotel.title}
          moreLabel={stayT("morePhotos")}
          compact
        />
        {cover?.illustrative || cover?.credit ? (
          <figcaption className="text-muted-foreground mt-2 flex flex-wrap gap-x-2 text-sm">
            {cover.illustrative ? (
              <span>
                {stayT("illustrativePhoto")}
                {cover.credit ? ` · ${cover.alt}` : null}
              </span>
            ) : null}
            {cover.credit ? (
              <span>
                <a className="underline" href={cover.credit.sourceUrl}>
                  <bdi>{cover.credit.author}</bdi>
                </a>
                {cover.credit.license ? (
                  <>
                    {" · "}
                    <a className="underline" href={cover.credit.license.url}>
                      <bdi>{cover.credit.license.label}</bdi>
                    </a>
                  </>
                ) : null}
                {" · "}
                {stayT("photoResized")}
              </span>
            ) : null}
          </figcaption>
        ) : null}
      </figure>
      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(21rem,25rem)] lg:gap-12">
        {!preview && hotel.priceFrom !== null ? (
          <a
            href="#stay"
            className="bg-primary text-primary-foreground flex min-h-12 items-center justify-between gap-3 rounded-lg px-4 lg:hidden"
          >
            <span className="font-semibold">{stayT("planStay")}</span>
            <span>
              {formatAfn(hotel.priceFrom, locale)}{" "}
              <ArrowUpRight
                aria-hidden="true"
                className="inline size-4 rtl:-scale-x-100"
              />
            </span>
          </a>
        ) : null}
        <div className="min-w-0">
          <section className="border-b pb-6">
            <h2 className="text-2xl font-semibold">{t("overview")}</h2>
            <p className="prose-width text-muted-foreground mt-3 leading-relaxed">
              {hotel.description}
            </p>
            {hotel.maxGuests ? (
              <p className="mt-4 flex items-center gap-2 text-sm font-medium">
                <UsersRound aria-hidden="true" className="text-primary size-4" />
                {stayT("capacity", { count: hotel.maxGuests })}
              </p>
            ) : null}
          </section>
          <section className="border-b py-6">
            <h2 className="text-2xl font-semibold">{t("amenities")}</h2>
            {hotel.amenities.length ? (
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {hotel.amenities.map((amenity) => (
                  <li className="flex items-start gap-2 text-sm" key={amenity}>
                    <Check aria-hidden="true" className="text-primary size-4 shrink-0" />
                    {amenity}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground mt-3 text-sm">{stayT("noAmenities")}</p>
            )}
          </section>
          <section id="location" className="scroll-mt-24 border-b py-6">
            <h2 className="text-2xl font-semibold">{t("location")}</h2>
            {hotel.location.address ? (
              <p className="text-muted-foreground mt-2 text-sm">
                {hotel.location.address}
              </p>
            ) : null}
            <div className="mt-3">
              <MapEmbed
                labels={{
                  load: t("mapLoad"),
                  loading: t("mapLoading"),
                  failed: t("mapFailed"),
                  retry: common("retry"),
                  reset: t("mapReset"),
                  external: t("mapExternal"),
                  zoomIn: t("mapZoomIn"),
                  zoomOut: t("mapZoomOut"),
                  fullscreen: t("mapFullscreen"),
                  exitFullscreen: t("mapExitFullscreen"),
                  marker: t("mapMarker"),
                  cooperativeGesture: t("mapCooperativeGesture"),
                }}
                latitude={hotel.location.latitude}
                longitude={hotel.location.longitude}
                locale={locale}
                title={t("location")}
                unavailableLabel={discovery("mapUnavailable")}
              />
            </div>
          </section>
          <section id="reviews" className="scroll-mt-24 pt-6">
            <h2 className="text-2xl font-semibold">{t("reviewSummary")}</h2>
            {hotel.reviews.length ? (
              <div className="mt-2 divide-y">
                {hotel.reviews.map((review) => (
                  <article className="py-4" key={review.id}>
                    <p className="flex flex-wrap items-center gap-2 text-sm font-medium">
                      <Star
                        aria-hidden="true"
                        className="text-primary size-4 fill-current"
                      />
                      {formatNumber(review.rating, locale)}
                      <time
                        className="text-muted-foreground font-normal"
                        dateTime={review.createdAt}
                      >
                        {formatDate(review.createdAt, locale)}
                      </time>
                    </p>
                    {review.title ? (
                      <h3 className="mt-2 font-semibold">{review.title}</h3>
                    ) : null}
                    {review.body ? (
                      <p className="text-muted-foreground mt-1 text-sm break-words whitespace-pre-line">
                        {review.body}
                      </p>
                    ) : null}
                  </article>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground mt-3 text-sm">
                {discovery("noReviews")}
              </p>
            )}
          </section>
        </div>
        {!preview && hotel.priceFrom !== null ? (
          <aside>
            <BookingRequestForm
              hotelId={hotel.id}
              pathname={pathname}
              locale={locale}
              maxGuests={guests}
              price={hotel.priceFrom}
              today={today}
              through={through}
              unavailable={unavailable}
              initial={initial}
              contact={
                user
                  ? {
                      guestName: profile?.data?.display_name ?? "",
                      contactEmail: user.email ?? "",
                      contactPhone: "",
                    }
                  : null
              }
            />
          </aside>
        ) : null}
      </div>
    </div>
  );
}
