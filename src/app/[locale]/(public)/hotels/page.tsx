import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CatalogFilters } from "@/components/discovery/catalog-filters";
import { EmptyState } from "@/components/ui/empty-state";
import { ListingCard } from "@/components/ui/listing-card";
import { catalogHref, parseCatalogFilters } from "@/lib/catalog/params";
import { getCatalogPage } from "@/lib/catalog/repository";
import { localizedMetadata } from "@/lib/seo";
import type { AppLocale } from "@/i18n/routing";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ locale: AppLocale }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Discovery" });
  return localizedMetadata(locale, "/hotels", t("hotelsTitle"), t("hotelsIntro"));
}

export default async function HotelsPage({ params, searchParams }: PageProps) {
  const [{ locale }, rawSearchParams] = await Promise.all([params, searchParams]);
  setRequestLocale(locale);
  const filters = parseCatalogFilters(rawSearchParams);
  const [t, common, catalog, stay] = await Promise.all([
    getTranslations("Discovery"),
    getTranslations("Common"),
    getCatalogPage({ kind: "hotel", locale, filters }),
    getTranslations("HotelStay"),
  ]);
  const pathname = `/${locale}/hotels`;
  if (filters.page > Math.max(1, catalog.pageCount))
    redirect(catalogHref(pathname, filters, { page: Math.max(1, catalog.pageCount) }));
  const labels = {
    from: common("from"),
    perNight: common("perNight"),
    reviews: common("reviews"),
    noReviews: t("noReviews"),
  };
  return (
    <section className="shell pt-6 pb-16 sm:pt-10">
      <div className="bg-surface-muted rounded-2xl px-5 py-7 sm:px-9 sm:py-10">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          {t("hotelsTitle")}
        </h1>
        <p className="prose-width text-muted-foreground mt-3">{t("hotelsIntro")}</p>
      </div>
      <section aria-label={stay("searchHotels")} className="mt-5">
        <CatalogFilters
          key={catalogHref(pathname, filters)}
          filters={filters}
          kind="hotel"
          labels={{
            search: t("search"),
            searchPlaceholder: t("searchHotelsPlaceholder"),
            province: t("province"),
            allProvinces: t("allProvinces"),
            city: t("city"),
            allCities: t("allCities"),
            priceAndRating: stay("priceAndRating"),
            minPrice: t("minPrice"),
            maxPrice: t("maxPrice"),
            stars: t("stars"),
            anyRating: t("anyRating"),
            category: t("category"),
            allCategories: t("allCategories"),
            apply: t("applyFilters"),
            clear: common("clearFilters"),
          }}
          locale={locale}
          options={catalog.options}
          pathname={pathname}
        />
      </section>
      <p aria-live="polite" className="text-muted-foreground mt-7 text-sm font-medium">
        {t("results", { count: catalog.total })}
      </p>
      {catalog.items.length ? (
        <div className="mt-4 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {catalog.items.map((listing) => (
            <ListingCard
              key={listing.id}
              directoryRating={
                listing.starRating
                  ? stay("propertyRating", { rating: listing.starRating })
                  : undefined
              }
              imageNote={
                listing.image?.illustrative ? stay("illustrativePhoto") : undefined
              }
              labels={labels}
              listing={listing}
              locale={locale}
            />
          ))}
        </div>
      ) : (
        <div className="mt-4">
          <EmptyState
            action={
              <Link
                className="bg-primary text-primary-foreground rounded-md px-4 py-2 font-semibold"
                href={pathname}
              >
                {common("clearFilters")}
              </Link>
            }
            description={t("emptyDescription")}
            title={t("emptyTitle")}
          />
        </div>
      )}
      {catalog.pageCount > 1 ? (
        <nav
          aria-label={t("pagination")}
          className="mt-8 flex items-center justify-between gap-4"
        >
          <Link
            aria-disabled={filters.page === 1}
            tabIndex={filters.page === 1 ? -1 : undefined}
            className="rounded-md border px-4 py-2 aria-disabled:pointer-events-none aria-disabled:opacity-50"
            href={catalogHref(pathname, filters, { page: Math.max(1, filters.page - 1) })}
          >
            {t("previousPage")}
          </Link>
          <span className="text-muted-foreground text-sm">
            {t("page", { current: filters.page, total: catalog.pageCount })}
          </span>
          <Link
            aria-disabled={filters.page >= catalog.pageCount}
            tabIndex={filters.page >= catalog.pageCount ? -1 : undefined}
            className="rounded-md border px-4 py-2 aria-disabled:pointer-events-none aria-disabled:opacity-50"
            href={catalogHref(pathname, filters, {
              page: Math.min(catalog.pageCount, filters.page + 1),
            })}
          >
            {t("nextPage")}
          </Link>
        </nav>
      ) : null}
    </section>
  );
}
