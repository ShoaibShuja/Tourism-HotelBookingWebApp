import Link from "next/link";
import {
  ArrowRight,
  Landmark,
  LibraryBig,
  MapPin,
  MountainSnow,
  Search,
} from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { HeroJourneyArtifact } from "@/components/home/hero-journey-artifact";
import { ListingCard } from "@/components/ui/listing-card";
import { getCatalogPage } from "@/lib/catalog/repository";
import heroImage from "../../../../public/images/home/afghanistan-highlands.webp";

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
  const featuredHotels = hotels.items.slice(0, 3);
  const featuredAttractions = attractions.items.slice(0, 4);
  const featuredProvinces = Array.from(
    new Map(
      attractions.items.map((item) => [
        item.location.provinceSlug,
        item.location.province,
      ]),
    ),
  ).slice(0, 4);
  const themes = [
    {
      title: t("culturalTitle"),
      description: t("culturalText"),
      icon: LibraryBig,
      className: "border-cultural/30 bg-cultural-soft text-cultural-foreground",
    },
    {
      title: t("historicalTitle"),
      description: t("historicalText"),
      icon: Landmark,
      className: "border-secondary/30 bg-secondary-soft text-secondary-foreground",
    },
    {
      title: t("naturalTitle"),
      description: t("naturalText"),
      icon: MountainSnow,
      className: "border-featured/35 bg-featured-soft text-featured-foreground",
    },
  ];

  return (
    <>
      <section className="bg-surface-muted border-b">
        <div className="shell grid items-center gap-10 py-10 lg:grid-cols-[1.05fr_.95fr] lg:py-16">
          <div className="prose-width">
            <p className="eyebrow">{t("eyebrow")}</p>
            <h1 className="display-title text-foreground mt-4 text-4xl leading-[1.08] font-semibold tracking-tight sm:text-5xl lg:text-6xl">
              {t("title")}
            </h1>
            <p className="text-muted-foreground mt-5 max-w-xl text-lg">
              {t("description")}
            </p>
            <form
              action={`/${locale}/hotels`}
              className="bg-surface mt-7 rounded-xl border p-4"
            >
              <label className="text-sm font-semibold" htmlFor="home-search">
                {t("searchLabel")}
              </label>
              <div className="mt-2 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
                <div className="relative min-w-0">
                  <Search
                    aria-hidden="true"
                    className="text-muted-foreground absolute start-3 top-1/2 size-5 -translate-y-1/2"
                  />
                  <input
                    className="bg-background min-h-11 w-full rounded-md border py-2 ps-10 pe-3"
                    id="home-search"
                    name="q"
                    placeholder={t("destinationPlaceholder")}
                  />
                </div>
                <button
                  className="bg-primary text-primary-foreground hover:bg-primary-hover min-h-11 rounded-md px-5 font-semibold transition-colors"
                  type="submit"
                >
                  {t("search")}
                </button>
              </div>
            </form>
          </div>
          <HeroJourneyArtifact
            actionLabel={t("heroArtifactAction")}
            alt={t("heroAlt")}
            eyebrow={t("heroArtifactEyebrow")}
            href={`/${locale}/attractions`}
            image={heroImage}
            title={t("heroArtifactTitle")}
          />
        </div>
      </section>

      {featuredProvinces.length ? (
        <nav aria-label={t("provinces")} className="bg-surface border-b">
          <div className="shell flex flex-wrap items-center gap-2 py-5">
            <span className="text-muted-foreground me-2 text-sm font-semibold">
              {t("provinces")}
            </span>
            {featuredProvinces.map(([slug, name]) => (
              <Link
                className="hover:border-secondary hover:text-secondary-foreground inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors"
                href={`/${locale}/attractions?province=${slug}`}
                key={slug}
              >
                <MapPin aria-hidden="true" className="size-4" />
                {name}
              </Link>
            ))}
          </div>
        </nav>
      ) : null}

      <section className="shell section-space" aria-labelledby="featured-destinations">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">{t("featuredDestinations")}</p>
            <h2
              className="mt-2 text-3xl font-semibold tracking-tight"
              id="featured-destinations"
            >
              {t("selectedAttractions")}
            </h2>
            <p className="text-muted-foreground mt-2 max-w-2xl">
              {t("featuredDescription")}
            </p>
          </div>
          <SectionLink href={`/${locale}/attractions`} label={t("viewAllAttractions")} />
        </div>
        <div className="mt-7 grid gap-5 md:grid-cols-2">
          {featuredAttractions.map((listing) => (
            <ListingCard
              headingLevel={3}
              key={listing.id}
              labels={cardLabels}
              listing={listing}
              locale={locale}
            />
          ))}
        </div>
      </section>

      <section className="bg-surface border-y" aria-labelledby="selected-hotels">
        <div className="shell section-space">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">{t("stayEyebrow")}</p>
              <h2
                className="mt-2 text-3xl font-semibold tracking-tight"
                id="selected-hotels"
              >
                {t("selectedHotels")}
              </h2>
              <p className="text-muted-foreground mt-2 max-w-2xl">
                {t("selectedHotelsDescription")}
              </p>
            </div>
            <SectionLink href={`/${locale}/hotels`} label={t("viewAllHotels")} />
          </div>
          <div className="mt-7 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {featuredHotels.map((listing) => (
              <ListingCard
                headingLevel={3}
                key={listing.id}
                labels={cardLabels}
                listing={listing}
                locale={locale}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="shell section-space" aria-labelledby="travel-themes">
        <div className="max-w-2xl">
          <p className="eyebrow">{t("travelThemes")}</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight" id="travel-themes">
            {t("travelThemesTitle")}
          </h2>
          <p className="text-muted-foreground mt-2">{t("travelThemesDescription")}</p>
        </div>
        <div className="mt-7 grid gap-4 md:grid-cols-3">
          {themes.map(({ title, description, icon: Icon, className }) => (
            <article className={`rounded-xl border p-5 ${className}`} key={title}>
              <Icon aria-hidden="true" className="size-6" />
              <h3 className="text-foreground mt-4 text-xl font-semibold">{title}</h3>
              <p className="text-foreground/75 mt-2 text-sm">{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-surface-muted border-t" aria-labelledby="how-it-works">
        <div className="shell section-space">
          <h2 className="text-3xl font-semibold tracking-tight" id="how-it-works">
            {t("howItWorks")}
          </h2>
          <ol className="mt-7 grid gap-4 md:grid-cols-3">
            {[
              [t("stepOne"), t("stepOneText")],
              [t("stepTwo"), t("stepTwoText")],
              [t("stepThree"), t("stepThreeText")],
            ].map(([title, text], index) => (
              <li
                className={`rounded-xl border p-5 ${index === 2 ? "border-featured/40 bg-featured-soft" : "bg-surface"}`}
                key={title}
              >
                <span
                  className={
                    index === 2
                      ? "text-featured-foreground text-sm font-semibold"
                      : "text-primary text-sm font-semibold"
                  }
                >
                  0{index + 1}
                </span>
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

function SectionLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      className="text-primary hover:text-primary-hover inline-flex min-h-11 items-center gap-1 font-semibold transition-colors"
      href={href}
    >
      {label}
      <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
    </Link>
  );
}
