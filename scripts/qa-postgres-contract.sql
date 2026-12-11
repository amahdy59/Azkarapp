insert into auth.users values ('00000000-0000-4000-8000-000000000001'), ('00000000-0000-4000-8000-000000000002');
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-4000-8000-000000000001';
insert into public.profiles(id) values (auth.uid());
set request.jwt.claim.sub = '00000000-0000-4000-8000-000000000002';
do $$
begin
  if exists(select from public.profiles) then raise exception 'Cross-account profile visible'; end if;
  if has_table_privilege('anon','public.profiles','SELECT') then raise exception 'Unexpected anonymous grant'; end if;
end $$;
