# Remove automatic booking email

- Goal: stop automated booking requests and status emails and remove their configuration.
- Scope: remove the scheduled sender and app environment entries, then remove the enqueue trigger and delivery schema through a forward migration. Update hosted seeds, database types, and deployment instructions.
- Keep Supabase Auth, booking and inquiry contact data, and booking status workflows. Existing booking and inquiry RLS policies and RPCs remain in effect.
- Verify that historical migrations still apply cleanly in order, the upgrade preserves booking data, and all four booking states still work. Run app checks and available browser coverage in all three locales.
- For existing installations, disable any old scheduler and deployed sender before applying the migration. Keep a protected backup if delivery history must be retained. The migration deletes delivery records. Any rollback that restores those records needs the pre-change backup and a reviewed corrective migration.
- Acceptance: the app requires no email delivery secrets and cannot enqueue or send automatic booking emails.
