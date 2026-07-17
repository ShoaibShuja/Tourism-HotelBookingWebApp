import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ListingCard } from "@/components/ui/listing-card";
import { getCatalogPage } from "@/lib/catalog/repository";

export const dynamic = "force-dynamic";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: "en" | "fa" | "ps" }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, common, discovery, hotels, attractions] = await Promise.all([
    getTranslations("Home"),
    getTranslations("Common"),
    getTranslations("Discovery"),
    getCatalogPage({ kind: "hotel", locale, filters: { page: 1 } }),
    getCatalogPage({ kind: "attraction", locale, filters: { page: 1 } }),
  ]);
  const cardLabels = {
    from: common("from"),
    perNight: common("perNight"),
    reviews: common("reviews"),
    noReviews: discovery("noReviews"),
  };
  return (
    <>
      <section className="bg-surface-muted border-b">
        <div className="shell grid gap-8 py-14 lg:grid-cols-[1.15fr_.85fr] lg:py-20">
          <div className="prose-width">
            <p className="eyebrow">{t("eyebrow")}</p>
            <h1 className="text-foreground mt-4 text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
              {t("title")}
            </h1>
            <p className="text-muted-foreground mt-5 text-lg">{t("description")}</p>
          </div>
          <form
            action={`/${locale}/hotels`}
            className="bg-surface self-end rounded-lg border p-4"
          >
            <label className="text-sm font-semibold" htmlFor="home-search">
              {t("searchLabel")}
            </label>
            <div className="mt-2 flex gap-2">
              <div className="relative flex-1">
                <Search
                  aria-hidden="true"
                  className="text-muted-foreground absolute start-3 top-1/2 size-5 -translate-y-1/2"
                />
                <input
                  className="bg-background min-h-11 w-full rounded-md border py-2 pe-3 ps-10"
                  id="home-search"
                  name="q"
                  placeholder={t("destinationPlaceholder")}
                />
              </div>
              <button
                className="bg-primary text-primary-foreground hover:bg-primary-hover min-h-11 rounded-md px-4 font-semibold"
                type="submit"
              >
                {t("search")}
              </button>
            </div>
          </form>
        </div>
      </section>
      <section className="bg-surface border-y">
        <div className="shell section-space">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-3xl font-semibold tracking-tight">
              {t("selectedHotels")}
            </h2>
            <Link
              className="text-primary inline-flex items-center gap-1 text-sm font-semibold"
              href={`/${locale}/hotels`}
            >
              {t("viewAllHotels")}
              <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
            </Link>
          </div>
          <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {hotels.items.map((listing) => (
              <ListingCard
                key={listing.id}
                labels={cardLabels}
                listing={listing}
                locale={locale}
              />
            ))}
          </div>
        </div>
      </section>
      <section className="shell section-space">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-3xl font-semibold tracking-tight">
            {t("selectedAttractions")}
          </h2>
          <Link
            className="text-primary inline-flex items-center gap-1 text-sm font-semibold"
            href={`/${locale}/attractions`}
          >
            {t("viewAllAttractions")}
            <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
          </Link>
        </div>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {attractions.items.map((listing) => (
            <ListingCard
              key={listing.id}
              labels={cardLabels}
              listing={listing}
              locale={locale}
            />
          ))}
        </div>
      </section>
      <section className="bg-surface-muted border-t">
        <div className="shell section-space">
          <h2 className="text-3xl font-semibold tracking-tight">{t("howItWorks")}</h2>
          <ol className="mt-6 grid gap-4 md:grid-cols-3">
            {[
              [t("stepOne"), t("stepOneText")],
              [t("stepTwo"), t("stepTwoText")],
              [t("stepThree"), t("stepThreeText")],
            ].map(([title, text], index) => (
              <li className="bg-surface rounded-lg border p-5" key={title}>
                <span className="text-primary text-sm font-semibold">0{index + 1}</span>
                <h3 className="mt-3 text-xl font-semibold">{title}</h3>
                <p className="text-muted-foreground mt-2">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
