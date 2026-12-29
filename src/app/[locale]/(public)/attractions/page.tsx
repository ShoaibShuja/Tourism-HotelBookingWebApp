import type { Metadata } from "next";
import Link from "next/link";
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
  return localizedMetadata(
    locale,
    "/attractions",
    t("attractionsTitle"),
    t("attractionsIntro"),
  );
}

export default async function AttractionsPage({ params, searchParams }: PageProps) {
  const [{ locale }, rawSearchParams] = await Promise.all([params, searchParams]);
  setRequestLocale(locale);
  const filters = parseCatalogFilters(rawSearchParams);
  const [t, common, catalog] = await Promise.all([
    getTranslations("Discovery"),
    getTranslations("Common"),
    getCatalogPage({ kind: "attraction", locale, filters }),
  ]);
  const pathname = `/${locale}/attractions`;
  return (
    <section className="shell section-space">
      <p className="eyebrow">{t("browseLabel")}</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight">
        {t("attractionsTitle")}
      </h1>
      <p className="prose-width text-muted-foreground mt-3 text-lg">
        {t("attractionsIntro")}
      </p>
      <div className="mt-8">
        <CatalogFilters
          key={catalogHref(pathname, filters)}
          filters={filters}
          kind="attraction"
          labels={{
            search: t("search"),
            searchPlaceholder: t("searchAttractionsPlaceholder"),
            province: t("province"),
            allProvinces: t("allProvinces"),
            city: t("city"),
            allCities: t("allCities"),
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
      </div>
      <p aria-live="polite" className="text-muted-foreground mt-5 text-sm">
        {t("results", { count: catalog.total })}
      </p>
      {catalog.items.length ? (
        <div className="mt-4 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {catalog.items.map((listing) => (
            <ListingCard
              key={listing.id}
              labels={{
                from: common("from"),
                perNight: common("perNight"),
                reviews: common("reviews"),
                noReviews: t("noReviews"),
              }}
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
            description={t("emptyAttractionsDescription")}
            title={t("emptyAttractionsTitle")}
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
