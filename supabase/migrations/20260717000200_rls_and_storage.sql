alter table public.profiles enable row level security;
alter table public.administrator_users enable row level security;
alter table public.provinces enable row level security;
alter table public.cities enable row level security;
alter table public.hotels enable row level security;
alter table public.hotel_translations enable row level security;
alter table public.hotel_images enable row level security;
alter table public.amenities enable row level security;
alter table public.hotel_amenities enable row level security;
alter table public.attractions enable row level security;
alter table public.attraction_translations enable row level security;
alter table public.attraction_images enable row level security;
alter table public.availability_blocks enable row level security;
alter table public.bookings enable row level security;
alter table public.favorites enable row level security;
alter table public.reviews enable row level security;
alter table public.contact_inquiries enable row level security;

create policy "profiles_select_own_or_admin" on public.profiles for select to authenticated using ((select auth.uid()) = id or (select private.is_administrator()));
create policy "profiles_update_own_or_admin" on public.profiles for update to authenticated using ((select auth.uid()) = id or (select private.is_administrator())) with check ((select auth.uid()) = id or (select private.is_administrator()));
create policy "administrator_status_self_read" on public.administrator_users for select to authenticated using (user_id = (select auth.uid()));

create policy "reference_data_public_read" on public.provinces for select using (true);
create policy "cities_public_read" on public.cities for select using (true);
create policy "amenities_public_read" on public.amenities for select using (true);
create policy "reference_admin_write" on public.provinces for all to authenticated using ((select private.is_administrator())) with check ((select private.is_administrator()));
create policy "cities_admin_write" on public.cities for all to authenticated using ((select private.is_administrator())) with check ((select private.is_administrator()));
create policy "amenities_admin_write" on public.amenities for all to authenticated using ((select private.is_administrator())) with check ((select private.is_administrator()));

create policy "hotels_public_active_read" on public.hotels for select using (is_active or (select private.is_administrator()));
create policy "hotel_translations_public_active_read" on public.hotel_translations for select using (exists (select 1 from public.hotels where hotels.id = hotel_translations.hotel_id and (hotels.is_active or (select private.is_administrator()))));
create policy "hotel_images_public_active_read" on public.hotel_images for select using (exists (select 1 from public.hotels where hotels.id = hotel_images.hotel_id and (hotels.is_active or (select private.is_administrator()))));
create policy "hotel_amenities_public_active_read" on public.hotel_amenities for select using (exists (select 1 from public.hotels where hotels.id = hotel_amenities.hotel_id and (hotels.is_active or (select private.is_administrator()))));
create policy "hotels_admin_write" on public.hotels for all to authenticated using ((select private.is_administrator())) with check ((select private.is_administrator()));
create policy "hotel_translations_admin_write" on public.hotel_translations for all to authenticated using ((select private.is_administrator())) with check ((select private.is_administrator()));
create policy "hotel_images_admin_write" on public.hotel_images for all to authenticated using ((select private.is_administrator())) with check ((select private.is_administrator()));
create policy "hotel_amenities_admin_write" on public.hotel_amenities for all to authenticated using ((select private.is_administrator())) with check ((select private.is_administrator()));

create policy "attractions_public_active_read" on public.attractions for select using (is_active or (select private.is_administrator()));
create policy "attraction_translations_public_active_read" on public.attraction_translations for select using (exists (select 1 from public.attractions where attractions.id = attraction_translations.attraction_id and (attractions.is_active or (select private.is_administrator()))));
create policy "attraction_images_public_active_read" on public.attraction_images for select using (exists (select 1 from public.attractions where attractions.id = attraction_images.attraction_id and (attractions.is_active or (select private.is_administrator()))));
create policy "attractions_admin_write" on public.attractions for all to authenticated using ((select private.is_administrator())) with check ((select private.is_administrator()));
create policy "attraction_translations_admin_write" on public.attraction_translations for all to authenticated using ((select private.is_administrator())) with check ((select private.is_administrator()));
create policy "attraction_images_admin_write" on public.attraction_images for all to authenticated using ((select private.is_administrator())) with check ((select private.is_administrator()));

create policy "availability_admin_only" on public.availability_blocks for all to authenticated using ((select private.is_administrator())) with check ((select private.is_administrator()));
create policy "bookings_select_own_or_admin" on public.bookings for select to authenticated using (user_id = (select auth.uid()) or (select private.is_administrator()));
create policy "bookings_create_own_pending" on public.bookings for insert to authenticated with check (user_id = (select auth.uid()) and status = 'pending');
create policy "bookings_admin_update" on public.bookings for update to authenticated using ((select private.is_administrator())) with check ((select private.is_administrator()));
create policy "favorites_own" on public.favorites for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "reviews_visible_or_owner_or_admin" on public.reviews for select using (is_visible or user_id = (select auth.uid()) or (select private.is_administrator()));
create policy "reviews_insert_completed_own_booking" on public.reviews for insert to authenticated with check (user_id = (select auth.uid()) and exists (select 1 from public.bookings where bookings.id = reviews.booking_id and bookings.user_id = (select auth.uid()) and bookings.hotel_id = reviews.hotel_id and bookings.status = 'completed'));
create policy "reviews_update_owner_or_admin" on public.reviews for update to authenticated using (user_id = (select auth.uid()) or (select private.is_administrator())) with check (user_id = (select auth.uid()) or (select private.is_administrator()));
create policy "reviews_delete_owner_or_admin" on public.reviews for delete to authenticated using (user_id = (select auth.uid()) or (select private.is_administrator()));
create policy "inquiries_insert_public" on public.contact_inquiries for insert with check (user_id is null or user_id = (select auth.uid()));
create policy "inquiries_admin_only" on public.contact_inquiries for all to authenticated using ((select private.is_administrator())) with check ((select private.is_administrator()));

insert into storage.buckets (id, name, public) values ('hotel-images', 'hotel-images', false), ('attraction-images', 'attraction-images', false) on conflict (id) do update set public = false;
create policy "hotel_images_read_referenced_active" on storage.objects for select using (bucket_id = 'hotel-images' and exists (select 1 from public.hotel_images images join public.hotels on hotels.id = images.hotel_id where images.storage_path = name and (hotels.is_active or (select private.is_administrator()))));
create policy "attraction_images_read_referenced_active" on storage.objects for select using (bucket_id = 'attraction-images' and exists (select 1 from public.attraction_images images join public.attractions on attractions.id = images.attraction_id where images.storage_path = name and (attractions.is_active or (select private.is_administrator()))));
create policy "hotel_images_admin_manage" on storage.objects for all to authenticated using (bucket_id = 'hotel-images' and (select private.is_administrator())) with check (bucket_id = 'hotel-images' and (select private.is_administrator()));
create policy "attraction_images_admin_manage" on storage.objects for all to authenticated using (bucket_id = 'attraction-images' and (select private.is_administrator())) with check (bucket_id = 'attraction-images' and (select private.is_administrator()));

revoke all on schema private from public;
revoke all on function private.is_administrator() from public;
revoke all on function private.create_profile_for_user() from public;
revoke all on function private.lock_hotel_for_booking() from public;
revoke all on function private.validate_booking() from public;
revoke all on function public.confirm_booking(uuid) from public;
grant execute on function public.confirm_booking(uuid) to authenticated;
