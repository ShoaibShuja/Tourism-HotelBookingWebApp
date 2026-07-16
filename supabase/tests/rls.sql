-- Run with `supabase test db`. This verifies policy presence and key schema invariants.
begin;
select has_table('public', 'profiles');
select has_table('public', 'bookings');
select has_table('public', 'contact_inquiries');
select policies_are('public', 'administrator_users', array[]::text[]);
select has_index('public', 'bookings', 'bookings_confirmed_no_overlap');
select has_index('public', 'hotel_translations', 'hotel_translations_locale_category_idx');
select has_index('public', 'attraction_translations', 'attraction_translations_locale_category_idx');
select has_function('public', 'confirm_booking', array['uuid']);

-- Policy checks use request claims, not frontend authorization. Extend these fixtures after auth test users are seeded.
select row_security_active('public', 'profiles');
select row_security_active('public', 'bookings');
select row_security_active('public', 'favorites');
select row_security_active('public', 'contact_inquiries');
select policy_roles_are('public', 'bookings', 'bookings_create_own_pending', array['authenticated']::name[]);
select policy_roles_are('public', 'contact_inquiries', 'inquiries_insert_public', array['public']::name[]);
select policy_roles_are('public', 'hotels', 'hotels_public_active_read', array['public']::name[]);
select policy_roles_are('public', 'attractions', 'attractions_public_active_read', array['public']::name[]);
rollback;
