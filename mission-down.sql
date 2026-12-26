-- Non-destructive rollback. Stop new clients first. Re-enable by reversing these operations.
begin;
alter publication supabase_realtime drop table public.mission_records;
revoke all on public.mission_records from authenticated;
alter table public.mission_records rename to mission_records_archive;
commit;
