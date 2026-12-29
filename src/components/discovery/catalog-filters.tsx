"use client";

import { useState } from "react";
import { formatNumber } from "@/lib/format";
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
  const [province, setProvince] = useState(filters.province ?? "");
  const [city, setCity] = useState(filters.city ?? "");
  const cities = options.cities.filter(
    (option) => !province || option.provinceSlug === province,
  );
  return (
    <form
      action={pathname}
      className="bg-surface grid grid-cols-2 gap-3 rounded-xl border p-4 lg:grid-cols-4"
      method="get"
    >
      <label className="col-span-2 grid gap-1 text-sm font-medium">
        <span>{labels.search}</span>
        <input
          className="bg-background min-h-11 w-full min-w-0 rounded-md border px-2"
          defaultValue={filters.q}
          name="q"
          placeholder={labels.searchPlaceholder}
          type="search"
        />
      </label>
      <label className="grid gap-1 text-sm font-medium">
        <span>{labels.province}</span>
        <select
          className="bg-background min-h-11 w-full min-w-0 rounded-md border px-2"
          value={province}
          onChange={(event) => {
            setProvince(event.target.value);
            setCity("");
          }}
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
          className="bg-background min-h-11 w-full min-w-0 rounded-md border px-2"
          value={city}
          onChange={(event) => setCity(event.target.value)}
          name="city"
        >
          <option value="">{labels.allCities}</option>
          {cities.map((city) => (
            <option key={`${city.provinceSlug}-${city.slug}`} value={city.slug}>
              {city.name}
            </option>
          ))}
        </select>
      </label>
      {kind === "hotel" ? (
        <details
          className="col-span-2 lg:col-span-3"
          open={
            filters.minPrice !== undefined ||
            filters.maxPrice !== undefined ||
            filters.minStars !== undefined ||
            undefined
          }
        >
          <summary className="text-primary min-h-11 w-fit cursor-pointer py-2.5 text-sm font-semibold">
            {labels.priceAndRating}
          </summary>
          <div className="mt-1 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <label className="grid gap-1 text-sm font-medium">
              <span>{labels.minPrice}</span>
              <input
                className="bg-background min-h-11 w-full min-w-0 rounded-md border px-2"
                defaultValue={filters.minPrice}
                min="0"
                max="1000000"
                name="min_price"
                type="number"
              />
            </label>
            <label className="grid gap-1 text-sm font-medium">
              <span>{labels.maxPrice}</span>
              <input
                className="bg-background min-h-11 w-full min-w-0 rounded-md border px-2"
                defaultValue={filters.maxPrice}
                min="0"
                name="max_price"
                type="number"
              />
            </label>
            <label className="grid gap-1 text-sm font-medium">
              <span>{labels.stars}</span>
              <select
                className="bg-background min-h-11 w-full min-w-0 rounded-md border px-2"
                defaultValue={filters.minStars}
                name="stars"
              >
                <option value="">{labels.anyRating}</option>
                {[1, 2, 3, 4, 5].map((value) => (
                  <option key={value} value={value}>
                    {formatNumber(value, locale)}+
                  </option>
                ))}
              </select>
            </label>
          </div>
        </details>
      ) : (
        <label className="grid gap-1 text-sm font-medium">
          <span>{labels.category}</span>
          <select
            className="bg-background min-h-11 w-full min-w-0 rounded-md border px-2"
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
      <div className="col-span-2 flex flex-wrap items-end gap-2 self-end lg:col-span-1">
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
