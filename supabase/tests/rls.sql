-- Run with `supabase test db`. This verifies policy presence and key schema invariants.
begin;
select has_table('public', 'profiles');
select has_table('public', 'bookings');
select has_table('public', 'contact_inquiries');
select policies_are('public', 'administrator_users', array[]::text[]);
select has_index('public', 'bookings', 'bookings_confirmed_no_overlap');
select has_function('public', 'confirm_booking', array['uuid']);
rollback;
