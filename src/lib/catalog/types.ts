import type { AppLocale } from "@/i18n/routing";

export type CatalogKind = "hotel" | "attraction";

export type CatalogImage = {
  alt: string;
  url: string | null;
  illustrative?: true;
  credit?: {
    author: string;
    sourceUrl: string;
    license?: { label: string; url: string };
  };
};

export type CatalogLocation = {
  city: string;
  citySlug: string;
  province: string;
  provinceSlug: string;
  latitude: number | null;
  longitude: number | null;
  address: string | null;
};

export type CatalogCard = {
  id: string;
  kind: CatalogKind;
  slug: string;
  title: string;
  summary: string;
  category: string;
  location: CatalogLocation;
  image: CatalogImage | null;
  priceFrom: number | null;
  starRating: number | null;
  reviewCount: number;
  averageRating: number | null;
};

export type CatalogDetail = CatalogCard & {
  description: string;
  images: CatalogImage[];
  amenities: string[];
  reviews: CatalogReview[];
  maxGuests: number | null;
};

export type CatalogReview = {
  id: string;
  rating: number;
  title: string | null;
  body: string | null;
  createdAt: string;
};

export type CatalogFilters = {
  q?: string;
  province?: string;
  city?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  minStars?: number;
  page: number;
};

export type CatalogFilterOptions = {
  cities: Array<{ slug: string; name: string; provinceSlug: string }>;
  provinces: Array<{ slug: string; name: string }>;
  categories: string[];
};

export type CatalogPage = {
  items: CatalogCard[];
  filters: CatalogFilters;
  options: CatalogFilterOptions;
  pageCount: number;
  total: number;
};

export type CatalogQuery = {
  locale: AppLocale;
  filters: CatalogFilters;
};
