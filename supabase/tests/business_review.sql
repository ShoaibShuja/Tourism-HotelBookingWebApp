begin;
select plan(1);
insert into auth.users (id, raw_user_meta_data) values
 ('30000000-0000-4000-8000-000000000001', '{}'),
 ('30000000-0000-4000-8000-000000000002', '{}'),
 ('30000000-0000-4000-8000-000000000003', '{}');
insert into public.administrator_users(user_id) values ('30000000-0000-4000-8000-000000000001');
insert into public.provinces(slug,name_en,name_fa,name_ps) values ('business-test','Test','Test','Test');
insert into public.cities(province_id,slug,name_en,name_fa,name_ps) select id,'business-test','Test','Test','Test' from public.provinces where slug='business-test';
insert into public.hotels(id,slug,city_id,star_rating,base_price_afn,max_guests) select '31000000-0000-4000-8000-000000000001','business-test',id,3,100,2 from public.cities where slug='business-test';
set local role authenticated;
select set_config('request.jwt.claim.sub','30000000-0000-4000-8000-000000000002',true);
insert into public.business_applications(user_id,business_name,contact_details) values ('30000000-0000-4000-8000-000000000002','Test','Contact');
do $$ begin
  begin perform public.set_business_access('30000000-0000-4000-8000-000000000002',true); raise exception 'unauthorized grant succeeded'; exception when insufficient_privilege then null; end;
  begin insert into public.business_hotel_requests(user_id,hotel_id,request_type,details) values ('30000000-0000-4000-8000-000000000002',null,'create','Test'); raise exception 'inactive submission succeeded'; exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.claim.sub','30000000-0000-4000-8000-000000000001',true);
select public.review_business_application((select id from public.business_applications where business_name='Test'),true,null);
select set_config('request.jwt.claim.sub','30000000-0000-4000-8000-000000000002',true);
insert into public.business_hotel_requests(user_id,hotel_id,request_type,details) values ('30000000-0000-4000-8000-000000000002','31000000-0000-4000-8000-000000000001','manage','Claim');
do $$ begin
  begin insert into public.business_hotel_requests(user_id,hotel_id,request_type,details) values ('30000000-0000-4000-8000-000000000002','31000000-0000-4000-8000-000000000001','change','Edit'); raise exception 'unassigned edit succeeded'; exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.claim.sub','30000000-0000-4000-8000-000000000001',true);
select public.review_business_hotel_request((select id from public.business_hotel_requests where request_type='manage'),true,'Verified',null);
select set_config('request.jwt.claim.sub','30000000-0000-4000-8000-000000000002',true);
insert into public.business_hotel_requests(user_id,hotel_id,request_type,details) values ('30000000-0000-4000-8000-000000000002','31000000-0000-4000-8000-000000000001','change','Edit');
select set_config('request.jwt.claim.sub','30000000-0000-4000-8000-000000000003',true);
do $$ begin if exists(select 1 from public.business_hotel_requests) or exists(select 1 from public.business_applications) then raise exception 'private records leaked'; end if; end $$;
select set_config('request.jwt.claim.sub','30000000-0000-4000-8000-000000000001',true);
select public.set_business_access('30000000-0000-4000-8000-000000000002',false,null);
select set_config('request.jwt.claim.sub','30000000-0000-4000-8000-000000000002',true);
do $$ begin
  begin insert into public.business_hotel_requests(user_id,hotel_id,request_type,details) values ('30000000-0000-4000-8000-000000000002',null,'create','Test'); raise exception 'revoked submission succeeded'; exception when insufficient_privilege then null; end;
end $$;
reset role;
select pass('business applications, assignment, isolation and revocation');
select * from finish();
rollback;
