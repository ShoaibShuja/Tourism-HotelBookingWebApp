create type public.notification_event as enum ('booking_requested', 'booking_confirmed', 'booking_rejected');
create type public.notification_delivery_status as enum ('pending', 'processing', 'sent', 'failed');

create table public.notification_outbox (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  event public.notification_event not null,
  recipient_email text not null check (char_length(recipient_email) <= 254),
  locale public.app_locale not null,
  status public.notification_delivery_status not null default 'pending',
  attempts smallint not null default 0 check (attempts >= 0),
  provider_message_id text,
  last_error_code text check (char_length(last_error_code) <= 80),
  sent_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (booking_id, event)
);
create index notification_outbox_pending_idx on public.notification_outbox (status, created_at) where status in ('pending', 'failed');

create function private.enqueue_booking_notification() returns trigger language plpgsql security definer set search_path = '' as $$
declare preferred public.app_locale;
begin
  if tg_op = 'INSERT' then
    insert into public.notification_outbox (booking_id, event, recipient_email, locale)
    values (new.id, 'booking_requested', 'administrator', 'en') on conflict do nothing;
  elsif new.status is distinct from old.status and new.status in ('confirmed', 'rejected') then
    select p.preferred_locale into preferred from public.profiles p where p.id = new.user_id;
    insert into public.notification_outbox (booking_id, event, recipient_email, locale)
    values (new.id, case when new.status = 'confirmed' then 'booking_confirmed' else 'booking_rejected' end, new.contact_email, coalesce(preferred, 'en')) on conflict do nothing;
  end if;
  return new;
end;
$$;
create trigger bookings_enqueue_notification after insert or update of status on public.bookings for each row execute function private.enqueue_booking_notification();
create trigger notification_outbox_updated_at before update on public.notification_outbox for each row execute function public.set_updated_at();

create function public.set_favorite(p_kind text, p_listing_id uuid, p_is_favorite boolean) returns boolean language plpgsql security definer set search_path = '' as $$
declare requester uuid := auth.uid();
begin
  if requester is null then raise exception 'not authorized' using errcode = '42501'; end if;
  if p_kind not in ('hotel', 'attraction') then raise exception 'invalid favorite kind' using errcode = '22023'; end if;
  if p_kind = 'hotel' and not exists (select 1 from public.hotels where id = p_listing_id and is_active) then raise exception 'listing not available' using errcode = '22023'; end if;
  if p_kind = 'attraction' and not exists (select 1 from public.attractions where id = p_listing_id and is_active) then raise exception 'listing not available' using errcode = '22023'; end if;
  if p_is_favorite then
    if p_kind = 'hotel' then insert into public.favorites (user_id, hotel_id) values (requester, p_listing_id) on conflict (user_id, hotel_id) where hotel_id is not null do nothing;
    else insert into public.favorites (user_id, attraction_id) values (requester, p_listing_id) on conflict (user_id, attraction_id) where attraction_id is not null do nothing; end if;
  elsif p_kind = 'hotel' then delete from public.favorites where user_id = requester and hotel_id = p_listing_id;
  else delete from public.favorites where user_id = requester and attraction_id = p_listing_id; end if;
  return p_is_favorite;
end;
$$;

create function public.create_completed_stay_review(p_booking_id uuid, p_rating smallint, p_title text, p_body text) returns public.reviews language plpgsql security definer set search_path = '' as $$
declare requester uuid := auth.uid(); booking_row public.bookings; review_row public.reviews;
begin
  if requester is null then raise exception 'not authorized' using errcode = '42501'; end if;
  if p_rating not between 1 and 5 or char_length(coalesce(btrim(p_title), '')) > 180 or char_length(coalesce(btrim(p_body), '')) > 3000 then raise exception 'invalid review' using errcode = '22023'; end if;
  select * into booking_row from public.bookings where id = p_booking_id and user_id = requester and status = 'completed' for update;
  if not found then raise exception 'review not eligible' using errcode = '42501'; end if;
  insert into public.reviews (booking_id, hotel_id, user_id, rating, title, body)
  values (booking_row.id, booking_row.hotel_id, requester, p_rating, nullif(btrim(p_title), ''), nullif(btrim(p_body), '')) returning * into review_row;
  return review_row;
exception when unique_violation then raise exception 'review already exists' using errcode = '23505';
end;
$$;

create function public.create_contact_inquiry(p_name text, p_email text, p_message text, p_honeypot text default null) returns uuid language plpgsql security definer set search_path = '' as $$
declare inquiry_id uuid; requester uuid := auth.uid();
begin
  if coalesce(p_honeypot, '') <> '' then return null; end if;
  if char_length(btrim(p_name)) not between 1 and 120 or char_length(btrim(p_email)) not between 3 and 254 or position('@' in btrim(p_email)) = 0 or char_length(btrim(p_message)) not between 1 and 4000 then raise exception 'invalid inquiry' using errcode = '22023'; end if;
  if exists (select 1 from public.contact_inquiries where sender_email = lower(btrim(p_email)) and created_at > timezone('utc', now()) - interval '5 minutes') then raise exception 'try again later' using errcode = '42901'; end if;
  insert into public.contact_inquiries (user_id, sender_name, sender_email, message) values (requester, btrim(p_name), lower(btrim(p_email)), btrim(p_message)) returning id into inquiry_id;
  return inquiry_id;
end;
$$;

alter table public.notification_outbox enable row level security;
create policy "notification_outbox_admin_only" on public.notification_outbox for select to authenticated using ((select private.is_administrator()));
revoke all on public.notification_outbox from anon, authenticated;
revoke all on function public.set_favorite(text, uuid, boolean) from public;
revoke all on function public.create_completed_stay_review(uuid, smallint, text, text) from public;
revoke all on function public.create_contact_inquiry(text, text, text, text) from public;
grant execute on function public.set_favorite(text, uuid, boolean) to authenticated;
grant execute on function public.create_completed_stay_review(uuid, smallint, text, text) to authenticated;
grant execute on function public.create_contact_inquiry(text, text, text, text) to anon, authenticated;
revoke all on function private.enqueue_booking_notification() from public;
