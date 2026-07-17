import type { Metadata } from "next";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { CatalogGallery } from "@/components/discovery/catalog-gallery";
import { MapEmbed } from "@/components/discovery/map-embed";
import { getCatalogDetail } from "@/lib/catalog/repository";
import { localizedMetadata } from "@/lib/seo";
import type { AppLocale } from "@/i18n/routing";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ locale: AppLocale; slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const attraction = await getCatalogDetail("attraction", locale, slug);
  if (!attraction) return {};
  return localizedMetadata(
    locale,
    `/attractions/${attraction.slug}`,
    attraction.title,
    attraction.summary,
  );
}

export default async function AttractionDetailPage({ params }: PageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const [attraction, t, discovery, common] = await Promise.all([
    getCatalogDetail("attraction", locale, slug),
    getTranslations("Detail"),
    getTranslations("Discovery"),
    getTranslations("Common"),
  ]);
  if (!attraction) notFound();
  return (
    <section className="shell section-space">
      <nav
        aria-label={common("breadcrumb")}
        className="text-muted-foreground mb-6 text-sm"
      >
        <Link href={`/${locale}/attractions`}>{common("back")}</Link>
      </nav>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div>
          <CatalogGallery images={attraction.images} title={attraction.title} />
          <p className="eyebrow mt-8">{attraction.category}</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">
            {attraction.title}
          </h1>
          <p className="text-muted-foreground mt-3">
            <MapPin aria-hidden="true" className="me-1 inline size-4" />
            {attraction.location.city}, {attraction.location.province}
          </p>
          <section className="mt-8">
            <h2 className="text-2xl font-semibold">{t("overview")}</h2>
            <p className="prose-width text-muted-foreground mt-3">
              {attraction.description}
            </p>
          </section>
          <section className="bg-surface-muted mt-8 rounded-lg border p-5">
            <h2 className="text-xl font-semibold">{t("location")}</h2>
            {attraction.location.address ? (
              <p className="text-muted-foreground mt-2 text-sm">
                {attraction.location.address}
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
                latitude={attraction.location.latitude}
                locale={locale}
                longitude={attraction.location.longitude}
                title={`${attraction.title} ${common("map")}`}
                unavailableLabel={discovery("mapUnavailable")}
              />
            </div>
          </section>
        </div>
        <aside className="bg-surface h-fit rounded-lg border p-5 lg:sticky lg:top-24">
          <h2 className="text-xl font-semibold">{discovery("planVisit")}</h2>
          <p className="text-muted-foreground mt-2 text-sm">
            {discovery("attractionInfo")}
          </p>
          <Link
            className="bg-primary text-primary-foreground mt-6 block rounded-md px-4 py-3 text-center font-semibold"
            href={`/${locale}/hotels?city=${attraction.location.citySlug}`}
          >
            {t("nearbyStay")}
          </Link>
        </aside>
      </div>
    </section>
  );
}
