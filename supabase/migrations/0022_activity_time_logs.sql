-- Timer history: one row per finished stopwatch run of an activity.
create table public.activity_time_logs (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  activity_id uuid not null references public.activities (id) on delete cascade,
  member_id uuid references public.household_members (id) on delete set null,
  started_at timestamptz not null,
  duration_seconds int not null check (duration_seconds between 1 and 86400),
  created_at timestamptz not null default now()
);
create index on public.activity_time_logs (activity_id, created_at desc);
create index on public.activity_time_logs (household_id);
alter table public.activity_time_logs enable row level security;
create policy atl_select on public.activity_time_logs for select to authenticated using (public.is_member(household_id));
-- Any member may log a run, only as themselves, for an activity of their own household.
create policy atl_insert on public.activity_time_logs for insert to authenticated with check (
  public.is_member(household_id)
  and exists (select 1 from public.household_members m where m.id = member_id and m.user_id = (select auth.uid()) and m.household_id = activity_time_logs.household_id)
  and exists (select 1 from public.activities a where a.id = activity_id and a.household_id = activity_time_logs.household_id));
create policy atl_delete on public.activity_time_logs for delete to authenticated using (public.can_manage(household_id));
grant select, insert, delete on public.activity_time_logs to authenticated;
