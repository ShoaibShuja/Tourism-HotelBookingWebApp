-- Supports stable, locale-aware public catalog search and filter queries.
create index if not exists hotel_translations_locale_category_idx on public.hotel_translations (locale, category, hotel_id);
create index if not exists attraction_translations_locale_category_idx on public.attraction_translations (locale, category, attraction_id);
create index if not exists cities_province_slug_idx on public.cities (province_id, slug);
create index if not exists hotel_images_cover_idx on public.hotel_images (hotel_id, is_cover desc, display_order);
create index if not exists attraction_images_cover_idx on public.attraction_images (attraction_id, is_cover desc, display_order);
