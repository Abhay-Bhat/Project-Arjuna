-- Optional. Run once after creating the Supabase project.
begin;
create table public.recruiter_snapshots (
  owner uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  handle uuid not null unique default gen_random_uuid(),
  document jsonb not null check (
    (jsonb_typeof(document)='object' and document->>'schema'='engineering-1'
    and jsonb_typeof(document->'items')='array'
    and octet_length(document::text)<7500000) is true
  )
);
alter table public.recruiter_snapshots enable row level security;
revoke all on public.recruiter_snapshots from public,anon,authenticated;
grant select, insert, delete on public.recruiter_snapshots to authenticated;
grant update(document) on public.recruiter_snapshots to authenticated;
create policy own_snapshot on public.recruiter_snapshots for all to authenticated
 using (owner=(select auth.uid())) with check (owner=(select auth.uid()));

-- Public access only to a deliberately published document by opaque handle.
create function public.read_portfolio(public_id uuid) returns jsonb
language sql stable security definer set search_path='' as $$
  select document from public.recruiter_snapshots where handle=public_id
$$;
revoke all on function public.read_portfolio(uuid) from public;
grant execute on function public.read_portfolio(uuid) to anon,authenticated;
commit;
