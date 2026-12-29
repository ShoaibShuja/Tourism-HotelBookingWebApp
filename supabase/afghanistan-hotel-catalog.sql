-- Run the whole file in the Supabase SQL Editor after migrations, or via psql.
-- The property names, cities and summaries are sourced in docs/PROJECT_GUIDE.md.
-- Dari and Pashto wording should receive native-speaker review.
do $catalog$
begin

-- Use 'on' only in a disposable demo database to make the new rows visible publicly.
-- Drafts are the safe default. The 1,000 AFN rate and two-guest limit are fixtures.
perform set_config('khawas.preview_hotel_catalog', 'off', true);

create temporary table afghan_hotel_cities (
  province_slug text not null,
  city_slug text primary key,
  city_en text not null,
  city_fa text not null,
  city_ps text not null
) on commit drop;

insert into afghan_hotel_cities values
  ('kabul', 'kabul', 'Kabul', 'کابل', 'کابل'),
  ('herat', 'herat', 'Herat', 'هرات', 'هرات'),
  ('bamyan', 'bamyan', 'Bamyan', 'بامیان', 'بامیان'),
  ('balkh', 'mazar-i-sharif', 'Mazar-i-Sharif', 'مزار شریف', 'مزار شریف'),
  ('kandahar', 'kandahar', 'Kandahar', 'قندهار', 'کندهار'),
  ('nangarhar', 'jalalabad', 'Jalalabad', 'جلال‌آباد', 'جلال اباد'),
  ('badakhshan', 'fayzabad', 'Fayzabad', 'فیض‌آباد', 'فیض اباد'),
  ('ghazni', 'ghazni', 'Ghazni', 'غزنی', 'غزني');

insert into public.provinces (slug, name_en, name_fa, name_ps) values
  ('kabul', 'Kabul', 'کابل', 'کابل'),
  ('herat', 'Herat', 'هرات', 'هرات'),
  ('bamyan', 'Bamyan', 'بامیان', 'بامیان'),
  ('balkh', 'Balkh', 'بلخ', 'بلخ'),
  ('kandahar', 'Kandahar', 'قندهار', 'کندهار'),
  ('nangarhar', 'Nangarhar', 'ننگرهار', 'ننګرهار'),
  ('badakhshan', 'Badakhshan', 'بدخشان', 'بدخشان'),
  ('ghazni', 'Ghazni', 'غزنی', 'غزني')
on conflict (slug) do nothing;

insert into public.cities (province_id, slug, name_en, name_fa, name_ps)
select p.id, c.city_slug, c.city_en, c.city_fa, c.city_ps
from afghan_hotel_cities c
join public.provinces p on p.slug = c.province_slug
on conflict (province_id, slug) do nothing;

create temporary table afghan_hotels (
  slug text primary key,
  city_slug text not null references afghan_hotel_cities (city_slug),
  star_rating numeric(2,1) not null,
  title_en text not null, title_fa text not null, title_ps text not null,
  summary_en text not null, summary_fa text not null, summary_ps text not null,
  latitude numeric(9,6), longitude numeric(9,6)
) on commit drop;

insert into afghan_hotels (slug, city_slug, star_rating, title_en, title_fa, title_ps, summary_en, summary_fa, summary_ps)
values
  ('kabul-taj-hotel', 'kabul', 5, 'Kabul Taj Hotel', 'هوتل کابل تاج', 'د کابل تاج هوټل',
    'A Kabul hotel on Gawharshad Begum Avenue with guest rooms, suites and a restaurant.',
    'هوتلی در جاده گوهرشاد بیگم کابل با اتاق‌ها، سوئیت‌ها و رستورانت.',
    'د کابل د ګوهرشاد بېګم پر سړک هوټل چې خونې، سویټونه او رستورانت لري.'),
  ('kabul-star-hotel', 'kabul', 4, 'Kabul Star Hotel', 'هوتل کابل ستار', 'د کابل سټار هوټل',
    'A central Kabul hotel with a restaurant and an outdoor pool.',
    'هوتلی در مرکز کابل با رستورانت و حوض آب‌بازی روباز.',
    'د کابل په مرکز کې هوټل چې رستورانت او د لامبو پرانیستی حوض لري.'),
  ('kabul-grand-hotel', 'kabul', 5, 'Kabul Grand Hotel', 'هوتل کابل گرند', 'د کابل ګرېنډ هوټل',
    'The central Kabul property formerly operated as the Kabul Serena Hotel.',
    'هوتلی در مرکز کابل که پیش‌تر به نام کابل سرینا فعالیت می‌کرد.',
    'د کابل په مرکز کې هغه هوټل چې پخوا د کابل سرینا په نوم چلېده.'),
  ('kabul-intercontinental-hotel', 'kabul', 4, 'Kabul Intercontinental Hotel', 'هوتل انترکانتیننتال کابل', 'د کابل انټرکانټیننټل هوټل',
    'A historic hilltop hotel with views over Kabul.',
    'هوتل تاریخی بر فراز تپه‌ای با چشم‌انداز شهر کابل.',
    'پر غونډۍ یو تاریخي هوټل چې د کابل ښار ترې ښکاري.'),
  ('kabul-park-star-hotel', 'kabul', 4, 'Park Star Hotel', 'هوتل پارک ستار', 'پارک سټار هوټل',
    'A Kabul hotel with a restaurant and fitness facilities near the business district.',
    'هوتلی نزدیک منطقه تجارتی کابل با رستورانت و امکانات ورزشی.',
    'د کابل سوداګریزې سیمې ته نږدې هوټل چې رستورانت او ورزشي اسانتیاوې لري.'),
  ('kabul-khyber-hotel', 'kabul', 3, 'Khyber Hotel', 'هوتل خیبر', 'خیبر هوټل',
    'A central Kabul hotel with simple rooms and a restaurant.',
    'هوتلی در مرکز کابل با اتاق‌های ساده و رستورانت.',
    'د کابل په مرکز کې هوټل چې ساده خونې او رستورانت لري.'),
  ('kabul-golden-star-hotel', 'kabul', 5, 'Golden Star Hotel & Restaurant', 'هوتل و رستورانت گلدن ستار', 'ګولډن سټار هوټل او رستورانت',
    'A hotel and restaurant near Haji Yaqub Square in Kabul’s Shahr-e-Naw neighborhood.',
    'هوتل و رستورانتی نزدیک چهارراهی حاجی یعقوب در شهر نو کابل.',
    'د کابل په شهر نو کې د حاجي یعقوب څلورلارې ته نږدې هوټل او رستورانت.'),
  ('herat-arg-hotel', 'herat', 4, 'Arg Hotel', 'هوتل ارگ', 'ارګ هوټل',
    'A Herat hotel with a restaurant, fitness facilities and mountain views.',
    'هوتلی در هرات با رستورانت، امکانات ورزشی و چشم‌انداز کوه‌ها.',
    'په هرات کې هوټل چې رستورانت، ورزشي اسانتیاوې او د غرونو منظره لري.'),
  ('herat-sadaf-hotel', 'herat', 3, 'Sadaf Hotel', 'هوتل صدف', 'صدف هوټل',
    'A Herat hotel with air-conditioned rooms and on-site dining.',
    'هوتلی در هرات با اتاق‌های مجهز به سیستم هواکش و رستورانت.',
    'په هرات کې هوټل چې هوا سړوونکې خونې او رستورانت لري.'),
  ('bamyan-gholghola-hotel', 'bamyan', 3, 'Gholghola Hotel', 'هوتل غلغله', 'غلغله هوټل',
    'A Bamyan hotel with a restaurant and views over the valley.',
    'هوتلی در بامیان با رستورانت و چشم‌انداز دره.',
    'په بامیانو کې هوټل چې رستورانت لري او دره ترې ښکاري.'),
  ('bamyan-royal-hotel', 'bamyan', 3, 'Bamyan Royal Hotel', 'هوتل رویال بامیان', 'د بامیانو رویال هوټل',
    'A Bamyan hotel known for traditional decor and heated rooms in winter.',
    'هوتلی در بامیان با تزیینات سنتی و اتاق‌های گرم در زمستان.',
    'په بامیانو کې هوټل چې دودیز سینګار او په ژمي کې تودې خونې لري.'),
  ('jalalabad-spinghar-hotel', 'jalalabad', 2, 'Spinghar Hotel', 'هوتل سپین‌غر', 'سپین غر هوټل',
    'A long-established Jalalabad hotel with garden grounds and a restaurant.',
    'هوتل قدیمی جلال‌آباد با باغ و رستورانت.',
    'د جلال اباد پخوانی هوټل چې باغ او رستورانت لري.'),
  ('mazar-barat-hotel', 'mazar-i-sharif', 3, 'Barat Hotel', 'هوتل برات', 'برات هوټل',
    'A central Mazar-i-Sharif hotel near the Shrine of Ali.',
    'هوتلی در مرکز مزار شریف، نزدیک روضه حضرت علی.',
    'د مزار شریف په مرکز کې د حضرت علي زیارت ته نږدې هوټل.'),
  ('mazar-ghazanfar-hotel', 'mazar-i-sharif', 3, 'Ghazanfar Hotel', 'هوتل غضنفر', 'غضنفر هوټل',
    'A Mazar-i-Sharif hotel with conference and fitness facilities.',
    'هوتلی در مزار شریف با امکانات برگزاری نشست‌ها و ورزش.',
    'په مزار شریف کې هوټل چې د غونډو او ورزش اسانتیاوې لري.'),
  ('mazar-kefayat-hotel', 'mazar-i-sharif', 3, 'Kefayat Hotel', 'هوتل کفایت', 'کفایت هوټل',
    'A hotel in Mazar-i-Sharif with family rooms and private balconies.',
    'هوتلی در مزار شریف با اتاق‌های خانوادگی و بالکن‌های خصوصی.',
    'په مزار شریف کې هوټل چې کورنۍ خونې او ځانګړي بالکونونه لري.'),
  ('kandahar-royal-hotel', 'kandahar', 3, 'Kandahar Royal Hotel', 'هوتل رویال قندهار', 'د کندهار رویال هوټل',
    'A Kandahar hotel with guest suites and a restaurant.',
    'هوتلی در قندهار با سوئیت‌های مهمان و رستورانت.',
    'په کندهار کې هوټل چې د مېلمنو سویټونه او رستورانت لري.'),
  ('kandahar-nfc-hotel', 'kandahar', 3, 'NFC Hotel', 'هوتل ان‌اف‌سی', 'اېن اېف سي هوټل',
    'A hotel complex in Kandahar’s Ayno Mina neighborhood with a restaurant and indoor pool.',
    'مجموعه هوتل در عینو مینه قندهار با رستورانت و حوض آب‌بازی سرپوشیده.',
    'د کندهار په عینو مېنه کې د هوټل ودانۍ چې رستورانت او سرپټی د لامبو حوض لري.'),
  ('fayzabad-bam-dunya-hotel', 'fayzabad', 3, 'Bam Dunya Hotel', 'هوتل بام دنیا', 'بام دنیا هوټل',
    'A Fayzabad hotel with a garden and views of the surrounding mountains.',
    'هوتلی در فیض‌آباد با باغ و چشم‌انداز کوه‌های اطراف.',
    'په فیض اباد کې هوټل چې باغ لري او شاوخوا غرونه ترې ښکاري.'),
  ('fayzabad-qasri-kokcha', 'fayzabad', 3, 'Qasri Kokcha', 'قصر کوکچه', 'قصر کوکچه',
    'A small hotel in Fayzabad overlooking the Kokcha River.',
    'هوتل کوچکی در فیض‌آباد با چشم‌انداز دریای کوکچه.',
    'په فیض اباد کې کوچنی هوټل چې د کوکچې سیند ترې ښکاري.'),
  ('ghazni-taj-continental-hotel', 'ghazni', 2, 'Taj Continental Hotel', 'هوتل تاج کانتیننتال', 'تاج کانټیننټل هوټل',
    'A Ghazni hotel with a restaurant, within walking distance of the Ghazni Citadel.',
    'هوتلی در غزنی با رستورانت که از آن می‌توان پیاده به قلعه غزنی رفت.',
    'په غزني کې هوټل چې رستورانت لري او د غزني کلا ته ترې په پښو تللی شئ.');

-- Published property-level coordinates. Leave the pin empty where only a city is sourced.
update afghan_hotels h set latitude = pin.latitude, longitude = pin.longitude
from (values
  ('kabul-star-hotel', 34.53128, 69.17739),
  ('kabul-grand-hotel', 34.52056, 69.17806),
  ('kabul-intercontinental-hotel', 34.53694, 69.12528),
  ('jalalabad-spinghar-hotel', 34.43602, 70.44936)
) as pin(slug, latitude, longitude)
where h.slug = pin.slug;

-- Only write translations for rows created by this run, so reruns preserve admin edits.
with new_hotels as (
  insert into public.hotels (slug, city_id, star_rating, base_price_afn, max_guests, latitude, longitude, is_active)
  select h.slug, c.id, h.star_rating, 1000, 2, h.latitude, h.longitude, current_setting('khawas.preview_hotel_catalog')::boolean
  from afghan_hotels h
  join afghan_hotel_cities seed_city on seed_city.city_slug = h.city_slug
  join public.provinces p on p.slug = seed_city.province_slug
  join public.cities c on c.province_id = p.id and c.slug = seed_city.city_slug
  on conflict (slug) do nothing
  returning id, slug
)
insert into public.hotel_translations (hotel_id, locale, title, summary, description, category)
select n.id, copy.locale::public.app_locale, copy.title, copy.summary, copy.description, copy.category
from new_hotels n
join afghan_hotels h on h.slug = n.slug
cross join lateral (values
  ('en', h.title_en, h.summary_en, 'Confirm the current rate, guest limit and room availability directly with the hotel. Any rate or guest limit in this preview is sample data.', 'Hotel'),
  ('fa', h.title_fa, h.summary_fa, 'نرخ فعلی، شمار مجاز مهمانان و موجودی اتاق را مستقیماً از هوتل بپرسید. نرخ و حد شمار مهمانان در این پیش‌نمایش نمونه است.', 'هوتل'),
  ('ps', h.title_ps, h.summary_ps, 'اوسنۍ بیه، د مېلمنو مجاز شمېر او د خونو شتون له هوټل څخه مخامخ وپوښتئ. په دې مخکتنه کې بیه او د مېلمنو شمېر بېلګې دي.', 'هوټل')
) as copy(locale, title, summary, description, category);

end
$catalog$;
