-- Expanded hosted Supabase SQL Editor demo seed.
-- Prerequisite: apply every migration first, create one test Auth user, then replace
-- REPLACE_WITH_EXISTING_PROFILE_UUID below with that user's public.profiles.id.
-- Run this independently or after hosted-demo-seed.sql for a larger combined catalog.
-- This script never creates auth.users, changes profiles, grants administrator access,
-- uploads Storage objects, or sends email. Catalog inserts are safe to rerun.
-- Real Afghan places and approximate map points are used for discovery demonstrations.
-- Accommodation names, prices, availability, guest details, inquiries, and reviews are
-- fictional demo content, not operating-business records or live travel information.
-- Dari and Pashto content should receive native-speaker review before production use.

begin;

set local app.demo_user_id = '9b5a5773-a1f8-4b0e-abe5-60f8e9f33425';

do $$
begin
  if not exists (
    select 1 from public.profiles where id::text = current_setting('app.demo_user_id')
  ) then
    raise exception 'Replace REPLACE_WITH_EXISTING_PROFILE_UUID with an existing public.profiles.id';
  end if;
end;
$$;

insert into public.provinces (slug, name_en, name_fa, name_ps)
values
  ('kabul', 'Kabul', 'کابل', 'کابل'),
  ('herat', 'Herat', 'هرات', 'هرات'),
  ('bamyan', 'Bamyan', 'بامیان', 'بامیان'),
  ('balkh', 'Balkh', 'بلخ', 'بلخ'),
  ('ghor', 'Ghor', 'غور', 'غور'),
  ('kandahar', 'Kandahar', 'قندهار', 'کندهار'),
  ('nangarhar', 'Nangarhar', 'ننگرهار', 'ننګرهار'),
  ('ghazni', 'Ghazni', 'غزنی', 'غزني'),
  ('helmand', 'Helmand', 'هلمند', 'هلمند'),
  ('samangan', 'Samangan', 'سمنگان', 'سمنګان')
on conflict (slug) do update set
  name_en = excluded.name_en, name_fa = excluded.name_fa, name_ps = excluded.name_ps;

insert into public.cities (province_id, slug, name_en, name_fa, name_ps)
select p.id, v.slug, v.name_en, v.name_fa, v.name_ps
from (
  values
    ('kabul', 'kabul', 'Kabul', 'کابل', 'کابل'),
    ('herat', 'herat', 'Herat', 'هرات', 'هرات'),
    ('bamyan', 'bamyan', 'Bamyan', 'بامیان', 'بامیان'),
    ('balkh', 'balkh', 'Balkh', 'بلخ', 'بلخ'),
    ('ghor', 'jam', 'Jam', 'جام', 'جام'),
    ('kandahar', 'kandahar', 'Kandahar', 'قندهار', 'کندهار'),
    ('nangarhar', 'jalalabad', 'Jalalabad', 'جلال‌آباد', 'جلال اباد'),
    ('ghazni', 'ghazni', 'Ghazni', 'غزنی', 'غزني'),
    ('helmand', 'lashkar-gah', 'Lashkar Gah', 'لشکرگاه', 'لښکرګاه'),
    ('samangan', 'samangan', 'Samangan', 'سمنگان', 'سمنګان')
) as v(province_slug, slug, name_en, name_fa, name_ps)
join public.provinces p on p.slug = v.province_slug
on conflict (province_id, slug) do update set
  name_en = excluded.name_en, name_fa = excluded.name_fa, name_ps = excluded.name_ps;

insert into public.amenities (slug, name_en, name_fa, name_ps)
values
  ('wifi', 'Wi-Fi', 'وای‌فای', 'وای فای'),
  ('breakfast', 'Breakfast', 'صبحانه', 'سهارنۍ'),
  ('parking', 'Parking', 'پارکینگ', 'پارکینګ'),
  ('family-rooms', 'Family rooms', 'اتاق خانوادگی', 'کورنۍ خونې'),
  ('airport-transfer', 'Airport transfer on request', 'ترانسفر فرودگاه با درخواست', 'د هوايي ډګر لېږد په غوښتنه'),
  ('restaurant', 'Restaurant', 'رستورانت', 'رستورانت'),
  ('tea-service', 'Tea service', 'خدمات چای', 'د چای خدمت'),
  ('heating', 'Heating', 'گرمایش', 'تودوخه'),
  ('garden', 'Garden or courtyard', 'باغ یا حیاط', 'باغ يا انګړ'),
  ('luggage-storage', 'Luggage storage', 'نگهداری بار', 'د سامان ساتنه'),
  ('accessible-entry', 'Step-free entrance', 'ورودی بدون پله', 'بې زينې ننوتل'),
  ('local-guide', 'Local guide desk', 'میز راهنمای محلی', 'د ځايي لارښود مېز'),
  ('air-conditioning', 'Air conditioning', 'تهویه مطبوع', 'هوا سړوونکی'),
  ('private-bathroom', 'Private bathroom', 'حمام خصوصی', 'شخصي تشناب')
on conflict (slug) do update set
  name_en = excluded.name_en, name_fa = excluded.name_fa, name_ps = excluded.name_ps;

insert into public.hotels
  (slug, city_id, star_rating, base_price_afn, max_guests, latitude, longitude, is_active)
select v.slug, c.id, v.star_rating, v.base_price_afn, v.max_guests, v.latitude, v.longitude, true
from (
  values
    ('kandahar-pomegranate-courtyard-expanded-demo', 'kandahar', 'kandahar', 3.5::numeric, 4800, 4, 31.620900::numeric, 65.716700::numeric),
    ('jalalabad-riverside-guesthouse-expanded-demo', 'nangarhar', 'jalalabad', 3.0::numeric, 3600, 4, 34.434400::numeric, 70.447700::numeric),
    ('ghazni-caravan-rest-expanded-demo', 'ghazni', 'ghazni', 2.5::numeric, 3200, 3, 33.553900::numeric, 68.420000::numeric),
    ('lashkar-gah-garden-inn-expanded-demo', 'helmand', 'lashkar-gah', 3.0::numeric, 3800, 4, 31.583000::numeric, 64.369700::numeric),
    ('samangan-mountain-guesthouse-expanded-demo', 'samangan', 'samangan', 2.5::numeric, 3000, 3, 36.265300::numeric, 68.016700::numeric)
) as v(slug, province_slug, city_slug, star_rating, base_price_afn, max_guests, latitude, longitude)
join public.provinces p on p.slug = v.province_slug
join public.cities c on c.province_id = p.id and c.slug = v.city_slug
on conflict (slug) do update set
  city_id = excluded.city_id, star_rating = excluded.star_rating,
  base_price_afn = excluded.base_price_afn, max_guests = excluded.max_guests,
  latitude = excluded.latitude, longitude = excluded.longitude, is_active = true;

insert into public.hotel_translations (hotel_id, locale, title, summary, description, category, address)
select h.id, v.locale::public.app_locale, v.title, v.summary, v.description, v.category, v.address
from (
  values
    ('kandahar-pomegranate-courtyard-expanded-demo', 'en', 'Kandahar Pomegranate Courtyard - Demo', 'A fictional courtyard stay for testing Kandahar discovery and family booking flows.', 'Demo accommodation record in Kandahar. The property name, rates, services, and availability are fictional. Confirm current travel conditions and book only with a verified provider.', 'Courtyard guesthouse', 'Central Kandahar'),
    ('kandahar-pomegranate-courtyard-expanded-demo', 'fa', 'مهمان‌خانه حیاط انار قندهار - نمایشی', 'اقامتگاه حیاط‌دار خیالی برای آزمایش جستجوی قندهار و رزرو خانوادگی.', 'این یک رکورد نمایشی اقامت در قندهار است. نام، نرخ، خدمات و موجودی این مکان خیالی است. وضعیت فعلی سفر را بررسی کنید و تنها با ارائه‌دهنده معتبر رزرو کنید.', 'مهمان‌خانه حیاط‌دار', 'مرکز قندهار'),
    ('kandahar-pomegranate-courtyard-expanded-demo', 'ps', 'د کندهار د انارو انګړ مېلمستون - ازمايښتي', 'د کندهار د لټون او کورنۍ بک کولو لپاره خيالي انګړ لرونکی استوګنځای.', 'دا په کندهار کې د استوګنې ازمايښتي ریکارډ دی. نوم، بيې، خدمتونه او موجوديت يې خيالي دي. د سفر اوسنی حالت وڅېړئ او يوازې له باوري وړاندې کوونکي سره بک وکړئ.', 'انګړ لرونکی مېلمستون', 'د کندهار مرکز'),
    ('jalalabad-riverside-guesthouse-expanded-demo', 'en', 'Jalalabad Riverside Guesthouse - Demo', 'A fictional guesthouse record for a warm-climate stay in Jalalabad.', 'Demo accommodation record in Jalalabad. It does not represent a real operating business. Verify transport, local guidance, rates, and availability before travel.', 'Guesthouse', 'Jalalabad'),
    ('jalalabad-riverside-guesthouse-expanded-demo', 'fa', 'مهمان‌خانه کنار رود جلال‌آباد - نمایشی', 'رکورد خیالی مهمان‌خانه برای اقامت در آب‌وهوای گرم جلال‌آباد.', 'این رکورد نمایشی اقامت در جلال‌آباد است و نماینده یک کسب‌وکار واقعی نیست. پیش از سفر، ترانسپورت، راهنمایی محلی، نرخ و موجودی را بررسی کنید.', 'مهمان‌خانه', 'جلال‌آباد'),
    ('jalalabad-riverside-guesthouse-expanded-demo', 'ps', 'د جلال اباد د سيند غاړې مېلمستون - ازمايښتي', 'د جلال اباد په توده هوا کې د استوګنې لپاره خيالي مېلمستون.', 'دا په جلال اباد کې د استوګنې ازمايښتي ریکارډ دی او ريښتينی کاروبار نه دی. له سفر مخکې ترانسپورت، ځايي لارښوونې، بيې او موجوديت وڅېړئ.', 'مېلمستون', 'جلال اباد'),
    ('ghazni-caravan-rest-expanded-demo', 'en', 'Ghazni Caravan Rest - Demo', 'A fictional compact stay for testing heritage-trip planning in Ghazni.', 'Demo accommodation record in Ghazni. All commercial details are fictional and must not be treated as live inventory. Confirm access and services locally.', 'Roadside inn', 'Ghazni city'),
    ('ghazni-caravan-rest-expanded-demo', 'fa', 'استراحتگاه کاروان غزنی - نمایشی', 'اقامتگاه کوچک خیالی برای آزمایش برنامه‌ریزی سفر فرهنگی در غزنی.', 'این یک رکورد نمایشی اقامت در غزنی است. همه جزئیات تجاری خیالی است و نباید موجودی واقعی پنداشته شود. دسترسی و خدمات را در محل تأیید کنید.', 'مهمان‌سرای بین‌راهی', 'شهر غزنی'),
    ('ghazni-caravan-rest-expanded-demo', 'ps', 'د غزني کاروان تمځای - ازمايښتي', 'په غزني کې د کلتوري سفر د پلان لپاره خيالي کوچنی استوګنځای.', 'دا په غزني کې د استوګنې ازمايښتي ریکارډ دی. ټول سوداګريز معلومات خيالي دي او ژوندی موجوديت نه ښيي. لاسرسی او خدمتونه په سيمه کې تاييد کړئ.', 'لارې غاړې مېلمستون', 'غزني ښار'),
    ('lashkar-gah-garden-inn-expanded-demo', 'en', 'Lashkar Gah Garden Inn - Demo', 'A fictional garden stay for testing southern Afghanistan discovery.', 'Demo accommodation record in Lashkar Gah. The property and all booking details are fictional. Check current conditions and use a verified local provider for real travel.', 'Garden inn', 'Lashkar Gah'),
    ('lashkar-gah-garden-inn-expanded-demo', 'fa', 'مهمان‌سرای باغ لشکرگاه - نمایشی', 'اقامتگاه باغ‌دار خیالی برای آزمایش جستجو در جنوب افغانستان.', 'این رکورد نمایشی اقامت در لشکرگاه است. مکان و همه جزئیات رزرو خیالی است. برای سفر واقعی، وضعیت فعلی را بررسی کنید و از ارائه‌دهنده معتبر محلی استفاده کنید.', 'مهمان‌سرای باغ‌دار', 'لشکرگاه'),
    ('lashkar-gah-garden-inn-expanded-demo', 'ps', 'د لښکرګاه باغ مېلمستون - ازمايښتي', 'د افغانستان د سوېل د لټون لپاره خيالي باغ لرونکی استوګنځای.', 'دا په لښکرګاه کې د استوګنې ازمايښتي ریکارډ دی. ځای او د بک کولو ټول معلومات خيالي دي. د ريښتيني سفر لپاره اوسنی حالت وڅېړئ او له باوري ځايي وړاندې کوونکي کار واخلئ.', 'باغ لرونکی مېلمستون', 'لښکرګاه'),
    ('samangan-mountain-guesthouse-expanded-demo', 'en', 'Samangan Mountain Guesthouse - Demo', 'A fictional simple stay for testing routes around Samangan.', 'Demo accommodation record in Samangan. It is not a real lodging recommendation. Verify roads, access, rates, and availability directly before making plans.', 'Mountain guesthouse', 'Samangan city'),
    ('samangan-mountain-guesthouse-expanded-demo', 'fa', 'مهمان‌خانه کوهستان سمنگان - نمایشی', 'اقامتگاه ساده خیالی برای آزمایش مسیرهای اطراف سمنگان.', 'این رکورد نمایشی اقامت در سمنگان است و پیشنهاد یک اقامتگاه واقعی نیست. راه‌ها، دسترسی، نرخ و موجودی را پیش از برنامه‌ریزی مستقیم بررسی کنید.', 'مهمان‌خانه کوهستانی', 'شهر سمنگان'),
    ('samangan-mountain-guesthouse-expanded-demo', 'ps', 'د سمنګان غرنی مېلمستون - ازمايښتي', 'د سمنګان شاوخوا لارو د ازموينې لپاره خيالي ساده استوګنځای.', 'دا په سمنګان کې د استوګنې ازمايښتي ریکارډ دی او د ريښتيني مېلمستون سپارښتنه نه ده. لارې، لاسرسی، بيې او موجوديت له پلان مخکې په مستقيم ډول تاييد کړئ.', 'غرنی مېلمستون', 'سمنګان ښار')
) as v(slug, locale, title, summary, description, category, address)
join public.hotels h on h.slug = v.slug
on conflict (hotel_id, locale) do update set
  title = excluded.title, summary = excluded.summary, description = excluded.description,
  category = excluded.category, address = excluded.address;

insert into public.hotel_amenities (hotel_id, amenity_id)
select h.id, a.id
from (
  values
    ('kandahar-pomegranate-courtyard-expanded-demo', 'wifi'), ('kandahar-pomegranate-courtyard-expanded-demo', 'breakfast'), ('kandahar-pomegranate-courtyard-expanded-demo', 'family-rooms'), ('kandahar-pomegranate-courtyard-expanded-demo', 'garden'), ('kandahar-pomegranate-courtyard-expanded-demo', 'air-conditioning'),
    ('jalalabad-riverside-guesthouse-expanded-demo', 'wifi'), ('jalalabad-riverside-guesthouse-expanded-demo', 'breakfast'), ('jalalabad-riverside-guesthouse-expanded-demo', 'parking'), ('jalalabad-riverside-guesthouse-expanded-demo', 'air-conditioning'), ('jalalabad-riverside-guesthouse-expanded-demo', 'private-bathroom'),
    ('ghazni-caravan-rest-expanded-demo', 'parking'), ('ghazni-caravan-rest-expanded-demo', 'tea-service'), ('ghazni-caravan-rest-expanded-demo', 'heating'), ('ghazni-caravan-rest-expanded-demo', 'luggage-storage'),
    ('lashkar-gah-garden-inn-expanded-demo', 'wifi'), ('lashkar-gah-garden-inn-expanded-demo', 'restaurant'), ('lashkar-gah-garden-inn-expanded-demo', 'garden'), ('lashkar-gah-garden-inn-expanded-demo', 'air-conditioning'), ('lashkar-gah-garden-inn-expanded-demo', 'accessible-entry'),
    ('samangan-mountain-guesthouse-expanded-demo', 'breakfast'), ('samangan-mountain-guesthouse-expanded-demo', 'tea-service'), ('samangan-mountain-guesthouse-expanded-demo', 'heating'), ('samangan-mountain-guesthouse-expanded-demo', 'local-guide'), ('samangan-mountain-guesthouse-expanded-demo', 'private-bathroom')
) as v(hotel_slug, amenity_slug)
join public.hotels h on h.slug = v.hotel_slug
join public.amenities a on a.slug = v.amenity_slug
on conflict do nothing;

insert into public.attractions (slug, city_id, latitude, longitude, is_active)
select v.slug, c.id, v.latitude, v.longitude, true
from (
  values
    ('band-e-amir-national-park-expanded-demo', 'bamyan', 'bamyan', 34.840300::numeric, 67.230800::numeric),
    ('minaret-of-jam-expanded-demo', 'ghor', 'jam', 34.396700::numeric, 64.515800::numeric),
    ('ancient-city-of-balkh-expanded-demo', 'balkh', 'balkh', 36.758000::numeric, 66.898600::numeric),
    ('gawhar-shad-mausoleum-expanded-demo', 'herat', 'herat', 34.363000::numeric, 62.189000::numeric),
    ('darul-aman-palace-expanded-demo', 'kabul', 'kabul', 34.465000::numeric, 69.119000::numeric),
    ('takht-e-rostam-samangan-expanded-demo', 'samangan', 'samangan', 36.231400::numeric, 68.005600::numeric),
    ('qala-e-bost-expanded-demo', 'helmand', 'lashkar-gah', 31.565600::numeric, 64.364700::numeric)
) as v(slug, province_slug, city_slug, latitude, longitude)
join public.provinces p on p.slug = v.province_slug
join public.cities c on c.province_id = p.id and c.slug = v.city_slug
on conflict (slug) do update set
  city_id = excluded.city_id, latitude = excluded.latitude, longitude = excluded.longitude, is_active = true;

insert into public.attraction_translations (attraction_id, locale, title, summary, description, category)
select a.id, v.locale::public.app_locale, v.title, v.summary, v.description, v.category
from (
  values
    ('band-e-amir-national-park-expanded-demo', 'en', 'Band-e Amir', 'A highland lake landscape in Bamyan Province and an Afghan national park.', 'Band-e Amir is a chain of high-altitude lakes in the central highlands and appears on Afghanistan''s UNESCO Tentative List. Access and conservation conditions can change; use local guidance.', 'Natural landscape'),
    ('band-e-amir-national-park-expanded-demo', 'fa', 'بند امیر', 'چشم‌انداز دریاچه‌های کوهستانی در ولایت بامیان و پارک ملی افغانستان.', 'بند امیر مجموعه‌ای از دریاچه‌های مرتفع در ارتفاعات مرکزی است و در فهرست آزمایشی یونسکو برای افغانستان قرار دارد. وضعیت دسترسی و حفاظت ممکن است تغییر کند؛ از راهنمایی محلی پیروی کنید.', 'چشم‌انداز طبیعی'),
    ('band-e-amir-national-park-expanded-demo', 'ps', 'بند امير', 'په باميان ولايت کې د لوړو جهيلونو منظره او د افغانستان ملي پارک.', 'بند امير په مرکزي لوړو کې د جهيلونو لړۍ ده او د افغانستان د يونسکو په ازمايښتي نوملړ کې دی. د لاسرسي او ساتنې حالت بدلېدای شي؛ ځايي لارښوونې تعقيب کړئ.', 'طبيعي منظره'),
    ('minaret-of-jam-expanded-demo', 'en', 'Minaret and Archaeological Remains of Jam', 'A 12th-century minaret and UNESCO World Heritage property in Ghor Province.', 'The Minaret of Jam stands in a remote river valley with associated archaeological remains. It is on the World Heritage in Danger list; protect the site and verify access before travel.', 'World Heritage site'),
    ('minaret-of-jam-expanded-demo', 'fa', 'منار و بقایای باستانی جام', 'منار سده دوازدهم و اثر میراث جهانی یونسکو در ولایت غور.', 'منار جام در دره‌ای دورافتاده در کنار رود با بقایای باستانی مرتبط قرار دارد. این اثر در فهرست میراث جهانی در خطر است؛ از محل حفاظت کنید و پیش از سفر دسترسی را بررسی کنید.', 'اثر میراث جهانی'),
    ('minaret-of-jam-expanded-demo', 'ps', 'د جام منار او لرغوني پاتې شوني', 'په غور ولايت کې د دولسمې پېړۍ منار او د يونسکو نړيوال ميراث.', 'د جام منار په يوې لرې پرتې سيندي درې کې له اړوندو لرغونو پاتې شونو سره ولاړ دی. دا د خطر سره مخ نړيوال ميراث په نوملړ کې دی؛ ځای وساتئ او له سفر مخکې لاسرسی تاييد کړئ.', 'د نړيوال ميراث ځای'),
    ('ancient-city-of-balkh-expanded-demo', 'en', 'Ancient City of Balkh', 'The extensive archaeological landscape of ancient Bactria near modern Balkh.', 'Ancient Balkh is included on Afghanistan''s UNESCO Tentative List. The wider landscape contains fragile heritage remains, so visitors should follow protection rules and current local access guidance.', 'Archaeological landscape'),
    ('ancient-city-of-balkh-expanded-demo', 'fa', 'شهر باستانی بلخ', 'چشم‌انداز گسترده باستانی باختر کهن در نزدیکی بلخ امروزی.', 'بلخ باستان در فهرست آزمایشی یونسکو برای افغانستان قرار دارد. این چشم‌انداز دارای بقایای آسیب‌پذیر میراثی است؛ مقررات حفاظت و راهنمایی فعلی دسترسی محلی را رعایت کنید.', 'چشم‌انداز باستانی'),
    ('ancient-city-of-balkh-expanded-demo', 'ps', 'د بلخ لرغونی ښار', 'د اوسني بلخ ترڅنګ د لرغوني باختر پراخه لرغونپوهنيزه منظره.', 'لرغونی بلخ د افغانستان د يونسکو په ازمايښتي نوملړ کې دی. پراخه سيمه نازک ميراثي پاتې شوني لري؛ د ساتنې اصول او د ځايي لاسرسي اوسنۍ لارښوونې مراعت کړئ.', 'لرغونپوهنيزه منظره'),
    ('gawhar-shad-mausoleum-expanded-demo', 'en', 'Gawhar Shad Mausoleum', 'A Timurid-era monument within Herat''s historic Musalla area.', 'The mausoleum is part of Herat''s important historic urban landscape. Conservation work and visitor access may change, so confirm arrangements locally and respect the site.', 'Timurid heritage'),
    ('gawhar-shad-mausoleum-expanded-demo', 'fa', 'آرامگاه گوهرشاد', 'بنای دوره تیموری در مجموعه تاریخی مصلی هرات.', 'آرامگاه بخشی از چشم‌انداز مهم تاریخی شهر هرات است. کارهای حفاظتی و دسترسی بازدیدکنندگان ممکن است تغییر کند؛ ترتیبات را در محل بررسی کنید و به اثر احترام بگذارید.', 'میراث تیموری'),
    ('gawhar-shad-mausoleum-expanded-demo', 'ps', 'د ګوهرشاد مقبره', 'د هرات په تاريخي مصلی سيمه کې د تيموري دورې ودانۍ.', 'مقبره د هرات د مهم تاريخي ښاري منظر برخه ده. د ساتنې کار او د ليدونکو لاسرسی بدلېدای شي؛ ترتيبات په سيمه کې تاييد او د ځای درناوی وکړئ.', 'تيموري ميراث'),
    ('darul-aman-palace-expanded-demo', 'en', 'Darul Aman Palace', 'A prominent 20th-century palace in southwest Kabul.', 'Darul Aman Palace is a major landmark in Kabul''s modern history. Public access and opening arrangements can change; check current official and local guidance before visiting.', 'Modern heritage'),
    ('darul-aman-palace-expanded-demo', 'fa', 'قصر دارالامان', 'قصر شاخص سده بیستم در جنوب‌غرب کابل.', 'قصر دارالامان از بناهای مهم تاریخ معاصر کابل است. دسترسی عمومی و زمان بازدید ممکن است تغییر کند؛ پیش از رفتن، راهنمایی رسمی و محلی فعلی را بررسی کنید.', 'میراث معاصر'),
    ('darul-aman-palace-expanded-demo', 'ps', 'د دارالامان ماڼۍ', 'د کابل په سوېل لوېديځ کې د شلمې پېړۍ مشهوره ماڼۍ.', 'د دارالامان ماڼۍ د کابل د معاصر تاريخ يوه مهمه نښه ده. عام لاسرسی او د پرانيستې ترتيبات بدلېدای شي؛ له ليدنې مخکې اوسنۍ رسمي او ځايي لارښوونې وڅېړئ.', 'معاصر ميراث'),
    ('takht-e-rostam-samangan-expanded-demo', 'en', 'Takht-e Rostam, Samangan', 'A rock-cut Buddhist stupa and monastery complex near Samangan.', 'Takht-e Rostam is an archaeological site carved into the rock near Samangan. Protect fragile surfaces, avoid climbing, and confirm current access with local authorities.', 'Buddhist archaeology'),
    ('takht-e-rostam-samangan-expanded-demo', 'fa', 'تخت رستم سمنگان', 'مجموعه استوپا و صومعه بودایی تراشیده‌شده در سنگ در نزدیکی سمنگان.', 'تخت رستم یک محوطه باستانی سنگ‌تراش در نزدیکی سمنگان است. از سطوح آسیب‌پذیر حفاظت کنید، بالا نروید و دسترسی فعلی را با مسئولان محلی بررسی کنید.', 'باستان‌شناسی بودایی'),
    ('takht-e-rostam-samangan-expanded-demo', 'ps', 'د سمنګان تخت رستم', 'سمنګان ته نږدې په ډبره کې کيندل شوی بودايي ستوپه او صومعه.', 'تخت رستم سمنګان ته نږدې په ډبره کې کيندل شوی لرغونی ځای دی. نازکې سطحې وساتئ، مه خېژئ او اوسنی لاسرسی له ځايي چارواکو سره تاييد کړئ.', 'بودايي لرغونپوهنه'),
    ('qala-e-bost-expanded-demo', 'en', 'Qala-e Bost', 'Historic fortress remains near Lashkar Gah and the Helmand River.', 'Qala-e Bost is an archaeological landmark associated with the historic settlement of Bost. Follow local access rules, protect masonry and surfaces, and do not rely on the map point for navigation.', 'Fortress ruins'),
    ('qala-e-bost-expanded-demo', 'fa', 'قلعه بست', 'بقایای قلعه تاریخی در نزدیکی لشکرگاه و رود هلمند.', 'قلعه بست یک بنای باستانی مرتبط با شهر تاریخی بست است. مقررات دسترسی محلی را رعایت کنید، از دیوارها و سطوح حفاظت کنید و برای مسیریابی تنها به نقطه نقشه تکیه نکنید.', 'ویرانه قلعه'),
    ('qala-e-bost-expanded-demo', 'ps', 'د بست کلا', 'لښکرګاه او هلمند سيند ته نږدې د تاريخي کلا پاتې شوني.', 'د بست کلا د بست له تاريخي ښار سره تړلی لرغونی ځای دی. د ځايي لاسرسي اصول مراعت کړئ، دېوالونه او سطحې وساتئ او د لارې موندلو لپاره يوازې د نقشې پر ټکي تکيه مه کوئ.', 'د کلا کنډوالې')
) as v(slug, locale, title, summary, description, category)
join public.attractions a on a.slug = v.slug
on conflict (attraction_id, locale) do update set
  title = excluded.title, summary = excluded.summary, description = excluded.description, category = excluded.category;

-- SQL Editor cannot upload private Storage objects. Upload licensed images through /admin
-- before inserting image metadata; do not create hotel_images or attraction_images rows here.

do $$
declare
  demo_user_id uuid;
  completed_kandahar_id constant uuid := 'd1000001-0000-4000-8000-000000000001';
  completed_jalalabad_id constant uuid := 'd1000002-0000-4000-8000-000000000002';
  confirmed_ghazni_id constant uuid := 'd1000003-0000-4000-8000-000000000003';
  pending_lashkar_gah_id constant uuid := 'd1000004-0000-4000-8000-000000000004';
  rejected_samangan_id constant uuid := 'd1000005-0000-4000-8000-000000000005';
begin
  select id into demo_user_id from public.profiles where id::text = current_setting('app.demo_user_id');

  insert into public.availability_blocks (id, hotel_id, check_in, check_out, note, created_by)
  select v.id::uuid, h.id, v.check_in, v.check_out, v.note, demo_user_id
  from (
    values
      ('b1000001-0000-4000-8000-000000000001', 'kandahar-pomegranate-courtyard-expanded-demo', current_date + 12, current_date + 15, 'Demo maintenance block: inspect cooling and courtyard rooms.'),
      ('b1000002-0000-4000-8000-000000000002', 'jalalabad-riverside-guesthouse-expanded-demo', current_date + 40, current_date + 43, 'Demo group hold: verify directly before accepting another request.'),
      ('b1000003-0000-4000-8000-000000000003', 'samangan-mountain-guesthouse-expanded-demo', current_date + 70, current_date + 72, 'Demo maintenance block: inspect heating and water service.')
  ) as v(id, hotel_slug, check_in, check_out, note)
  join public.hotels h on h.slug = v.hotel_slug
  on conflict (id) do nothing;

  insert into public.bookings (
    id, hotel_id, user_id, guest_name, contact_email, contact_phone, guest_count,
    check_in, check_out, status, confirmed_at, confirmed_by, request_token, created_at
  )
  select completed_kandahar_id, id, demo_user_id, 'Expanded Demo Traveler', 'expanded.demo@example.com',
    '+93 700 000 100', 3, current_date + 4, current_date + 7, 'confirmed', timezone('utc', now()), demo_user_id,
    'd1000001-1000-4000-8000-000000000001', timezone('utc', now()) - interval '80 days'
  from public.hotels where slug = 'kandahar-pomegranate-courtyard-expanded-demo'
  on conflict (id) do nothing;

  update public.bookings
  set check_in = current_date - 75, check_out = current_date - 72,
    status = 'completed', completed_at = timezone('utc', now()) - interval '70 days', completed_by = demo_user_id
  where id = completed_kandahar_id and status = 'confirmed';

  insert into public.bookings (
    id, hotel_id, user_id, guest_name, contact_email, contact_phone, guest_count,
    check_in, check_out, status, confirmed_at, confirmed_by, request_token, created_at
  )
  select completed_jalalabad_id, id, demo_user_id, 'Expanded Demo Traveler', 'expanded.demo@example.com',
    '+93 700 000 100', 2, current_date + 8, current_date + 10, 'confirmed', timezone('utc', now()), demo_user_id,
    'd1000002-1000-4000-8000-000000000002', timezone('utc', now()) - interval '55 days'
  from public.hotels where slug = 'jalalabad-riverside-guesthouse-expanded-demo'
  on conflict (id) do nothing;

  update public.bookings
  set check_in = current_date - 50, check_out = current_date - 48,
    status = 'completed', completed_at = timezone('utc', now()) - interval '47 days', completed_by = demo_user_id
  where id = completed_jalalabad_id and status = 'confirmed';

  insert into public.bookings (
    id, hotel_id, user_id, guest_name, contact_email, contact_phone, guest_count,
    check_in, check_out, status, confirmed_at, confirmed_by, request_token, created_at
  )
  select confirmed_ghazni_id, id, demo_user_id, 'Expanded Demo Traveler', 'expanded.demo@example.com',
    '+93 700 000 100', 2, current_date + 25, current_date + 28, 'confirmed', timezone('utc', now()), demo_user_id,
    'd1000003-1000-4000-8000-000000000003', timezone('utc', now()) - interval '3 hours'
  from public.hotels where slug = 'ghazni-caravan-rest-expanded-demo'
  on conflict (id) do nothing;

  insert into public.bookings (
    id, hotel_id, user_id, guest_name, contact_email, contact_phone, guest_count,
    check_in, check_out, status, request_token, created_at
  )
  select pending_lashkar_gah_id, id, demo_user_id, 'Expanded Demo Family', 'expanded.family@example.com',
    '+93 700 000 101', 4, current_date + 55, current_date + 58, 'pending',
    'd1000004-1000-4000-8000-000000000004', timezone('utc', now()) - interval '2 hours'
  from public.hotels where slug = 'lashkar-gah-garden-inn-expanded-demo'
  on conflict (id) do nothing;

  insert into public.bookings (
    id, hotel_id, user_id, guest_name, contact_email, contact_phone, guest_count,
    check_in, check_out, status, rejection_reason, rejected_at, rejected_by, request_token, created_at
  )
  select rejected_samangan_id, id, demo_user_id, 'Expanded Demo Traveler', 'expanded.demo@example.com',
    '+93 700 000 100', 2, current_date + 34, current_date + 37, 'rejected',
    'Demo record: the requested room type is unavailable. Please select another date.',
    timezone('utc', now()), demo_user_id, 'd1000005-1000-4000-8000-000000000005',
    timezone('utc', now()) - interval '90 minutes'
  from public.hotels where slug = 'samangan-mountain-guesthouse-expanded-demo'
  on conflict (id) do nothing;

  insert into public.reviews (id, booking_id, hotel_id, user_id, rating, title, body, is_visible)
  select v.id::uuid, b.id, b.hotel_id, demo_user_id, v.rating, v.title, v.body, true
  from (
    values
      ('e1000001-0000-4000-8000-000000000001', completed_kandahar_id, 4::smallint, 'Demo review: peaceful courtyard', 'Demo feedback for a completed-stay workflow. Replace with genuine guest feedback only after a verified stay.'),
      ('e1000002-0000-4000-8000-000000000002', completed_jalalabad_id, 5::smallint, 'Demo review: helpful family layout', 'Demo feedback used to show a second rating and review card. It does not describe a real property or stay.')
  ) as v(id, booking_id, rating, title, body)
  join public.bookings b on b.id = v.booking_id
  on conflict (booking_id) do nothing;

  insert into public.favorites (id, user_id, hotel_id)
  select 'f1000001-0000-4000-8000-000000000001', demo_user_id, id
  from public.hotels where slug = 'kandahar-pomegranate-courtyard-expanded-demo'
  on conflict (user_id, hotel_id) where hotel_id is not null do nothing;

  insert into public.favorites (id, user_id, hotel_id)
  select 'f1000002-0000-4000-8000-000000000002', demo_user_id, id
  from public.hotels where slug = 'samangan-mountain-guesthouse-expanded-demo'
  on conflict (user_id, hotel_id) where hotel_id is not null do nothing;

  insert into public.favorites (id, user_id, attraction_id)
  select 'f1000003-0000-4000-8000-000000000003', demo_user_id, id
  from public.attractions where slug = 'band-e-amir-national-park-expanded-demo'
  on conflict (user_id, attraction_id) where attraction_id is not null do nothing;

  insert into public.favorites (id, user_id, attraction_id)
  select 'f1000004-0000-4000-8000-000000000004', demo_user_id, id
  from public.attractions where slug = 'minaret-of-jam-expanded-demo'
  on conflict (user_id, attraction_id) where attraction_id is not null do nothing;

  insert into public.contact_inquiries (id, user_id, sender_name, sender_email, message, status, admin_note)
  values
    ('c1000001-0000-4000-8000-000000000001', demo_user_id, 'Expanded demo traveler', 'expanded.demo@example.com', 'Demo inquiry: Which room layout is suitable for three adults?', 'new', null),
    ('c1000002-0000-4000-8000-000000000002', demo_user_id, 'Expanded demo family', 'expanded.family@example.com', 'Demo inquiry: Please confirm whether step-free entry is currently available.', 'new', null),
    ('c1000003-0000-4000-8000-000000000003', demo_user_id, 'Expanded demo heritage visitor', 'expanded.heritage@example.com', 'Demo inquiry: What local access guidance should we check before visiting?', 'in_progress', 'Demo note: verify current information before replying.'),
    ('c1000004-0000-4000-8000-000000000004', demo_user_id, 'Expanded demo traveler', 'expanded.demo@example.com', 'Demo inquiry: Thank you for explaining the pay-at-property process.', 'closed', 'Demo note: closed after providing general booking guidance.')
  on conflict (id) do nothing;

  -- Booking triggers create outbox rows. Mark them sent so no configured scheduler can
  -- deliver to demo addresses. Added status rows exercise confirmation/rejection history.
  update public.notification_outbox
  set status = 'sent', attempts = 0, provider_message_id = 'expanded-demo-not-sent',
    sent_at = timezone('utc', now())
  where booking_id in (
    completed_kandahar_id, completed_jalalabad_id, confirmed_ghazni_id,
    pending_lashkar_gah_id, rejected_samangan_id
  ) and status in ('pending', 'failed');

  insert into public.notification_outbox
    (id, booking_id, event, recipient_email, locale, status, attempts, provider_message_id, sent_at)
  values
    ('a1000001-0000-4000-8000-000000000001', confirmed_ghazni_id, 'booking_confirmed', 'expanded.demo@example.com', 'en', 'sent', 0, 'expanded-demo-not-sent', timezone('utc', now())),
    ('a1000002-0000-4000-8000-000000000002', rejected_samangan_id, 'booking_rejected', 'expanded.demo@example.com', 'en', 'sent', 0, 'expanded-demo-not-sent', timezone('utc', now()))
  on conflict (booking_id, event) do nothing;
end;
$$;

commit;

-- Optional checks after the transaction. Expected expanded-seed catalog counts are 5 and 7.
-- select count(*) as expanded_hotels from public.hotels where slug like '%-expanded-demo';
-- select count(*) as expanded_attractions from public.attractions where slug like '%-expanded-demo';
-- select status, count(*) from public.bookings where id::text like 'd100000%' group by status order by status;
-- select count(*) as expanded_translations from (
--   select hotel_id as listing_id, locale from public.hotel_translations ht join public.hotels h on h.id = ht.hotel_id where h.slug like '%-expanded-demo'
--   union all
--   select attraction_id, locale from public.attraction_translations at join public.attractions a on a.id = at.attraction_id where a.slug like '%-expanded-demo'
-- ) translations;
-- select 'hotels' as listing_type, slug, latitude, longitude from public.hotels where slug like '%-expanded-demo'
-- union all
-- select 'attractions', slug, latitude, longitude from public.attractions where slug like '%-expanded-demo'
-- order by listing_type, slug;
