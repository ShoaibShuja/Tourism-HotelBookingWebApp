import Link from "next/link";
import type { AppLocale } from "@/i18n/routing";
import { catalogHref } from "@/lib/catalog/params";
import type { CatalogFilters, CatalogFilterOptions } from "@/lib/catalog/types";

export function CatalogFilters({
  locale,
  pathname,
  filters,
  options,
  kind,
  labels,
}: {
  locale: AppLocale;
  pathname: string;
  filters: CatalogFilters;
  options: CatalogFilterOptions;
  kind: "hotel" | "attraction";
  labels: Record<string, string>;
}) {
  const cities = options.cities.filter(
    (city) => !filters.province || city.provinceSlug === filters.province,
  );
  return (
    <form
      className="bg-surface grid gap-3 rounded-lg border p-4 lg:grid-cols-4"
      method="get"
    >
      <label className="grid gap-1 text-sm font-medium lg:col-span-2">
        <span>{labels.search}</span>
        <input
          className="bg-background min-h-11 rounded-md border px-3"
          defaultValue={filters.q}
          name="q"
          placeholder={labels.searchPlaceholder}
          type="search"
        />
      </label>
      <label className="grid gap-1 text-sm font-medium">
        <span>{labels.province}</span>
        <select
          className="bg-background min-h-11 rounded-md border px-3"
          defaultValue={filters.province}
          name="province"
        >
          <option value="">{labels.allProvinces}</option>
          {options.provinces.map((province) => (
            <option key={province.slug} value={province.slug}>
              {province.name}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1 text-sm font-medium">
        <span>{labels.city}</span>
        <select
          className="bg-background min-h-11 rounded-md border px-3"
          defaultValue={filters.city}
          name="city"
        >
          <option value="">{labels.allCities}</option>
          {cities.map((city) => (
            <option key={city.slug} value={city.slug}>
              {city.name}
            </option>
          ))}
        </select>
      </label>
      {kind === "hotel" ? (
        <>
          <label className="grid gap-1 text-sm font-medium">
            <span>{labels.minPrice}</span>
            <input
              className="bg-background min-h-11 rounded-md border px-3"
              defaultValue={filters.minPrice}
              min="0"
              name="min_price"
              type="number"
            />
          </label>
          <label className="grid gap-1 text-sm font-medium">
            <span>{labels.maxPrice}</span>
            <input
              className="bg-background min-h-11 rounded-md border px-3"
              defaultValue={filters.maxPrice}
              min="0"
              name="max_price"
              type="number"
            />
          </label>
          <label className="grid gap-1 text-sm font-medium">
            <span>{labels.stars}</span>
            <select
              className="bg-background min-h-11 rounded-md border px-3"
              defaultValue={filters.minStars}
              name="stars"
            >
              <option value="">{labels.anyRating}</option>
              {[1, 2, 3, 4, 5].map((value) => (
                <option key={value} value={value}>
                  {value}+
                </option>
              ))}
            </select>
          </label>
        </>
      ) : (
        <label className="grid gap-1 text-sm font-medium">
          <span>{labels.category}</span>
          <select
            className="bg-background min-h-11 rounded-md border px-3"
            defaultValue={filters.category}
            name="category"
          >
            <option value="">{labels.allCategories}</option>
            {options.categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>
      )}
      <div className="flex items-end gap-3">
        <button
          className="bg-primary text-primary-foreground hover:bg-primary-hover min-h-11 rounded-md px-4 font-semibold"
          type="submit"
        >
          {labels.apply}
        </button>
        <Link
          className="hover:bg-surface-muted min-h-11 rounded-md border px-4 py-2 font-medium"
          href={catalogHref(pathname, { page: 1 })}
        >
          {labels.clear}
        </Link>
      </div>
    </form>
  );
}
