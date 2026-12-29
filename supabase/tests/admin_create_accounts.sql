begin;
select plan(1);
insert into auth.users (id, raw_user_meta_data) values
  ('40000000-0000-4000-8000-000000000001', '{}'),
  ('40000000-0000-4000-8000-000000000002', '{}');
insert into public.administrator_users (user_id) values ('40000000-0000-4000-8000-000000000001');
set local role authenticated;
select set_config('request.jwt.claim.sub', '40000000-0000-4000-8000-000000000002', true);
do $$ begin
  begin
    perform public.grant_new_business_account('40000000-0000-4000-8000-000000000002');
    raise exception 'non-administrator grant succeeded';
  exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.claim.sub', '40000000-0000-4000-8000-000000000001', true);
select public.grant_new_business_account('40000000-0000-4000-8000-000000000002');
do $$ begin
  if not exists (select 1 from public.business_accounts where user_id = '40000000-0000-4000-8000-000000000002' and active and updated_by = '40000000-0000-4000-8000-000000000001') then
    raise exception 'business access was not created';
  end if;
end $$;
select pass('administrator-only business grant');
select * from finish();
rollback;
