import { z } from "zod";
import type { CatalogFilters } from "@/lib/catalog/types";

type SearchParams = Record<string, string | string[] | undefined>;

const querySchema = z.object({
  q: z.string().trim().min(1).max(120).optional(),
  province: z
    .string()
    .regex(/^[a-z0-9-]+$/)
    .optional(),
  city: z
    .string()
    .regex(/^[a-z0-9-]+$/)
    .optional(),
  category: z.string().trim().min(1).max(100).optional(),
  min_price: z.coerce.number().int().min(0).max(1_000_000).optional(),
  max_price: z.coerce.number().int().min(0).max(1_000_000).optional(),
  stars: z.coerce.number().min(1).max(5).optional(),
  page: z.coerce.number().int().min(1).max(10_000).catch(1),
});

function first(value: string | string[] | undefined) {
  const selected = Array.isArray(value) ? value[0] : value;
  return selected?.trim() || undefined;
}

export function parseCatalogFilters(searchParams: SearchParams): CatalogFilters {
  const parsed = querySchema.safeParse(
    Object.fromEntries(
      Object.entries(searchParams).map(([key, value]) => [key, first(value)]),
    ),
  );
  if (!parsed.success) return { page: 1 };
  const value = parsed.data;
  const reversed =
    value.min_price !== undefined &&
    value.max_price !== undefined &&
    value.min_price > value.max_price;
  return {
    q: value.q,
    province: value.province,
    city: value.city,
    category: value.category,
    minPrice: reversed ? value.max_price : value.min_price,
    maxPrice: reversed ? value.min_price : value.max_price,
    minStars: value.stars,
    page: value.page,
  };
}

export function catalogHref(
  pathname: string,
  filters: CatalogFilters,
  changes: Partial<CatalogFilters> = {},
) {
  const next = { ...filters, ...changes };
  const params = new URLSearchParams();
  if (next.q) params.set("q", next.q);
  if (next.province) params.set("province", next.province);
  if (next.city) params.set("city", next.city);
  if (next.category) params.set("category", next.category);
  if (next.minPrice !== undefined) params.set("min_price", String(next.minPrice));
  if (next.maxPrice !== undefined) params.set("max_price", String(next.maxPrice));
  if (next.minStars !== undefined) params.set("stars", String(next.minStars));
  if (next.page > 1) params.set("page", String(next.page));
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}
