-- Stored RLS policies call this security-definer helper for public and authenticated reads.
-- Grant only function execution; the private schema remains inaccessible to API roles.
grant execute on function private.is_administrator() to anon, authenticated;
