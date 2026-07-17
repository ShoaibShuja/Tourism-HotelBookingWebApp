-- Production safeguards that apply even when callers bypass application actions.
create function private.enforce_booking_rate_limit() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (
    select count(*) from public.bookings
    where user_id = new.user_id
      and created_at > timezone('utc', now()) - interval '5 minutes'
  ) >= 3 then
    raise exception 'too many booking requests' using errcode = '42901';
  end if;
  return new;
end;
$$;

create trigger bookings_rate_limit before insert on public.bookings
for each row execute function private.enforce_booking_rate_limit();

drop policy "hotel_images_admin_manage" on storage.objects;
drop policy "attraction_images_admin_manage" on storage.objects;

create policy "hotel_images_admin_manage" on storage.objects for all to authenticated
using (bucket_id = 'hotel-images' and (select private.is_administrator()))
with check (
  bucket_id = 'hotel-images'
  and (select private.is_administrator())
  and lower(name) ~ '^hotels/[0-9a-f-]{36}/[0-9a-f-]{36}\.(jpg|png|webp)$'
  and coalesce((metadata ->> 'size')::bigint, 0) between 1 and 8388608
  and coalesce(metadata ->> 'mimetype', '') in ('image/jpeg', 'image/png', 'image/webp')
);

create policy "attraction_images_admin_manage" on storage.objects for all to authenticated
using (bucket_id = 'attraction-images' and (select private.is_administrator()))
with check (
  bucket_id = 'attraction-images'
  and (select private.is_administrator())
  and lower(name) ~ '^attractions/[0-9a-f-]{36}/[0-9a-f-]{36}\.(jpg|png|webp)$'
  and coalesce((metadata ->> 'size')::bigint, 0) between 1 and 8388608
  and coalesce(metadata ->> 'mimetype', '') in ('image/jpeg', 'image/png', 'image/webp')
);

revoke all on function private.enforce_booking_rate_limit() from public;
