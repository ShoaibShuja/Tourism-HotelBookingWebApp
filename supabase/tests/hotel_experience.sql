begin;
select plan(1);

insert into auth.users (id, raw_user_meta_data) values
  ('10000000-0000-4000-8000-000000000001', '{}'),
  ('10000000-0000-4000-8000-000000000002', '{}'),
  ('10000000-0000-4000-8000-000000000003', '{}');
insert into public.administrator_users (user_id) values ('10000000-0000-4000-8000-000000000001');
insert into public.provinces (slug, name_en, name_fa, name_ps)
  values ('hotel-flow-test', 'Province', 'Province', 'Province');
insert into public.cities (province_id, slug, name_en, name_fa, name_ps)
  select id, 'hotel-flow-test', 'City', 'City', 'City' from public.provinces where slug = 'hotel-flow-test';

set local role authenticated;
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000002', true);
do $$
begin
  begin
    perform public.save_hotel(null, '{}', '[]', '{}');
    raise exception 'traveler was able to create a hotel';
  exception when insufficient_privilege then null;
  end;
end;
$$;

reset role;
do $$
declare
  admin_id uuid := '10000000-0000-4000-8000-000000000001';
  traveler_id uuid := '10000000-0000-4000-8000-000000000002';
  other_id uuid := '10000000-0000-4000-8000-000000000003';
  city integer := (select id from public.cities where slug = 'hotel-flow-test');
  hotel uuid;
  block_id uuid;
  first_image uuid;
  second_image uuid;
  first_path text;
  second_path text;
  booking public.bookings;
  accepted_booking_id uuid;
  past_booking_id uuid;
  today date := (timezone('Asia/Kabul', now()))::date;
  listing jsonb := jsonb_build_object('slug', 'hotel-flow-test', 'city_id', city, 'star_rating', 4, 'base_price_afn', 3000, 'max_guests', 4);
  translations jsonb := '[{"locale":"en","title":"English","summary":"Summary","description":"Description","category":"Hotel"},
                           {"locale":"fa","title":"Dari","summary":"Summary","description":"Description","category":"Hotel"},
                           {"locale":"ps","title":"Pashto","summary":"Summary","description":"Description","category":"Hotel"}]';
  alt jsonb := '{"alt_en":"Room","alt_fa":"Room","alt_ps":"Room","is_cover":false}';
begin
  perform set_config('request.jwt.claim.sub', admin_id::text, true);
  set local role authenticated;
  hotel := public.save_hotel(null, listing, translations, '{}');
  if (select count(*) from public.hotel_translations where hotel_id = hotel) <> 3 then
    raise exception 'translations missing after save';
  end if;
  begin
    perform public.save_hotel(hotel, listing || '{"base_price_afn":4000}', translations, array[gen_random_uuid()]);
    raise exception 'invalid amenity was accepted';
  exception when foreign_key_violation then null;
  end;
  if (select base_price_afn from public.hotels where id = hotel) <> 3000 then
    raise exception 'failed edit changed the hotel';
  end if;
  begin
    perform public.set_hotel_published(hotel, true);
    raise exception 'hotel without photos was published';
  exception when invalid_parameter_value then null;
  end;

  first_path := 'hotels/' || hotel || '/' || gen_random_uuid() || '.jpg';
  second_path := 'hotels/' || hotel || '/' || gen_random_uuid() || '.jpg';
  insert into storage.objects (bucket_id, name, metadata) values
    ('hotel-images', first_path, '{"size":100,"mimetype":"image/jpeg"}'),
    ('hotel-images', second_path, '{"size":100,"mimetype":"image/jpeg"}');
  first_image := public.save_hotel_image(hotel, null, alt || jsonb_build_object('storage_path', first_path));
  second_image := public.save_hotel_image(hotel, null, alt || jsonb_build_object('storage_path', second_path));
  perform public.save_hotel_image(hotel, second_image, alt || '{"is_cover":true,"display_order":0}');
  if not exists (select 1 from public.hotel_images where id = second_image and is_cover and display_order = 0)
    or not exists (select 1 from public.hotel_images where id = first_image and not is_cover and display_order = 1)
  then raise exception 'image cover or order failed'; end if;
  perform public.set_hotel_published(hotel, true);
  perform public.delete_hotel_image(hotel, first_image);
  begin
    perform public.delete_hotel_image(hotel, second_image);
    raise exception 'removed the last published photo';
  exception when exclusion_violation then null;
  end;

  insert into public.availability_blocks (hotel_id, check_in, check_out, created_by)
    values (hotel, today + 1, today + 2, admin_id) returning id into block_id;
  update public.availability_blocks set check_in = today + 2, check_out = today + 3 where id = block_id;
  perform set_config('request.jwt.claim.sub', traveler_id::text, true);
  begin
    booking := public.create_booking_request(hotel, today + 2, today + 3, 1::smallint, 'Traveler', 'test@example.invalid', null, gen_random_uuid());
    raise exception 'blocked booking was accepted';
  exception when exclusion_violation then null;
  end;
  booking := public.create_booking_request(hotel, today + 1, today + 2, 1::smallint, 'Traveler', 'test@example.invalid', null, gen_random_uuid());
  if booking.status <> 'pending' then raise exception 'expected pending booking'; end if;
  accepted_booking_id := booking.id;

  perform set_config('request.jwt.claim.sub', other_id::text, true);
  if exists (select 1 from public.bookings where id = accepted_booking_id) then
    raise exception 'cross-user booking was visible';
  end if;
  booking := public.create_booking_request(hotel, today + 1, today + 2, 1::smallint, 'Traveler', 'test@example.invalid', null, gen_random_uuid());

  perform set_config('request.jwt.claim.sub', admin_id::text, true);
  if (public.confirm_booking(accepted_booking_id)).status <> 'confirmed' then
    raise exception 'confirmation failed';
  end if;
  begin
    perform public.confirm_booking(booking.id);
    raise exception 'overlapping confirmation was accepted';
  exception when exclusion_violation then null;
  end;
  begin
    perform public.complete_booking(accepted_booking_id);
    raise exception 'early completion was accepted';
  exception when invalid_parameter_value then null;
  end;
  if (public.reject_booking(booking.id, 'Dates no longer available')).status <> 'rejected' then
    raise exception 'rejection failed';
  end if;
  delete from public.availability_blocks where id = block_id;
  if exists (select 1 from public.availability_blocks where id = block_id) then
    raise exception 'date block still exists after removal';
  end if;

  reset role;
  insert into public.bookings (hotel_id, user_id, guest_name, contact_email, guest_count, check_in, check_out, status, confirmed_at, request_token)
    values (hotel, traveler_id, 'Traveler', 'test@example.invalid', 1, today + 20, today + 22, 'confirmed', now(), gen_random_uuid())
    returning id into past_booking_id;
  -- Move the fixture back in time to exercise checkout without altering triggers.
  update public.bookings set check_in = today - 3, check_out = today - 1 where id = past_booking_id;
  set local role authenticated;
  if (public.complete_booking(past_booking_id)).status <> 'completed' then raise exception 'completion failed'; end if;
  perform set_config('request.jwt.claim.sub', traveler_id::text, true);
  perform public.create_completed_stay_review(past_booking_id, 5::smallint, 'Good stay', 'A test review.');
  perform public.set_favorite('hotel', hotel, true);
  if not exists (select 1 from public.favorites where hotel_id = hotel and user_id = traveler_id) then
    raise exception 'favorite was not saved';
  end if;
  perform set_config('request.jwt.claim.sub', admin_id::text, true);
  perform public.set_hotel_published(hotel, false);
  perform set_config('request.jwt.claim.sub', '', true);
  set local role anon;
  if exists (select 1 from public.hotels where id = hotel) then raise exception 'draft is public'; end if;
  if exists (select 1 from storage.objects where bucket_id = 'hotel-images' and name = second_path) then
    raise exception 'draft photo is public';
  end if;
end;
$$;

reset role;
select pass('hotel, photo, availability and booking flows obey database authorization and invariants');
select * from finish();
rollback;
