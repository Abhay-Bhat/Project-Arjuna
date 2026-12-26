-- Apply once in a Supabase SQL session as the project owner.
begin;
create table public.forge_milestones (
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id text not null check (id ~ '^(track-([1-9]|1[012])|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$'),
  title text not null check (length(trim(title)) > 0 and length(title)<=150),
  technology text not null check (length(trim(technology)) > 0 and length(technology)<=100),
  description text not null check (length(description)<=4000),
  criteria text not null check (length(criteria)<=4000),
  evidence text not null check (length(evidence)<=4000),
  priority text not null check (priority in ('P0','P1','P2')),
  status text not null check (status in ('Not started','In progress','Blocked','Completed','Deferred')),
  date date not null check (date between '2027-01-01' and '2027-12-31'),
  minutes integer not null check (minutes between 0 and 525600),
  dependencies text[] not null default '{}' check (cardinality(dependencies)<=100 and not (id=any(dependencies)) and octet_length(dependencies::text)<=5000),
  version int not null check (version>0),
  changed timestamptz not null default now(),
  primary key(owner,id)
);
create table public.forge_history (
  owner uuid not null,
  id text not null,
  version int not null,
  snapshot jsonb not null,
  primary key(owner,id,version),
  foreign key(owner,id) references public.forge_milestones(owner,id) on delete cascade
);
alter table public.forge_milestones enable row level security;
alter table public.forge_history enable row level security;
revoke all on public.forge_milestones,public.forge_history from public,anon,authenticated;
grant select,insert,update on public.forge_milestones to authenticated;
grant select on public.forge_history to authenticated;
create policy own_milestones on public.forge_milestones for all to authenticated
 using (owner=(select auth.uid())) with check (owner=(select auth.uid()));
create policy own_history on public.forge_history for select to authenticated
 using (owner=(select auth.uid()));

create function public.forge_version() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if tg_op='INSERT' then
   if new.version<>1 then raise exception 'Invalid starting version'; end if;
 else
   if new.owner<>old.owner or new.id<>old.id or new.version<>old.version+1 then
     raise exception 'Stale or invalid revision';
   end if;
   insert into public.forge_history values(old.owner,old.id,old.version,to_jsonb(old));
 end if;
 new.changed=clock_timestamp();
 return new;
end;
$$;
revoke execute on function public.forge_version() from public,anon,authenticated;
create trigger guard_revision before insert or update on public.forge_milestones
 for each row execute function public.forge_version();
alter publication supabase_realtime add table public.forge_milestones;
commit;
