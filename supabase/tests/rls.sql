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
select has_function('public', 'reject_booking', array['uuid', 'text']);
select has_function('public', 'complete_booking', array['uuid']);
select has_function('public', 'create_booking_request', array['uuid', 'date', 'date', 'smallint', 'text', 'text', 'text', 'uuid']);
select has_function('public', 'get_hotel_unavailable_ranges', array['uuid', 'date', 'date']);
select has_index('public', 'bookings', 'bookings_user_request_token_key');
select has_trigger('public', 'bookings', 'bookings_rate_limit');
select hasnt_trigger('public', 'bookings', 'bookings_enqueue_notification');
select hasnt_table('public', 'notification_outbox');
select ok(
  not has_schema_privilege('anon', 'private', 'usage'),
  'anonymous requests cannot access the private schema directly'
);
select ok(
  has_function_privilege('anon', 'private.is_administrator()', 'execute'),
  'anonymous requests can execute the administrator RLS predicate'
);
select ok(
  not has_schema_privilege('authenticated', 'private', 'usage'),
  'authenticated requests cannot access the private schema directly'
);
select ok(
  has_function_privilege('authenticated', 'private.is_administrator()', 'execute'),
  'authenticated requests can execute the administrator RLS predicate'
);

-- Policy checks use request claims, not frontend authorization. Extend these fixtures after auth test users are seeded.
select row_security_active('public', 'profiles');
select row_security_active('public', 'bookings');
select row_security_active('public', 'favorites');
select row_security_active('public', 'contact_inquiries');
select policies_are('public', 'bookings', array['bookings_admin_update', 'bookings_select_own_or_admin']::text[]);
select policy_roles_are('public', 'contact_inquiries', 'inquiries_insert_public', array['public']::name[]);
select policy_roles_are('public', 'hotels', 'hotels_public_active_read', array['public']::name[]);
select policy_roles_are('public', 'attractions', 'attractions_public_active_read', array['public']::name[]);
rollback;
