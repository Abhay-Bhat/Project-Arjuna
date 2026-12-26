-- Apply after certifications.sql. No existing application rows are changed.
begin;
create table public.forge_learning (
 owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
 id text not null check (id ~ '^[a-zA-Z0-9-]{1,90}$'),
 version integer not null check (version>0),
 changed timestamptz not null default now(),
 payload jsonb not null check ((
   jsonb_typeof(payload)='object' and octet_length(payload::text)<=40000 and
   payload->>'kind' in ('topic','lab','session','skill') and
   length(trim(payload->>'title')) between 1 and 220 and
   (payload->>'minutes')::integer between 0 and 525600 and
   payload->>'status' in ('Not started','In progress','Blocked','Completed','Deferred')
 ) is true),
 primary key(owner,id)
);
alter table public.forge_learning enable row level security;
revoke all on public.forge_learning from public,anon,authenticated;
grant select,insert,update on public.forge_learning to authenticated;
create policy own_learning on public.forge_learning for all to authenticated
 using(owner=(select auth.uid())) with check (owner=(select auth.uid()));
create trigger guard_learning before insert or update on public.forge_learning
 for each row execute function public.cert_version();
alter publication supabase_realtime add table public.forge_learning;
commit;
