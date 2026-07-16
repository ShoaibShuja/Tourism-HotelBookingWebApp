alter table public.bookings add column request_token uuid not null default gen_random_uuid();
alter table public.bookings alter column request_token drop default;
alter table public.bookings add constraint bookings_user_request_token_key unique (user_id, request_token);

create or replace function public.get_hotel_unavailable_ranges(p_hotel_id uuid, p_start date, p_end date)
returns table (check_in date, check_out date)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_start >= p_end then
    raise exception 'invalid date range' using errcode = '22023';
  end if;

  if not exists (select 1 from public.hotels where id = p_hotel_id and is_active) then
    raise exception 'hotel not available' using errcode = '22023';
  end if;

  return query
  select greatest(source.check_in, p_start), least(source.check_out, p_end)
  from (
    select bookings.check_in, bookings.check_out
    from public.bookings
    where bookings.hotel_id = p_hotel_id
      and bookings.status = 'confirmed'
      and daterange(bookings.check_in, bookings.check_out, '[)') && daterange(p_start, p_end, '[)')
    union
    select availability_blocks.check_in, availability_blocks.check_out
    from public.availability_blocks
    where availability_blocks.hotel_id = p_hotel_id
      and daterange(availability_blocks.check_in, availability_blocks.check_out, '[)') && daterange(p_start, p_end, '[)')
  ) as source;
end;
$$;

create or replace function public.create_booking_request(
  p_hotel_id uuid,
  p_check_in date,
  p_check_out date,
  p_guest_count smallint,
  p_guest_name text,
  p_contact_email text,
  p_contact_phone text,
  p_request_token uuid
) returns public.bookings
language plpgsql
security definer
set search_path = ''
as $$
declare
  booking_row public.bookings;
  max_allowed smallint;
  requester uuid := auth.uid();
begin
  if requester is null then
    raise exception 'not authorized' using errcode = '42501';
  end if;

  select * into booking_row
  from public.bookings
  where user_id = requester and request_token = p_request_token;
  if found then
    return booking_row;
  end if;

  if p_check_in >= p_check_out
    or p_check_in < (timezone('Asia/Kabul', now()))::date
    or p_guest_count < 1
    or char_length(btrim(p_guest_name)) not between 1 and 120
    or char_length(btrim(p_contact_email)) not between 3 and 254
    or (p_contact_phone is not null and char_length(btrim(p_contact_phone)) > 32) then
    raise exception 'invalid booking request' using errcode = '22023';
  end if;

  select max_guests into max_allowed
  from public.hotels
  where id = p_hotel_id and is_active
  for update;
  if max_allowed is null or p_guest_count > max_allowed then
    raise exception 'hotel not available for this guest count' using errcode = '22023';
  end if;

  if exists (
    select 1 from public.availability_blocks
    where hotel_id = p_hotel_id
      and daterange(check_in, check_out, '[)') && daterange(p_check_in, p_check_out, '[)')
  ) or exists (
    select 1 from public.bookings
    where hotel_id = p_hotel_id
      and status = 'confirmed'
      and daterange(check_in, check_out, '[)') && daterange(p_check_in, p_check_out, '[)')
  ) then
    raise exception 'dates unavailable' using errcode = '23P01';
  end if;

  begin
    insert into public.bookings (hotel_id, user_id, guest_name, contact_email, contact_phone, guest_count, check_in, check_out, request_token)
    values (p_hotel_id, requester, btrim(p_guest_name), lower(btrim(p_contact_email)), nullif(btrim(p_contact_phone), ''), p_guest_count, p_check_in, p_check_out, p_request_token)
    returning * into booking_row;
  exception when unique_violation then
    select * into booking_row
    from public.bookings
    where user_id = requester and request_token = p_request_token;
  end;
  return booking_row;
end;
$$;

drop policy "bookings_create_own_pending" on public.bookings;
revoke insert on public.bookings from authenticated;
revoke all on function public.get_hotel_unavailable_ranges(uuid, date, date) from public;
revoke all on function public.create_booking_request(uuid, date, date, smallint, text, text, text, uuid) from public;
grant execute on function public.get_hotel_unavailable_ranges(uuid, date, date) to anon, authenticated;
grant execute on function public.create_booking_request(uuid, date, date, smallint, text, text, text, uuid) to authenticated;

create policy "hotels_booking_owner_read" on public.hotels for select to authenticated
using (exists (select 1 from public.bookings where bookings.hotel_id = hotels.id and bookings.user_id = (select auth.uid())));
create policy "hotel_translations_booking_owner_read" on public.hotel_translations for select to authenticated
using (exists (select 1 from public.bookings where bookings.hotel_id = hotel_translations.hotel_id and bookings.user_id = (select auth.uid())));
