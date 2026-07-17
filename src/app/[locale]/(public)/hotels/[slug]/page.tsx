import type { Metadata } from "next";
import Link from "next/link";
import { MapPin, Star } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { AvailabilityCalendar } from "@/components/booking/availability-calendar";
import { BookingRequestForm } from "@/components/booking/booking-request-form";
import { CatalogGallery } from "@/components/discovery/catalog-gallery";
import { MapEmbed } from "@/components/discovery/map-embed";
import { JsonLd } from "@/components/seo/json-ld";
import { kabulToday, monthWindow } from "@/lib/booking/dates";
import { formatAfn, formatDate, formatNumber } from "@/lib/format";
import { getCatalogDetail, getHotelUnavailableRanges } from "@/lib/catalog/repository";
import { localizedMetadata } from "@/lib/seo";
import { createClient } from "@/lib/supabase/server";
import type { AppLocale } from "@/i18n/routing";

export const dynamic = "force-dynamic";
type PageProps = { params: Promise<{ locale: AppLocale; slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const hotel = await getCatalogDetail("hotel", locale, slug);
  return hotel
    ? localizedMetadata(locale, `/hotels/${hotel.slug}`, hotel.title, hotel.summary)
    : {};
}

export default async function HotelDetailPage({ params }: PageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const [hotel, t, discovery, common] = await Promise.all([
    getCatalogDetail("hotel", locale, slug),
    getTranslations("Detail"),
    getTranslations("Discovery"),
    getTranslations("Common"),
  ]);
  if (!hotel) notFound();
  const today = kabulToday();
  const window = monthWindow(today);
  const [unavailable, supabase] = await Promise.all([
    getHotelUnavailableRanges(hotel.id, window.start, window.end),
    createClient(),
  ]);
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const profile = user
    ? await supabase
        .from("profiles")
        .select("display_name, preferred_locale")
        .eq("id", user.id)
        .maybeSingle()
    : { data: null };
  const requestHref = `/${locale}/auth/sign-in?next=/${locale}/hotels/${hotel.slug}`;
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Hotel",
          name: hotel.title,
          description: hotel.summary,
        }}
      />
      <section className="shell section-space">
        <nav
          aria-label={common("breadcrumb")}
          className="text-muted-foreground mb-6 text-sm"
        >
          <Link href={`/${locale}/hotels`}>{common("back")}</Link>
        </nav>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div>
            <CatalogGallery images={hotel.images} title={hotel.title} />
            <div className="mt-8">
              <p className="eyebrow">{hotel.category}</p>
              <h1 className="mt-2 text-4xl font-semibold tracking-tight">
                {hotel.title}
              </h1>
              <div className="text-muted-foreground mt-3 flex flex-wrap gap-x-5 gap-y-2">
                <span>
                  <MapPin aria-hidden="true" className="me-1 inline size-4" />
                  {hotel.location.city}, {hotel.location.province}
                </span>
                {hotel.averageRating !== null ? (
                  <span>
                    <Star
                      aria-hidden="true"
                      className="fill-primary text-primary me-1 inline size-4"
                    />
                    {formatNumber(hotel.averageRating, locale)} ·{" "}
                    {formatNumber(hotel.reviewCount, locale)} {common("reviews")}
                  </span>
                ) : (
                  <span>{discovery("noReviews")}</span>
                )}
              </div>
              <section className="mt-8">
                <h2 className="text-2xl font-semibold">{t("overview")}</h2>
                <p className="prose-width text-muted-foreground mt-3">
                  {hotel.description}
                </p>
              </section>
              {hotel.amenities.length ? (
                <section className="mt-8">
                  <h2 className="text-2xl font-semibold">{t("amenities")}</h2>
                  <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                    {hotel.amenities.map((amenity) => (
                      <li
                        className="bg-surface rounded-md border px-3 py-2"
                        key={amenity}
                      >
                        ✓ {amenity}
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}
              <section className="bg-surface-muted mt-8 rounded-lg border p-5">
                <h2 className="text-xl font-semibold">{t("location")}</h2>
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
                    locale={locale}
                    longitude={hotel.location.longitude}
                    title={`${hotel.title} ${common("map")}`}
                    unavailableLabel={discovery("mapUnavailable")}
                  />
                </div>
              </section>
              {hotel.reviews.length ? (
                <section className="mt-8">
                  <h2 className="text-2xl font-semibold">{t("reviewSummary")}</h2>
                  <div className="mt-3 grid gap-3">
                    {hotel.reviews.map((review) => (
                      <article
                        className="bg-surface rounded-md border p-4"
                        key={`${review.createdAt}-${review.rating}`}
                      >
                        <p className="font-medium">
                          ★ {formatNumber(review.rating, locale)}{" "}
                          <span className="text-muted-foreground ms-2 text-sm font-normal">
                            {formatDate(review.createdAt, locale)}
                          </span>
                        </p>
                        {review.title ? (
                          <h3 className="mt-2 font-semibold">{review.title}</h3>
                        ) : null}
                        {review.body ? (
                          <p className="text-muted-foreground mt-1 text-sm">
                            {review.body}
                          </p>
                        ) : null}
                      </article>
                    ))}
                  </div>
                </section>
              ) : null}
            </div>
          </div>
          <aside className="bg-surface h-fit rounded-lg border p-5 lg:sticky lg:top-24">
            <p className="text-muted-foreground text-sm">{common("from")}</p>
            <p className="text-primary mt-1 text-3xl font-semibold">
              {formatAfn(hotel.priceFrom ?? 0, locale)}{" "}
              <span className="text-muted-foreground text-sm font-normal">
                {common("perNight")}
              </span>
            </p>
            <h2 className="mt-6 text-xl font-semibold">{t("availability")}</h2>
            <p className="text-muted-foreground mt-2 text-sm">{t("availabilityText")}</p>
            <div className="mt-4">
              <AvailabilityCalendar
                labels={{
                  calendar: t("availability"),
                  available: t("available"),
                  unavailable: t("unavailable"),
                  past: t("past"),
                }}
                start={window.start}
                unavailable={unavailable}
              />
            </div>
            {user && hotel.maxGuests ? (
              <BookingRequestForm
                defaults={{
                  name: profile.data?.display_name ?? "",
                  email: user.email ?? "",
                }}
                hotelId={hotel.id}
                locale={locale}
                unavailable={unavailable}
                labels={{
                  checkIn: t("checkIn"),
                  checkOut: t("checkOut"),
                  guests: t("guests"),
                  guestName: t("guestName"),
                  email: t("contactEmail"),
                  phone: t("contactPhone"),
                  submit: t("request"),
                  pending: t("submitting"),
                  success: t("requestSuccess"),
                  payAtProperty: t("payAtProperty"),
                  invalid: t("invalidRequest"),
                  unavailable: t("datesUnavailable"),
                  failed: t("requestFailed"),
                  past: t("past"),
                }}
                maxGuests={hotel.maxGuests}
                today={today}
              />
            ) : (
              <Link
                className="bg-primary text-primary-foreground hover:bg-primary-hover mt-4 block rounded-md px-4 py-3 text-center font-semibold"
                href={requestHref}
              >
                {t("request")}
              </Link>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}
