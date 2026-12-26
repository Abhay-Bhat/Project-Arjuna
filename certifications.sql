-- Additive migration after database.sql
begin;
create table public.forge_cert_records (
 owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
 id text not null check (id ~ '^[a-z0-9-]{1,64}$'),
 version integer not null check (version>0),
 payload jsonb not null check ((
   jsonb_typeof(payload)='object' and octet_length(payload::text)<=100000 and
   payload ?& array['kind','title'] and
   jsonb_typeof(payload->'title')='string' and length(trim(payload->>'title')) between 1 and 200 and
   (payload->>'kind') in ('cert','objective','activity','attempt','scenario') and
   (payload->>'kind'<>'cert' or (
     payload ?& array['priority','activation','year','extra'] and
     payload->>'activation' in ('Catalog only','Planned','Actively preparing','Paused','Deferred','Completed','Archived') and
     payload->>'priority' in ('Primary','Optional High','Optional Medium','Optional Low','Stretch','Future','Deferred') and
     (payload->>'year')::int between 2027 and 2100 and (payload->>'extra')::numeric between 0 and 10000
   ))
 ) is true),
 changed timestamptz not null default now(),
 primary key(owner,id)
);
alter table public.forge_cert_records enable row level security;
revoke all on public.forge_cert_records from public,anon,authenticated;
grant select,insert,update on public.forge_cert_records to authenticated;
create policy own_cert_records on public.forge_cert_records for all to authenticated
 using (owner=(select auth.uid())) with check (owner=(select auth.uid()));
create function public.cert_version() returns trigger language plpgsql set search_path='' as $$
begin
 if tg_op='INSERT' then
   if new.version<>1 then raise exception 'Invalid starting version'; end if;
 elsif new.owner<>old.owner or new.id<>old.id or new.version<>old.version+1
    or new.payload->>'kind'<>old.payload->>'kind' then
   raise exception 'Invalid revision';
 end if;
 new.changed=clock_timestamp();
 return new;
end;
$$;
create trigger guard_cert before insert or update on public.forge_cert_records
 for each row execute function public.cert_version();
alter publication supabase_realtime add table public.forge_cert_records;
commit;
