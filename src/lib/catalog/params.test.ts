import { describe, expect, it } from "vitest";
import { catalogHref, parseCatalogFilters } from "@/lib/catalog/params";

describe("catalog search parameters", () => {
  it("accepts valid public filters and keeps pagination", () => {
    const filters = parseCatalogFilters({
      q: "Herat",
      province: "herat",
      min_price: "2500",
      max_price: "6000",
      stars: "4",
      page: "2",
    });
    expect(filters).toEqual({
      q: "Herat",
      province: "herat",
      minPrice: 2500,
      maxPrice: 6000,
      minStars: 4,
      page: 2,
    });
    expect(catalogHref("/en/hotels", filters)).toBe(
      "/en/hotels?q=Herat&province=herat&min_price=2500&max_price=6000&stars=4&page=2",
    );
  });

  it("drops malformed filters to a safe first page", () => {
    expect(parseCatalogFilters({ province: "<script>", page: "0" })).toEqual({ page: 1 });
  });
});
