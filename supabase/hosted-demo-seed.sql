-- Hosted Supabase SQL Editor demo seed.
-- Prerequisite: apply every migration first, create one test Auth user, then replace
-- REPLACE_WITH_EXISTING_PROFILE_UUID below with that user's public.profiles.id.
-- This script never creates auth.users, changes profiles, grants administrator access,
-- uploads Storage objects, or sends email. It is rerunnable for its catalog data.
-- Every seeded hotel and attraction includes a valid latitude/longitude pair so the
-- interactive MapLibre map and administrator coordinate editor have demo data to use.
-- Geographic and heritage entries use real Afghan places. Accommodation names, prices,
-- availability, guest details, inquiries, and reviews are clearly marked demo content.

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
  ('balkh', 'Balkh', 'بلخ', 'بلخ')
on conflict (slug) do update set
  name_en = excluded.name_en, name_fa = excluded.name_fa, name_ps = excluded.name_ps;

insert into public.cities (province_id, slug, name_en, name_fa, name_ps)
select p.id, v.slug, v.name_en, v.name_fa, v.name_ps
from (
  values
    ('kabul', 'kabul', 'Kabul', 'کابل', 'کابل'),
    ('herat', 'herat', 'Herat', 'هرات', 'هرات'),
    ('bamyan', 'bamyan', 'Bamyan', 'بامیان', 'بامیان'),
    ('balkh', 'mazar-i-sharif', 'Mazar-i-Sharif', 'مزار شریف', 'مزار شریف')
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
  ('tea-service', 'Tea service', 'چای‌خانه', 'د چای خدمت'),
  ('heating', 'Heating', 'گرمایش', 'تودوخه'),
  ('garden', 'Garden or courtyard', 'باغ یا حیاط', 'باغ يا انګړ'),
  ('luggage-storage', 'Luggage storage', 'نگهداری بار', 'د سامان ساتنه'),
  ('accessible-entry', 'Step-free entrance', 'ورودی بدون پله', 'بې زينې ننوتل'),
  ('local-guide', 'Local guide desk', 'میز راهنمای محلی', 'د ځايي لارښود مېز')
on conflict (slug) do update set
  name_en = excluded.name_en, name_fa = excluded.name_fa, name_ps = excluded.name_ps;

insert into public.hotels
  (slug, city_id, star_rating, base_price_afn, max_guests, latitude, longitude, is_active)
select v.slug, c.id, v.star_rating, v.base_price_afn, v.max_guests, v.latitude, v.longitude, true
from (
  values
    ('kabul-garden-residence-demo', 'kabul', 'kabul', 3.5::numeric, 5200, 4, 34.523600::numeric, 69.169900::numeric),
    ('herat-old-city-guesthouse-demo', 'herat', 'herat', 3.0::numeric, 3900, 3, 34.349300::numeric, 62.199300::numeric),
    ('bamyan-valley-lodge-demo', 'bamyan', 'bamyan', 3.0::numeric, 4600, 4, 34.821800::numeric, 67.825300::numeric),
    ('mazar-courtyard-inn-demo', 'balkh', 'mazar-i-sharif', 3.0::numeric, 4100, 3, 36.706900::numeric, 67.110900::numeric)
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
    ('kabul-garden-residence-demo', 'en', 'Kabul Garden Residence — Demo', 'A demo city stay near central Kabul for testing discovery and booking flows.', 'Demo accommodation record located in Kabul. Confirm all practical travel information, safety conditions, rates, and availability directly with a licensed provider before travel.', 'City hotel', 'Central Kabul'),
    ('kabul-garden-residence-demo', 'fa', 'اقامتگاه باغ کابل — نمایشی', 'اقامت شهری نمایشی در نزدیکی مرکز کابل برای آزمایش جستجو و رزرو.', 'این یک رکورد نمایشی در کابل است. پیش از سفر، اطلاعات عملی، وضعیت امنیت، نرخ و موجودی را مستقیم با ارائه‌دهنده مجاز تأیید کنید.', 'هتل شهری', 'مرکز کابل'),
    ('kabul-garden-residence-demo', 'ps', 'د کابل باغ استوګنځای — ازمايښتي', 'د لټون او بک کولو د ازموينې لپاره د کابل مرکز ته نږدې ازمايښتي استوګنځای.', 'دا په کابل کې يو ازمايښتي ریکارډ دی. له سفر مخکې عملي معلومات، امنيتي حالت، بيې او موجوديت له جواز لرونکي وړاندې کوونکي سره تاييد کړئ.', 'ښاري هوټل', 'د کابل مرکز'),
    ('herat-old-city-guesthouse-demo', 'en', 'Herat Old City Guesthouse — Demo', 'A demo guesthouse record near Herat’s historic core.', 'Demo accommodation record for exploring the Herat discovery experience. Herat’s historic centre includes the Citadel and Friday Mosque; verify current visitor access locally.', 'Guesthouse', 'Historic centre, Herat'),
    ('herat-old-city-guesthouse-demo', 'fa', 'مهمان‌خانه شهر کهن هرات — نمایشی', 'رکورد نمایشی مهمان‌خانه در نزدیکی بافت تاریخی هرات.', 'رکورد نمایشی برای تجربه جستجوی هرات. بخش تاریخی هرات شامل ارگ و مسجد جامع است؛ دسترسی فعلی بازدیدکنندگان را در محل بررسی کنید.', 'مهمان‌خانه', 'بافت تاریخی هرات'),
    ('herat-old-city-guesthouse-demo', 'ps', 'د هرات زاړه ښار مېلمستون — ازمايښتي', 'د هرات تاريخي مرکز ته نږدې د مېلمستون ازمايښتي ریکارډ.', 'د هرات د لټون تجربې لپاره ازمايښتي ریکارډ. د هرات تاريخي مرکز کلا او جامع جومات لري؛ اوسنی د ليدنې لاسرسی په سيمه کې تاييد کړئ.', 'مېلمستون', 'تاريخي مرکز، هرات'),
    ('bamyan-valley-lodge-demo', 'en', 'Bamyan Valley Lodge — Demo', 'A demo base for a planned visit to the Bamyan Valley.', 'Demo accommodation record. The Bamyan Valley is a UNESCO World Heritage property with archaeological sites; respect local guidance and protection measures.', 'Mountain lodge', 'Bamyan Valley'),
    ('bamyan-valley-lodge-demo', 'fa', 'اقامتگاه دره بامیان — نمایشی', 'پایگاه نمایشی برای برنامه‌ریزی بازدید از دره بامیان.', 'رکورد نمایشی اقامت. دره بامیان یک اثر میراث جهانی یونسکو با محوطه‌های باستانی است؛ راهنمایی محلی و تدابیر حفاظتی را رعایت کنید.', 'اقامتگاه کوهستانی', 'دره بامیان'),
    ('bamyan-valley-lodge-demo', 'ps', 'د باميانو درې لاج — ازمايښتي', 'د باميانو درې د سفر د پلان لپاره ازمايښتي بنسټ.', 'د استوګنې ازمايښتي ریکارډ. د باميانو دره د يونسکو نړيوال ميراث لرغوني ځایونه لري؛ ځايي لارښوونې او د ساتنې تدبيرونه مراعت کړئ.', 'غرنی لاج', 'د باميانو دره'),
    ('mazar-courtyard-inn-demo', 'en', 'Mazar Courtyard Inn — Demo', 'A demo city stay for visits around Mazar-i-Sharif.', 'Demo accommodation record for the northern city of Mazar-i-Sharif. Check local travel guidance and service availability before making plans.', 'Courtyard inn', 'Mazar-i-Sharif'),
    ('mazar-courtyard-inn-demo', 'fa', 'مهمان‌سرای حیاط مزار — نمایشی', 'اقامت شهری نمایشی برای بازدیدهای اطراف مزار شریف.', 'رکورد نمایشی اقامت برای شهر شمالی مزار شریف. پیش از برنامه‌ریزی، راهنمایی محلی سفر و موجودی خدمات را بررسی کنید.', 'مهمان‌سرای حیاط‌دار', 'مزار شریف'),
    ('mazar-courtyard-inn-demo', 'ps', 'د مزار انګړ مېلمستون — ازمايښتي', 'د مزار شريف شاوخوا ليدنو لپاره ازمايښتي ښاري استوګنځای.', 'د شمالي ښار مزار شريف لپاره د استوګنې ازمايښتي ریکارډ. له پلان مخکې د سفر ځايي لارښوونې او د خدماتو موجوديت وڅېړئ.', 'انګړ لرونکی مېلمستون', 'مزار شريف')
) as v(slug, locale, title, summary, description, category, address)
join public.hotels h on h.slug = v.slug
on conflict (hotel_id, locale) do update set
  title = excluded.title, summary = excluded.summary, description = excluded.description,
  category = excluded.category, address = excluded.address;

insert into public.hotel_amenities (hotel_id, amenity_id)
select h.id, a.id
from (
  values
    ('kabul-garden-residence-demo', 'wifi'), ('kabul-garden-residence-demo', 'breakfast'), ('kabul-garden-residence-demo', 'parking'), ('kabul-garden-residence-demo', 'restaurant'), ('kabul-garden-residence-demo', 'airport-transfer'),
    ('herat-old-city-guesthouse-demo', 'wifi'), ('herat-old-city-guesthouse-demo', 'breakfast'), ('herat-old-city-guesthouse-demo', 'tea-service'), ('herat-old-city-guesthouse-demo', 'local-guide'),
    ('bamyan-valley-lodge-demo', 'wifi'), ('bamyan-valley-lodge-demo', 'breakfast'), ('bamyan-valley-lodge-demo', 'heating'), ('bamyan-valley-lodge-demo', 'garden'),
    ('mazar-courtyard-inn-demo', 'wifi'), ('mazar-courtyard-inn-demo', 'breakfast'), ('mazar-courtyard-inn-demo', 'family-rooms'), ('mazar-courtyard-inn-demo', 'luggage-storage')
) as v(hotel_slug, amenity_slug)
join public.hotels h on h.slug = v.hotel_slug
join public.amenities a on a.slug = v.amenity_slug
on conflict do nothing;

insert into public.attractions (slug, city_id, latitude, longitude, is_active)
select v.slug, c.id, v.latitude, v.longitude, true
from (
  values
    ('gardens-of-babur', 'kabul', 'kabul', 34.503500::numeric, 69.158200::numeric),
    ('national-museum-of-afghanistan', 'kabul', 'kabul', 34.473900::numeric, 69.120800::numeric),
    ('herat-citadel', 'herat', 'herat', 34.348300::numeric, 62.199100::numeric),
    ('herat-friday-mosque', 'herat', 'herat', 34.347800::numeric, 62.204500::numeric),
    ('bamyan-valley', 'bamyan', 'bamyan', 34.822100::numeric, 67.826700::numeric),
    ('blue-mosque-mazar-i-sharif', 'balkh', 'mazar-i-sharif', 36.706900::numeric, 67.110900::numeric)
) as v(slug, province_slug, city_slug, latitude, longitude)
join public.provinces p on p.slug = v.province_slug
join public.cities c on c.province_id = p.id and c.slug = v.city_slug
on conflict (slug) do update set
  city_id = excluded.city_id, latitude = excluded.latitude, longitude = excluded.longitude, is_active = true;

insert into public.attraction_translations (attraction_id, locale, title, summary, description, category)
select a.id, v.locale::public.app_locale, v.title, v.summary, v.description, v.category
from (
  values
    ('gardens-of-babur', 'en', 'Gardens of Babur', 'Historic terraced gardens in Kabul.', 'Bagh-e Babur is a historic garden in Kabul and appears on Afghanistan’s UNESCO Tentative List. Confirm current opening arrangements before visiting.', 'Historic garden'),
    ('gardens-of-babur', 'fa', 'باغ بابر', 'باغ‌های تاریخی پلکانی در کابل.', 'باغ بابر یک باغ تاریخی در کابل است و در فهرست آزمایشی یونسکو برای افغانستان آمده است. پیش از بازدید، وضعیت فعلی بازگشایی را بررسی کنید.', 'باغ تاریخی'),
    ('gardens-of-babur', 'ps', 'د بابر باغونه', 'په کابل کې تاريخي زينې لرونکي باغونه.', 'د بابر باغ په کابل کې يو تاريخي باغ دی او د افغانستان د يونسکو په ازمايښتي نوملړ کې دی. له ليدنې مخکې د پرانيستې اوسنی حالت تاييد کړئ.', 'تاريخي باغ'),
    ('national-museum-of-afghanistan', 'en', 'National Museum of Afghanistan', 'A museum in Kabul with collections connected to Afghanistan’s cultural history.', 'The National Museum of Afghanistan is in Kabul. Check current public access, opening hours, and local guidance before travel.', 'Museum'),
    ('national-museum-of-afghanistan', 'fa', 'موزه ملی افغانستان', 'موزه‌ای در کابل با مجموعه‌هایی مرتبط با تاریخ فرهنگی افغانستان.', 'موزه ملی افغانستان در کابل قرار دارد. پیش از سفر، دسترسی عمومی، ساعت کاری و راهنمایی محلی را بررسی کنید.', 'موزه'),
    ('national-museum-of-afghanistan', 'ps', 'د افغانستان ملي موزيم', 'په کابل کې موزيم چې د افغانستان له کلتوري تاريخ سره تړلې ټولګې لري.', 'د افغانستان ملي موزيم په کابل کې دی. له سفر مخکې عام لاسرسی، کاري ساعتونه او ځايي لارښوونې وڅېړئ.', 'موزيم'),
    ('herat-citadel', 'en', 'Herat Citadel', 'A landmark in Herat’s historic urban landscape.', 'The Herat Citadel, also known as Qala Ikhtyaruddin, stands in the historic core of Herat. Conservation and access conditions can change; verify locally.', 'Fortress'),
    ('herat-citadel', 'fa', 'ارگ هرات', 'نمادی در بافت تاریخی شهر هرات.', 'ارگ هرات که به قلعه اختیارالدین نیز شناخته می‌شود، در قلب تاریخی هرات قرار دارد. شرایط حفاظت و دسترسی ممکن است تغییر کند؛ در محل بررسی کنید.', 'قلعه'),
    ('herat-citadel', 'ps', 'د هرات کلا', 'د هرات د تاريخي ښاري منظر يوه نښه.', 'د هرات کلا چې د اختيارالدين کلا هم بلل کېږي، د هرات په تاريخي مرکز کې ده. د ساتنې او لاسرسي شرايط بدلېدای شي؛ په سيمه کې يې تاييد کړئ.', 'کلا'),
    ('herat-friday-mosque', 'en', 'Friday Mosque of Herat', 'A major religious and architectural landmark in Herat.', 'The Friday Mosque is part of Herat’s historic urban fabric. Visitors should respect worship, dress, local rules, and current access arrangements.', 'Religious heritage'),
    ('herat-friday-mosque', 'fa', 'مسجد جامع هرات', 'یکی از بناهای مهم مذهبی و معماری در هرات.', 'مسجد جامع بخشی از بافت تاریخی هرات است. بازدیدکنندگان باید به عبادت، پوشش، مقررات محلی و شرایط فعلی دسترسی احترام بگذارند.', 'میراث مذهبی'),
    ('herat-friday-mosque', 'ps', 'د هرات جامع جومات', 'په هرات کې يو مهم مذهبي او معماري ځای.', 'جامع جومات د هرات د تاريخي جوړښت برخه ده. ليدونکي دې عبادت، جامې، ځايي اصول او د لاسرسي اوسني ترتيبات مراعت کړي.', 'مذهبي ميراث'),
    ('bamyan-valley', 'en', 'Bamyan Valley', 'A UNESCO World Heritage cultural landscape in Afghanistan’s central highlands.', 'The Bamyan Valley contains archaeological remains and cultural landscapes shaped by many centuries of history. Follow site protection guidance and local access rules.', 'Archaeological landscape'),
    ('bamyan-valley', 'fa', 'دره بامیان', 'چشم‌انداز فرهنگی میراث جهانی یونسکو در ارتفاعات مرکزی افغانستان.', 'دره بامیان دارای بقایای باستانی و چشم‌اندازهای فرهنگی از دوره‌های گوناگون تاریخی است. راهنمایی حفاظت از محل و مقررات دسترسی را رعایت کنید.', 'چشم‌انداز باستانی'),
    ('bamyan-valley', 'ps', 'د باميانو دره', 'د افغانستان په مرکزي لوړو کې د يونسکو نړيوال ميراث کلتوري منظر.', 'د باميانو دره د ډېرو پېړيو لرغوني پاتې شوني او کلتوري منظرونه لري. د ځای د ساتنې لارښوونې او ځايي د لاسرسي اصول مراعت کړئ.', 'لرغونپوهنيز منظر'),
    ('blue-mosque-mazar-i-sharif', 'en', 'Blue Mosque, Mazar-i-Sharif', 'A prominent religious landmark in Mazar-i-Sharif.', 'The Shrine of Hazrat Ali, commonly called the Blue Mosque, is a major religious site. Respect worshippers and confirm visitor access before attending.', 'Religious heritage'),
    ('blue-mosque-mazar-i-sharif', 'fa', 'روضه شریف، مزار شریف', 'یک بنای مذهبی شناخته‌شده در مزار شریف.', 'روضه حضرت علی که اغلب مسجد آبی نامیده می‌شود، مکان مهم مذهبی است. به عبادت‌کنندگان احترام بگذارید و پیش از بازدید دسترسی را بررسی کنید.', 'میراث مذهبی'),
    ('blue-mosque-mazar-i-sharif', 'ps', 'شنه جومات، مزار شريف', 'په مزار شريف کې يو مشهور مذهبي ځای.', 'د حضرت علي روضه چې ډېری وخت شنه جومات بلل کېږي، يو مهم مذهبي ځای دی. عبادت کوونکو ته درناوی وکړئ او له ورتلو مخکې د ليدنې لاسرسی تاييد کړئ.', 'مذهبي ميراث')
) as v(slug, locale, title, summary, description, category)
join public.attractions a on a.slug = v.slug
on conflict (attraction_id, locale) do update set
  title = excluded.title, summary = excluded.summary, description = excluded.description, category = excluded.category;

-- SQL Editor cannot upload private Storage objects. Upload licensed images through /admin
-- before inserting image metadata; do not create hotel_images or attraction_images rows here.

do $$
declare
  demo_user_id uuid;
  completed_booking_id constant uuid := '11111111-1111-4111-8111-111111111111';
  confirmed_booking_id constant uuid := '22222222-2222-4222-8222-222222222222';
  pending_booking_id constant uuid := '33333333-3333-4333-8333-333333333333';
  rejected_booking_id constant uuid := '44444444-4444-4444-8444-444444444444';
begin
  select id into demo_user_id from public.profiles where id::text = current_setting('app.demo_user_id');

  insert into public.availability_blocks (id, hotel_id, check_in, check_out, note, created_by)
  select 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', id, current_date + 12, current_date + 15,
    'Demo maintenance block: refresh rooms and inspect heating.', demo_user_id
  from public.hotels where slug = 'bamyan-valley-lodge-demo'
  on conflict (id) do nothing;

  insert into public.availability_blocks (id, hotel_id, check_in, check_out, note, created_by)
  select 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', id, current_date + 42, current_date + 45,
    'Demo private group hold. Confirm directly with the property before travel.', demo_user_id
  from public.hotels where slug = 'herat-old-city-guesthouse-demo'
  on conflict (id) do nothing;

  insert into public.bookings (
    id, hotel_id, user_id, guest_name, contact_email, contact_phone, guest_count,
    check_in, check_out, status, confirmed_at, confirmed_by, request_token, created_at
  )
  select completed_booking_id, id, demo_user_id, 'Demo Traveler', 'demo.traveler@example.com',
    '+93 700 000 000', 2, current_date + 4, current_date + 6, 'confirmed', timezone('utc', now()), demo_user_id,
    '11111111-1111-4111-8111-111111111112', timezone('utc', now()) - interval '50 days'
  from public.hotels where slug = 'kabul-garden-residence-demo'
  on conflict (id) do nothing;

  -- The initial insert must be future-dated to pass the booking request invariant.
  -- The update creates a completed historical stay for testing account history and reviews.
  update public.bookings
  set check_in = current_date - 45, check_out = current_date - 42,
    status = 'completed', completed_at = timezone('utc', now()) - interval '40 days', completed_by = demo_user_id
  where id = completed_booking_id and status = 'confirmed';

  insert into public.bookings (
    id, hotel_id, user_id, guest_name, contact_email, contact_phone, guest_count,
    check_in, check_out, status, confirmed_at, confirmed_by, request_token, created_at
  )
  select confirmed_booking_id, id, demo_user_id, 'Demo Traveler', 'demo.traveler@example.com',
    '+93 700 000 000', 2, current_date + 24, current_date + 27, 'confirmed', timezone('utc', now()), demo_user_id,
    '22222222-2222-4222-8222-222222222223', timezone('utc', now()) - interval '30 minutes'
  from public.hotels where slug = 'herat-old-city-guesthouse-demo'
  on conflict (id) do nothing;

  insert into public.bookings (
    id, hotel_id, user_id, guest_name, contact_email, contact_phone, guest_count,
    check_in, check_out, status, request_token, created_at
  )
  select pending_booking_id, id, demo_user_id, 'Demo Traveler', 'demo.traveler@example.com',
    '+93 700 000 000', 3, current_date + 60, current_date + 63, 'pending',
    '33333333-3333-4333-8333-333333333334', timezone('utc', now()) - interval '20 minutes'
  from public.hotels where slug = 'bamyan-valley-lodge-demo'
  on conflict (id) do nothing;

  insert into public.bookings (
    id, hotel_id, user_id, guest_name, contact_email, contact_phone, guest_count,
    check_in, check_out, status, rejection_reason, rejected_at, rejected_by, request_token, created_at
  )
  select rejected_booking_id, id, demo_user_id, 'Demo Traveler', 'demo.traveler@example.com',
    '+93 700 000 000', 2, current_date + 34, current_date + 36, 'rejected',
    'Demo record: requested dates are unavailable. Please choose another date.', timezone('utc', now()), demo_user_id,
    '44444444-4444-4444-8444-444444444445', timezone('utc', now()) - interval '10 minutes'
  from public.hotels where slug = 'mazar-courtyard-inn-demo'
  on conflict (id) do nothing;

  insert into public.reviews (id, booking_id, hotel_id, user_id, rating, title, body, is_visible)
  select '55555555-5555-4555-8555-555555555555', b.id, b.hotel_id, demo_user_id, 5,
    'Demo review: calm central stay',
    'This is a demo review for the completed-stay flow. Replace it with genuine guest feedback only after a real stay.', true
  from public.bookings b where b.id = completed_booking_id
  on conflict (booking_id) do nothing;

  insert into public.favorites (id, user_id, hotel_id)
  select '66666666-6666-4666-8666-666666666666', demo_user_id, id
  from public.hotels where slug = 'herat-old-city-guesthouse-demo'
  on conflict (user_id, hotel_id) where hotel_id is not null do nothing;

  insert into public.favorites (id, user_id, attraction_id)
  select '77777777-7777-4777-8777-777777777777', demo_user_id, id
  from public.attractions where slug = 'bamyan-valley'
  on conflict (user_id, attraction_id) where attraction_id is not null do nothing;

  insert into public.contact_inquiries (id, user_id, sender_name, sender_email, message, status, admin_note)
  values
    ('88888888-8888-4888-8888-888888888888', demo_user_id, 'Demo traveler', 'demo.traveler@example.com',
      'Demo inquiry: Is an airport transfer available on arrival? Please confirm with the selected provider.', 'new', null),
    ('99999999-9999-4999-8999-999999999999', demo_user_id, 'Demo family traveler', 'demo.family@example.com',
      'Demo inquiry: We need a family room and would like current local arrival guidance.', 'in_progress',
      'Demo note: reply only after checking current availability with the provider.'),
    ('aaaaaaaa-1111-4aaa-8aaa-aaaaaaaaaaaa', demo_user_id, 'Demo cultural visitor', 'demo.culture@example.com',
      'Demo inquiry: Thank you for the heritage visit information.', 'closed',
      'Demo note: closed after providing general visitor guidance.')
  on conflict (id) do nothing;

  -- Booking triggers create outbox rows. Mark all demo rows sent so a configured scheduler
  -- cannot deliver email to demo addresses. The extra rows exercise confirmation/rejection views.
  update public.notification_outbox
  set status = 'sent', attempts = 0, provider_message_id = 'demo-not-sent', sent_at = timezone('utc', now())
  where booking_id in (completed_booking_id, confirmed_booking_id, pending_booking_id, rejected_booking_id)
    and status in ('pending', 'failed');

  insert into public.notification_outbox
    (id, booking_id, event, recipient_email, locale, status, attempts, provider_message_id, sent_at)
  values
    ('bbbbbbbb-1111-4bbb-8bbb-bbbbbbbbbbbb', confirmed_booking_id, 'booking_confirmed',
      'demo.traveler@example.com', 'en', 'sent', 0, 'demo-not-sent', timezone('utc', now())),
    ('cccccccc-1111-4ccc-8ccc-cccccccccccc', rejected_booking_id, 'booking_rejected',
      'demo.traveler@example.com', 'en', 'sent', 0, 'demo-not-sent', timezone('utc', now()))
  on conflict (booking_id, event) do nothing;
end;
$$;

commit;

-- Optional checks after the transaction:
-- select status, count(*) from public.bookings group by status order by status;
-- select status, count(*) from public.contact_inquiries group by status order by status;
-- select count(*) as hotels from public.hotels where is_active;
-- select count(*) as attractions from public.attractions where is_active;
-- select 'hotels' as listing_type, slug, latitude, longitude from public.hotels where is_active and latitude is not null and longitude is not null
-- union all
-- select 'attractions', slug, latitude, longitude from public.attractions where is_active and latitude is not null and longitude is not null
-- order by listing_type, slug;
