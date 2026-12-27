-- New table only. No sign-up, delete, insert or ownership changes from the browser.
begin;
create table public.finance_vaults (
 owner uuid primary key references auth.users(id) on delete restrict,
 email_digest text not null check (email_digest ~ '^[0-9a-f]{64}$'),
 revision integer not null default 1 check(revision > 0),
 envelope jsonb not null check (jsonb_typeof(envelope)='object'
   and envelope ?& array['box','rescue','tag'] and octet_length(envelope::text) <= 24000000)
);
alter table public.finance_vaults enable row level security;
revoke all on public.finance_vaults from public, anon, authenticated;
grant select on public.finance_vaults to authenticated;
grant update (revision,envelope) on public.finance_vaults to authenticated;
create policy finance_owner on public.finance_vaults for all to authenticated
 using (owner = (select auth.uid()) and email_digest = encode(sha256(convert_to(lower((select auth.jwt())->>'email'),'UTF8')),'hex'))
 with check (owner = (select auth.uid()) and email_digest = encode(sha256(convert_to(lower((select auth.jwt())->>'email'),'UTF8')),'hex'));
create function public.finance_revision() returns trigger language plpgsql set search_path='' as $$
begin
 if new.revision <> old.revision+1 or old.owner <> new.owner or new.envelope->>'tag' is distinct from old.envelope->>'tag' then
   raise exception 'Invalid vault revision';
 end if;
 return new;
end;
$$;
revoke execute on function public.finance_revision() from public,anon,authenticated;
create trigger finance_version before update on public.finance_vaults
 for each row execute function public.finance_revision();
commit;
