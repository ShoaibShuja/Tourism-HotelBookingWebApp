import type { Metadata } from "next";
import Link from "next/link";
import { MapPin, Star } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { CatalogGallery } from "@/components/discovery/catalog-gallery";
import { MapEmbed } from "@/components/discovery/map-embed";
import { JsonLd } from "@/components/seo/json-ld";
import { formatAfn, formatDate, formatNumber } from "@/lib/format";
import { getCatalogDetail } from "@/lib/catalog/repository";
import { localizedMetadata } from "@/lib/seo";
import type { AppLocale } from "@/i18n/routing";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ locale: AppLocale; slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const hotel = await getCatalogDetail("hotel", locale, slug);
  if (!hotel) return {};
  return localizedMetadata(locale, `/hotels/${hotel.slug}`, hotel.title, hotel.summary);
}

export default async function HotelDetailPage({ params }: PageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const [hotel, t, discovery, common] = await Promise.all([getCatalogDetail("hotel", locale, slug), getTranslations("Detail"), getTranslations("Discovery"), getTranslations("Common")]);
  if (!hotel) notFound();
  return <><JsonLd data={{ "@context": "https://schema.org", "@type": "Hotel", name: hotel.title, description: hotel.summary, address: { "@type": "PostalAddress", addressLocality: hotel.location.city, addressRegion: hotel.location.province, addressCountry: "AF" }, ...(hotel.location.latitude === null ? {} : { geo: { "@type": "GeoCoordinates", latitude: hotel.location.latitude, longitude: hotel.location.longitude } }) }} /><section className="shell section-space"><nav aria-label={common("breadcrumb")} className="mb-6 text-sm text-muted-foreground"><Link href={`/${locale}/hotels`}>{common("back")}</Link></nav><div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]"><div><CatalogGallery images={hotel.images} title={hotel.title} /><div className="mt-8"><p className="eyebrow">{hotel.category}</p><h1 className="mt-2 text-4xl font-semibold tracking-tight">{hotel.title}</h1><div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-muted-foreground"><span><MapPin aria-hidden="true" className="me-1 inline size-4" />{hotel.location.city}, {hotel.location.province}</span>{hotel.averageRating !== null ? <span><Star aria-hidden="true" className="me-1 inline size-4 fill-primary text-primary" />{formatNumber(hotel.averageRating, locale)} · {formatNumber(hotel.reviewCount, locale)} {common("reviews")}</span> : <span>{discovery("noReviews")}</span>}</div><section className="mt-8"><h2 className="text-2xl font-semibold">{t("overview")}</h2><p className="mt-3 prose-width text-muted-foreground">{hotel.description}</p></section>{hotel.amenities.length ? <section className="mt-8"><h2 className="text-2xl font-semibold">{t("amenities")}</h2><ul className="mt-3 grid gap-2 sm:grid-cols-2">{hotel.amenities.map((amenity) => <li className="rounded-md border bg-surface px-3 py-2" key={amenity}>✓ {amenity}</li>)}</ul></section> : null}<section className="mt-8 rounded-lg border bg-surface-muted p-5"><h2 className="text-xl font-semibold">{t("location")}</h2>{hotel.location.address ? <p className="mt-2 text-sm text-muted-foreground">{hotel.location.address}</p> : null}<div className="mt-3"><MapEmbed latitude={hotel.location.latitude} longitude={hotel.location.longitude} title={`${hotel.title} ${common("map")}`} unavailableLabel={discovery("mapUnavailable")} /></div></section>{hotel.reviews.length ? <section className="mt-8"><h2 className="text-2xl font-semibold">{t("reviewSummary")}</h2><div className="mt-3 grid gap-3">{hotel.reviews.map((review) => <article className="rounded-md border bg-surface p-4" key={`${review.createdAt}-${review.rating}`}><p className="font-medium">★ {formatNumber(review.rating, locale)} <span className="ms-2 text-sm font-normal text-muted-foreground">{formatDate(review.createdAt, locale)}</span></p>{review.title ? <h3 className="mt-2 font-semibold">{review.title}</h3> : null}{review.body ? <p className="mt-1 text-sm text-muted-foreground">{review.body}</p> : null}</article>)}</div></section> : null}</div></div><aside className="h-fit rounded-lg border bg-surface p-5 lg:sticky lg:top-24"><p className="text-sm text-muted-foreground">{common("from")}</p><p className="mt-1 text-3xl font-semibold text-primary">{formatAfn(hotel.priceFrom ?? 0, locale)} <span className="text-sm font-normal text-muted-foreground">{common("perNight")}</span></p><h2 className="mt-6 text-xl font-semibold">{t("availability")}</h2><p className="mt-2 text-sm text-muted-foreground">{t("availabilityText")}</p><Link className="mt-4 block rounded-md bg-primary px-4 py-3 text-center font-semibold text-primary-foreground hover:bg-primary-hover" href={`/${locale}/auth/sign-in?next=/${locale}/hotels/${hotel.slug}`}>{t("request")}</Link><p className="mt-3 text-xs text-muted-foreground">{t("payAtProperty")}</p></aside></div></section></>;
}
