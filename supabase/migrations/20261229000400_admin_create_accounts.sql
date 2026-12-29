-- Only an authenticated administrator may grant business access.
create function public.grant_new_business_account(p_user_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.assert_administrator();
  insert into public.business_accounts (user_id, active, updated_by)
  values (p_user_id, true, auth.uid());
end; $$;
revoke all on function public.grant_new_business_account(uuid) from public, anon;
grant execute on function public.grant_new_business_account(uuid) to authenticated;
