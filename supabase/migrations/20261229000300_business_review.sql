-- Business access is granted only by an administrator; applications never grant privileges.
create table public.business_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  business_name text not null check (char_length(btrim(business_name)) between 1 and 160),
  contact_details text not null check (char_length(btrim(contact_details)) between 1 and 500),
  notes text not null default '' check (char_length(notes) <= 2000),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reviewed_by uuid references public.profiles(id), reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  check ((status = 'pending' and reviewed_by is null and reviewed_at is null) or
         (status <> 'pending' and reviewed_by is not null and reviewed_at is not null))
);
create unique index business_applications_one_pending on public.business_applications(user_id) where status = 'pending';

create table public.business_accounts (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  active boolean not null default true,
  expires_at timestamptz,
  updated_by uuid not null references public.profiles(id),
  updated_at timestamptz not null default now()
);
create table public.business_hotel_assignments (
  user_id uuid not null references public.business_accounts(user_id) on delete cascade,
  hotel_id uuid not null references public.hotels(id) on delete cascade,
  assigned_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now(),
  primary key (user_id, hotel_id)
);
create table public.business_hotel_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.business_accounts(user_id) on delete cascade,
  hotel_id uuid references public.hotels(id) on delete restrict,
  request_type text not null check (request_type in ('create', 'manage', 'change')),
  details text not null check (char_length(btrim(details)) between 1 and 10000),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  review_note text not null default '' check (char_length(review_note) <= 2000),
  reviewed_by uuid references public.profiles(id), reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  check ((request_type = 'create' and hotel_id is null) or (request_type <> 'create' and hotel_id is not null)),
  check ((status = 'pending' and reviewed_by is null and reviewed_at is null) or
         (status <> 'pending' and reviewed_by is not null and reviewed_at is not null))
);

alter table public.business_applications enable row level security;
alter table public.business_accounts enable row level security;
alter table public.business_hotel_assignments enable row level security;
alter table public.business_hotel_requests enable row level security;
create policy business_applications_read on public.business_applications for select to authenticated using (user_id = (select auth.uid()) or (select private.is_administrator()));
create policy business_applications_submit on public.business_applications for insert to authenticated with check (user_id = (select auth.uid()) and status = 'pending' and reviewed_by is null and reviewed_at is null);
create policy business_accounts_read on public.business_accounts for select to authenticated using (user_id = (select auth.uid()) or (select private.is_administrator()));
create policy business_assignments_read on public.business_hotel_assignments for select to authenticated using (user_id = (select auth.uid()) or (select private.is_administrator()));
create policy business_requests_read on public.business_hotel_requests for select to authenticated using (user_id = (select auth.uid()) or (select private.is_administrator()));
create policy business_requests_submit on public.business_hotel_requests for insert to authenticated with check (
  user_id = (select auth.uid()) and status = 'pending' and reviewed_by is null and reviewed_at is null and review_note = ''
  and exists (select 1 from public.business_accounts b where b.user_id = (select auth.uid()) and b.active and (b.expires_at is null or b.expires_at > now()))
  and (request_type in ('create', 'manage') or exists (select 1 from public.business_hotel_assignments a where a.user_id = (select auth.uid()) and a.hotel_id = business_hotel_requests.hotel_id))
);

-- No direct write grants for privileged records or review fields.
revoke all on public.business_applications, public.business_accounts, public.business_hotel_assignments, public.business_hotel_requests from anon, authenticated;
grant select on public.business_applications, public.business_accounts, public.business_hotel_assignments, public.business_hotel_requests to authenticated;
grant insert (user_id, business_name, contact_details, notes) on public.business_applications to authenticated;
grant insert (user_id, hotel_id, request_type, details) on public.business_hotel_requests to authenticated;

create function public.review_business_application(p_id uuid, p_approve boolean, p_expires_at timestamptz default null)
returns void language plpgsql security definer set search_path = '' as $$
declare applicant uuid;
begin
  perform private.assert_administrator();
  if p_approve is null or (p_expires_at is not null and p_expires_at <= now()) then raise exception 'invalid decision' using errcode = '22023'; end if;
  update public.business_applications set status = case when p_approve then 'approved' else 'rejected' end, reviewed_by = auth.uid(), reviewed_at = now()
    where id = p_id and status = 'pending' returning user_id into applicant;
  if not found then raise exception 'application unavailable' using errcode = '22023'; end if;
  if p_approve then
    insert into public.business_accounts(user_id, active, expires_at, updated_by) values (applicant, true, p_expires_at, auth.uid())
    on conflict (user_id) do update set active = true, expires_at = excluded.expires_at, updated_by = excluded.updated_by, updated_at = now();
  end if;
end; $$;
create function public.set_business_access(p_user_id uuid, p_active boolean, p_expires_at timestamptz default null)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.assert_administrator();
  if p_active is null or (p_active and p_expires_at is not null and p_expires_at <= now()) then raise exception 'invalid access' using errcode = '22023'; end if;
  update public.business_accounts set active = p_active, expires_at = p_expires_at, updated_by = auth.uid(), updated_at = now() where user_id = p_user_id;
  if not found then raise exception 'account unavailable' using errcode = '22023'; end if;
end; $$;
create function public.review_business_hotel_request(p_id uuid, p_approve boolean, p_note text default '', p_created_hotel_id uuid default null)
returns void language plpgsql security definer set search_path = '' as $$
declare request public.business_hotel_requests;
begin
  perform private.assert_administrator();
  if p_approve is null or p_note is null or char_length(p_note) > 2000 then raise exception 'invalid decision' using errcode = '22023'; end if;
  select * into request from public.business_hotel_requests where id = p_id for update;
  if not found or request.status <> 'pending' then raise exception 'request unavailable' using errcode = '22023'; end if;
  if p_approve and not exists (select 1 from public.business_accounts where user_id = request.user_id and active and (expires_at is null or expires_at > now()) for update) then raise exception 'business access inactive' using errcode = '42501'; end if;
  if p_approve and request.request_type = 'create' and (p_created_hotel_id is null or not exists (select 1 from public.hotels where id = p_created_hotel_id)) then raise exception 'created hotel required' using errcode = '22023'; end if;
  if p_approve and request.request_type in ('manage', 'create') then
    insert into public.business_hotel_assignments(user_id, hotel_id, assigned_by) values (request.user_id, coalesce(request.hotel_id, p_created_hotel_id), auth.uid()) on conflict do nothing;
  end if;
  update public.business_hotel_requests set status = case when p_approve then 'approved' else 'rejected' end, review_note = p_note, reviewed_by = auth.uid(), reviewed_at = now() where id = p_id;
end; $$;
revoke all on function public.review_business_application(uuid, boolean, timestamptz), public.set_business_access(uuid, boolean, timestamptz), public.review_business_hotel_request(uuid, boolean, text, uuid) from public, anon;
grant execute on function public.review_business_application(uuid, boolean, timestamptz), public.set_business_access(uuid, boolean, timestamptz), public.review_business_hotel_request(uuid, boolean, text, uuid) to authenticated;
-- An active assigned business can see its own hotel's booking requests, but cannot change their state.
create policy business_assigned_bookings_read on public.bookings for select to authenticated using (
  exists (select 1 from public.business_hotel_assignments a join public.business_accounts b on b.user_id = a.user_id
    where a.user_id = (select auth.uid()) and a.hotel_id = bookings.hotel_id and b.active and (b.expires_at is null or b.expires_at > now()))
);
create policy business_assigned_hotels_read on public.hotels for select to authenticated using (
  exists (select 1 from public.business_hotel_assignments a join public.business_accounts b on b.user_id = a.user_id
    where a.user_id = (select auth.uid()) and a.hotel_id = hotels.id and b.active and (b.expires_at is null or b.expires_at > now()))
);
