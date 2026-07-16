-- Fictional development-only catalog. No auth users, contact data, or production assets belong here.
insert into public.provinces (slug, name_en, name_fa, name_ps) values ('herat', 'Herat', 'هرات', 'هرات'), ('kabul', 'Kabul', 'کابل', 'کابل') on conflict (slug) do nothing;
insert into public.cities (province_id, slug, name_en, name_fa, name_ps) select id, slug, name_en, name_fa, name_ps from public.provinces on conflict (province_id, slug) do nothing;
insert into public.hotels (slug, city_id, star_rating, base_price_afn, max_guests, is_active)
select 'herat-garden-house', cities.id, 4.5, 4200, 3, true from public.cities where cities.slug = 'herat' on conflict (slug) do nothing;
insert into public.hotel_translations (hotel_id, locale, title, summary, description, category)
select hotels.id, translations.locale::public.app_locale, translations.title, translations.summary, translations.description, translations.category from public.hotels hotels cross join (values
  ('en', 'Herat Garden House', 'A fictional local-development stay in Herat.', 'Fictional safe sample content for local Supabase development only.', 'Guesthouse'),
  ('fa', 'خانه باغ هرات', 'اقامتگاه نمونه برای توسعه محلی.', 'محتوای نمونه و ساختگی فقط برای توسعه محلی.', 'مهمان‌خانه'),
  ('ps', 'د هرات باغ کور', 'د ځايي پراختیا لپاره بېلګه استوګنځای.', 'یوازې د ځايي پراختیا لپاره جوړ شوی بېلګه محتوا.', 'مېلمستون')
) as translations(locale, title, summary, description, category) where hotels.slug = 'herat-garden-house' on conflict (hotel_id, locale) do nothing;
