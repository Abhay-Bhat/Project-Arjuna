-- Apply once after certifications.sql with a verified project backup.
begin;
create table public.mission_records (
 owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
 id text not null check(id ~ '^[a-zA-Z0-9-]{1,120}$'),
 version integer not null check(version>0),
 changed timestamptz not null default now(),
 payload jsonb not null check ((jsonb_typeof(payload)='object'
 and payload->>'kind' in ('plan','activity','topic','lecture','practice','log','resource','mentor')
 and octet_length(payload::text)<=2000000) is true),
 primary key(owner,id)
);
alter table public.mission_records enable row level security;
revoke all on public.mission_records from public,anon,authenticated;
grant select,insert,update on public.mission_records to authenticated;
create policy own_mission on public.mission_records for all to authenticated
 using(owner=(select auth.uid())) with check (owner=(select auth.uid()));
create trigger guard_mission before insert or update on public.mission_records
 for each row execute function public.cert_version();
alter publication supabase_realtime add table public.mission_records;
commit;
