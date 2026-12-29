-- Serialize hotel edits and image management with other changes to the same listing.
create function public.save_hotel(p_id uuid, p_listing jsonb, p_translations jsonb, p_amenities uuid[])
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  saved_id uuid;
  listing public.hotels := jsonb_populate_record(null::public.hotels, p_listing);
begin
  perform private.assert_administrator();
  if p_id is null then
    insert into public.hotels (slug, city_id, latitude, longitude, star_rating, base_price_afn, max_guests)
    values (listing.slug, listing.city_id, listing.latitude, listing.longitude, listing.star_rating, listing.base_price_afn, listing.max_guests)
    returning id into saved_id;
  else
    update public.hotels set slug = listing.slug, city_id = listing.city_id, latitude = listing.latitude,
      longitude = listing.longitude, star_rating = listing.star_rating, base_price_afn = listing.base_price_afn, max_guests = listing.max_guests
    where id = p_id returning id into saved_id;
    if not found then raise exception 'hotel missing' using errcode = '22023'; end if;
  end if;

  if (select count(distinct locale) from jsonb_to_recordset(p_translations) as t(locale public.app_locale)) <> 3 then
    raise exception 'all translations required' using errcode = '22023';
  end if;

  insert into public.hotel_translations (hotel_id, locale, title, summary, description, category, address)
  select saved_id, locale, title, summary, description, category, address
    from jsonb_to_recordset(p_translations) as t(locale public.app_locale, title text, summary text, description text, category text, address text)
  on conflict (hotel_id, locale) do update set title = excluded.title, summary = excluded.summary,
    description = excluded.description, category = excluded.category, address = excluded.address;

  delete from public.hotel_amenities where hotel_id = saved_id;
  insert into public.hotel_amenities (hotel_id, amenity_id)
    select saved_id, amenity_id from (select distinct unnest(p_amenities) as amenity_id) as selected;
  return saved_id;
end;
$$;

create function public.set_hotel_published(p_hotel_id uuid, p_active boolean)
returns uuid language plpgsql security definer set search_path = '' as $$
begin
  perform private.assert_administrator();
  perform 1 from public.hotels where id = p_hotel_id for update;
  if not found then raise exception 'hotel missing' using errcode = '22023'; end if;
  if p_active and (
    not exists (select 1 from public.hotel_images where hotel_id = p_hotel_id)
    or (select count(*) from public.hotel_translations
        where hotel_id = p_hotel_id and btrim(title) <> '' and btrim(summary) <> ''
          and btrim(description) <> '' and btrim(category) <> '') <> 3
  ) then raise exception 'hotel incomplete' using errcode = '22023'; end if;
  update public.hotels set is_active = p_active where id = p_hotel_id;
  return p_hotel_id;
end;
$$;

create function public.save_hotel_image(p_hotel_id uuid, p_image_id uuid, p_metadata jsonb)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  existing public.hotel_images;
  image public.hotel_images := jsonb_populate_record(null::public.hotel_images, p_metadata);
  next_order integer;
  saved_id uuid;
begin
  perform private.assert_administrator();
  perform 1 from public.hotels where id = p_hotel_id for update;
  if not found then raise exception 'hotel missing' using errcode = '22023'; end if;
  if p_image_id is not null then
    select * into existing from public.hotel_images where id = p_image_id and hotel_id = p_hotel_id;
    if not found then raise exception 'image missing' using errcode = '22023'; end if;
  elsif image.storage_path is null
     or image.storage_path not like 'hotels/' || p_hotel_id::text || '/%'
     or not exists (select 1 from storage.objects where bucket_id = 'hotel-images' and name = image.storage_path) then
    raise exception 'image missing' using errcode = '22023';
  end if;

  if image.is_cover then
    update public.hotel_images set is_cover = false where hotel_id = p_hotel_id and is_cover;
  end if;

  select coalesce(max(display_order), -1) + 1 into next_order from public.hotel_images where hotel_id = p_hotel_id;
  if p_image_id is null then
    insert into public.hotel_images (hotel_id, storage_path, alt_en, alt_fa, alt_ps, display_order, is_cover)
    values (p_hotel_id, image.storage_path, image.alt_en, image.alt_fa, image.alt_ps, next_order,
      image.is_cover or next_order = 0)
    returning id into saved_id;
    return saved_id;
  end if;

  if image.display_order <> existing.display_order then
    update public.hotel_images set display_order = next_order where id = p_image_id;
    update public.hotel_images set display_order = existing.display_order
    where hotel_id = p_hotel_id and display_order = image.display_order;
  end if;
  update public.hotel_images set alt_en = image.alt_en, alt_fa = image.alt_fa, alt_ps = image.alt_ps,
    display_order = image.display_order, is_cover = image.is_cover where id = p_image_id;
  return p_image_id;
end;
$$;

create function public.delete_hotel_image(p_hotel_id uuid, p_image_id uuid)
returns text language plpgsql security definer set search_path = '' as $$
declare
  active boolean;
  path text;
begin
  perform private.assert_administrator();
  select is_active into active from public.hotels where id = p_hotel_id for update;
  if not found then raise exception 'hotel missing' using errcode = '22023'; end if;
  if active and (select count(*) from public.hotel_images where hotel_id = p_hotel_id) <= 1 then
    raise exception 'published hotel needs an image' using errcode = '23P01';
  end if;
  delete from public.hotel_images where hotel_id = p_hotel_id and id = p_image_id returning storage_path into path;
  if not found then raise exception 'image missing' using errcode = '22023'; end if;
  return path;
end;
$$;

-- The administrator check runs inside each RPC before any access.
revoke all on function public.save_hotel(uuid, jsonb, jsonb, uuid[]),
  public.set_hotel_published(uuid, boolean), public.save_hotel_image(uuid, uuid, jsonb),
  public.delete_hotel_image(uuid, uuid) from public, anon;
grant execute on function public.save_hotel(uuid, jsonb, jsonb, uuid[]),
  public.set_hotel_published(uuid, boolean), public.save_hotel_image(uuid, uuid, jsonb),
  public.delete_hotel_image(uuid, uuid) to authenticated;

create or replace function private.validate_booking_transition() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.status = old.status then return new; end if;
  if old.status = 'pending' and new.status = 'confirmed' then
    perform 1 from public.hotels where id = new.hotel_id and is_active and max_guests >= new.guest_count for update;
    if not found then raise exception 'hotel unavailable for this request' using errcode = '23P01'; end if;
    if exists (
      select 1 from public.availability_blocks where hotel_id = new.hotel_id
      and daterange(check_in, check_out, '[)') && daterange(new.check_in, new.check_out, '[)')
    ) then raise exception 'dates unavailable' using errcode = '23P01'; end if;
    return new;
  end if;
  if old.status = 'pending' and new.status = 'rejected' and nullif(btrim(new.rejection_reason), '') is not null then return new; end if;
  if old.status = 'confirmed' and new.status = 'completed'
    and new.check_out <= (timezone('Asia/Kabul', now()))::date then return new; end if;
  raise exception 'invalid booking transition' using errcode = '22023';
end;
$$;
