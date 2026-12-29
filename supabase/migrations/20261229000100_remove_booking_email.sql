drop trigger bookings_enqueue_notification on public.bookings;
drop function private.enqueue_booking_notification();
drop table public.notification_outbox;
drop type public.notification_delivery_status;
drop type public.notification_event;
