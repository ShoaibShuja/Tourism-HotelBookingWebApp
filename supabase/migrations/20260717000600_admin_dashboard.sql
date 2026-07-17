-- Administrator dashboard invariants. Application actions authenticate separately;
-- these checks remain authoritative for direct API access and concurrent requests.
create function private.assert_administrator() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_administrator() then
    raise exception 'not authorized' using errcode = '42501';
  end if;
end;
$$;

create function private.validate_booking_transition() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.status = old.status then return new; end if;
  if old.status = 'pending' and new.status in ('confirmed', 'rejected') then return new; end if;
  if old.status = 'confirmed' and new.status = 'completed' then return new; end if;
  raise exception 'invalid booking transition' using errcode = '22023';
end;
$$;
create trigger bookings_validate_transition before update of status on public.bookings
for each row execute function private.validate_booking_transition();

create function private.validate_availability_block() returns trigger
language plpgsql set search_path = '' as $$
begin
  perform 1 from public.hotels where id = new.hotel_id for update;
  if exists (
    select 1 from public.bookings
    where hotel_id = new.hotel_id and status = 'confirmed'
      and daterange(check_in, check_out, '[)') && daterange(new.check_in, new.check_out, '[)')
  ) then
    raise exception 'availability block conflicts with a confirmed booking' using errcode = '23P01';
  end if;
  return new;
end;
$$;
create trigger availability_blocks_validate before insert or update on public.availability_blocks
for each row execute function private.validate_availability_block();

create function public.reject_booking(p_booking_id uuid, p_reason text default null) returns public.bookings
language plpgsql security definer set search_path = '' as $$
declare booking_row public.bookings;
begin
  perform private.assert_administrator();
  select * into booking_row from public.bookings where id = p_booking_id for update;
  if not found or booking_row.status <> 'pending' then
    raise exception 'booking is not pending' using errcode = '22023';
  end if;
  update public.bookings set status = 'rejected', rejection_reason = nullif(btrim(p_reason), ''),
    rejected_at = timezone('utc', now()), rejected_by = auth.uid()
  where id = p_booking_id returning * into booking_row;
  return booking_row;
end;
$$;

create function public.complete_booking(p_booking_id uuid) returns public.bookings
language plpgsql security definer set search_path = '' as $$
declare booking_row public.bookings;
begin
  perform private.assert_administrator();
  select * into booking_row from public.bookings where id = p_booking_id for update;
  if not found or booking_row.status <> 'confirmed' then
    raise exception 'booking is not confirmed' using errcode = '22023';
  end if;
  update public.bookings set status = 'completed', completed_at = timezone('utc', now()), completed_by = auth.uid()
  where id = p_booking_id returning * into booking_row;
  return booking_row;
end;
$$;

revoke all on function private.assert_administrator() from public;
revoke all on function private.validate_booking_transition() from public;
revoke all on function private.validate_availability_block() from public;
revoke all on function public.reject_booking(uuid, text) from public;
revoke all on function public.complete_booking(uuid) from public;
grant execute on function public.reject_booking(uuid, text) to authenticated;
grant execute on function public.complete_booking(uuid) to authenticated;
