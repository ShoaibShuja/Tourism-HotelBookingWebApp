create extension if not exists "pgcrypto";
create extension if not exists "btree_gist";

create type public.app_locale as enum ('en', 'fa', 'ps');
create type public.booking_status as enum ('pending', 'confirmed', 'rejected', 'completed');
create type public.inquiry_status as enum ('new', 'in_progress', 'closed');

create schema if not exists private;

create function public.set_updated_at() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = timezone('utc', now()); return new; end;
$$;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '' check (char_length(display_name) <= 120),
  preferred_locale public.app_locale not null default 'en',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.administrator_users (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  granted_by uuid references public.profiles(id) on delete set null,
  granted_at timestamptz not null default timezone('utc', now())
);

create table public.provinces (
  id smallint generated always as identity primary key,
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name_en text not null, name_fa text not null, name_ps text not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);
create table public.cities (
  id integer generated always as identity primary key,
  province_id smallint not null references public.provinces(id) on delete restrict,
  slug text not null check (slug ~ '^[a-z0-9-]+$'),
  name_en text not null, name_fa text not null, name_ps text not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (province_id, slug)
);

create table public.hotels (
  id uuid primary key default gen_random_uuid(), slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  city_id integer not null references public.cities(id) on delete restrict,
  star_rating numeric(2,1) not null check (star_rating between 1 and 5),
  base_price_afn integer not null check (base_price_afn > 0), max_guests smallint not null check (max_guests > 0),
  latitude numeric(9,6), longitude numeric(9,6), is_active boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()), updated_at timestamptz not null default timezone('utc', now()),
  check ((latitude is null and longitude is null) or (latitude between -90 and 90 and longitude between -180 and 180))
);
create table public.hotel_translations (
  hotel_id uuid not null references public.hotels(id) on delete cascade, locale public.app_locale not null,
  title text not null check (char_length(title) <= 180), summary text not null check (char_length(summary) <= 400),
  description text not null, category text not null, address text,
  search_document tsvector generated always as (to_tsvector('simple', coalesce(title, '') || ' ' || coalesce(summary, '') || ' ' || coalesce(description, ''))) stored,
  primary key (hotel_id, locale)
);
create index hotel_translations_search_idx on public.hotel_translations using gin (search_document);
create index hotels_public_filter_idx on public.hotels (city_id, base_price_afn, star_rating) where is_active;

create table public.amenities (
  id uuid primary key default gen_random_uuid(), slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name_en text not null, name_fa text not null, name_ps text not null,
  created_at timestamptz not null default timezone('utc', now()), updated_at timestamptz not null default timezone('utc', now())
);
create table public.hotel_amenities (hotel_id uuid not null references public.hotels(id) on delete cascade, amenity_id uuid not null references public.amenities(id) on delete restrict, primary key (hotel_id, amenity_id));
create table public.hotel_images (
  id uuid primary key default gen_random_uuid(), hotel_id uuid not null references public.hotels(id) on delete cascade,
  storage_path text not null unique, alt_en text not null, alt_fa text not null, alt_ps text not null,
  display_order smallint not null default 0 check (display_order >= 0), is_cover boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()), unique (hotel_id, display_order)
);
create unique index hotel_images_one_cover_idx on public.hotel_images (hotel_id) where is_cover;

create table public.attractions (
  id uuid primary key default gen_random_uuid(), slug text not null unique check (slug ~ '^[a-z0-9-]+$'), city_id integer not null references public.cities(id) on delete restrict,
  latitude numeric(9,6), longitude numeric(9,6), is_active boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()), updated_at timestamptz not null default timezone('utc', now()),
  check ((latitude is null and longitude is null) or (latitude between -90 and 90 and longitude between -180 and 180))
);
create table public.attraction_translations (
  attraction_id uuid not null references public.attractions(id) on delete cascade, locale public.app_locale not null,
  title text not null check (char_length(title) <= 180), summary text not null check (char_length(summary) <= 400), description text not null, category text not null,
  search_document tsvector generated always as (to_tsvector('simple', coalesce(title, '') || ' ' || coalesce(summary, '') || ' ' || coalesce(description, ''))) stored,
  primary key (attraction_id, locale)
);
create index attraction_translations_search_idx on public.attraction_translations using gin (search_document);
create index attractions_public_filter_idx on public.attractions (city_id) where is_active;
create table public.attraction_images (
  id uuid primary key default gen_random_uuid(), attraction_id uuid not null references public.attractions(id) on delete cascade,
  storage_path text not null unique, alt_en text not null, alt_fa text not null, alt_ps text not null,
  display_order smallint not null default 0 check (display_order >= 0), is_cover boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()), unique (attraction_id, display_order)
);
create unique index attraction_images_one_cover_idx on public.attraction_images (attraction_id) where is_cover;

create table public.availability_blocks (
  id uuid primary key default gen_random_uuid(), hotel_id uuid not null references public.hotels(id) on delete cascade,
  check_in date not null, check_out date not null, note text check (char_length(note) <= 1000), created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()), check (check_in < check_out)
);
create index availability_blocks_range_idx on public.availability_blocks (hotel_id, check_in, check_out);
create table public.bookings (
  id uuid primary key default gen_random_uuid(), hotel_id uuid not null references public.hotels(id) on delete restrict, user_id uuid not null references public.profiles(id) on delete restrict,
  guest_name text not null check (char_length(guest_name) between 1 and 120), contact_email text not null check (char_length(contact_email) <= 254), contact_phone text check (char_length(contact_phone) <= 32),
  guest_count smallint not null check (guest_count > 0), check_in date not null, check_out date not null, status public.booking_status not null default 'pending',
  rejection_reason text check (char_length(rejection_reason) <= 1000), confirmed_at timestamptz, confirmed_by uuid references public.profiles(id) on delete set null,
  rejected_at timestamptz, rejected_by uuid references public.profiles(id) on delete set null, completed_at timestamptz, completed_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()), updated_at timestamptz not null default timezone('utc', now()),
  check (check_in < check_out), check ((status <> 'rejected') or rejection_reason is not null), check ((status <> 'confirmed') or confirmed_at is not null)
);
alter table public.bookings add constraint bookings_confirmed_no_overlap exclude using gist (hotel_id with =, daterange(check_in, check_out, '[)') with &&) where (status = 'confirmed');
create index bookings_user_history_idx on public.bookings (user_id, created_at desc);
create index bookings_hotel_status_dates_idx on public.bookings (hotel_id, status, check_in, check_out);

create table public.favorites (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references public.profiles(id) on delete cascade,
  hotel_id uuid references public.hotels(id) on delete cascade, attraction_id uuid references public.attractions(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()), check (num_nonnulls(hotel_id, attraction_id) = 1)
);
create unique index favorites_hotel_unique_idx on public.favorites (user_id, hotel_id) where hotel_id is not null;
create unique index favorites_attraction_unique_idx on public.favorites (user_id, attraction_id) where attraction_id is not null;
create table public.reviews (
  id uuid primary key default gen_random_uuid(), booking_id uuid not null unique references public.bookings(id) on delete restrict,
  hotel_id uuid not null references public.hotels(id) on delete restrict, user_id uuid not null references public.profiles(id) on delete restrict,
  rating smallint not null check (rating between 1 and 5), title text check (char_length(title) <= 180), body text check (char_length(body) <= 3000), is_visible boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()), updated_at timestamptz not null default timezone('utc', now())
);
create index reviews_public_hotel_idx on public.reviews (hotel_id, created_at desc) where is_visible;
create table public.contact_inquiries (
  id uuid primary key default gen_random_uuid(), user_id uuid references public.profiles(id) on delete set null,
  sender_name text not null check (char_length(sender_name) between 1 and 120), sender_email text not null check (char_length(sender_email) <= 254), message text not null check (char_length(message) between 1 and 4000),
  status public.inquiry_status not null default 'new', admin_note text check (char_length(admin_note) <= 4000), created_at timestamptz not null default timezone('utc', now()), updated_at timestamptz not null default timezone('utc', now())
);
create index inquiries_admin_idx on public.contact_inquiries (status, created_at desc);

create function private.create_profile_for_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin insert into public.profiles (id, display_name, preferred_locale) values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', ''), case when new.raw_user_meta_data ->> 'preferred_locale' in ('en', 'fa', 'ps') then (new.raw_user_meta_data ->> 'preferred_locale')::public.app_locale else 'en' end) on conflict (id) do nothing; return new; end;
$$;
create trigger on_auth_user_created after insert on auth.users for each row execute function private.create_profile_for_user();
create function private.is_administrator() returns boolean language sql stable security definer set search_path = '' as $$ select exists (select 1 from public.administrator_users where user_id = (select auth.uid())) $$;
create function private.lock_hotel_for_booking() returns trigger language plpgsql security definer set search_path = '' as $$ begin perform 1 from public.hotels where id = new.hotel_id for update; return new; end; $$;
create trigger availability_block_lock_hotel before insert or update on public.availability_blocks for each row execute function private.lock_hotel_for_booking();
create function public.confirm_booking(p_booking_id uuid) returns public.bookings language plpgsql security definer set search_path = '' as $$
declare booking_row public.bookings;
begin
  if not private.is_administrator() then raise exception 'not authorized' using errcode = '42501'; end if;
  select * into booking_row from public.bookings where id = p_booking_id for update;
  if not found or booking_row.status <> 'pending' then raise exception 'booking is not pending' using errcode = '22023'; end if;
  perform 1 from public.hotels where id = booking_row.hotel_id for update;
  if exists (select 1 from public.availability_blocks where hotel_id = booking_row.hotel_id and daterange(check_in, check_out, '[)') && daterange(booking_row.check_in, booking_row.check_out, '[)')) then raise exception 'dates unavailable' using errcode = '23P01'; end if;
  update public.bookings set status = 'confirmed', confirmed_at = timezone('utc', now()), confirmed_by = auth.uid() where id = p_booking_id returning * into booking_row;
  return booking_row;
end;
$$;
create function private.validate_booking() returns trigger language plpgsql set search_path = '' as $$
declare max_allowed smallint;
begin
  if new.check_in < (timezone('Asia/Kabul', now()))::date then raise exception 'check-in cannot be in the past' using errcode = '22023'; end if;
  select max_guests into max_allowed from public.hotels where id = new.hotel_id and is_active;
  if max_allowed is null or new.guest_count > max_allowed then raise exception 'invalid hotel or guest count' using errcode = '22023'; end if;
  return new;
end;
$$;
create trigger bookings_validate before insert on public.bookings for each row execute function private.validate_booking();

create trigger profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();
create trigger provinces_updated_at before update on public.provinces for each row execute function public.set_updated_at();
create trigger cities_updated_at before update on public.cities for each row execute function public.set_updated_at();
create trigger hotels_updated_at before update on public.hotels for each row execute function public.set_updated_at();
create trigger amenities_updated_at before update on public.amenities for each row execute function public.set_updated_at();
create trigger attractions_updated_at before update on public.attractions for each row execute function public.set_updated_at();
create trigger bookings_updated_at before update on public.bookings for each row execute function public.set_updated_at();
create trigger reviews_updated_at before update on public.reviews for each row execute function public.set_updated_at();
create trigger inquiries_updated_at before update on public.contact_inquiries for each row execute function public.set_updated_at();
