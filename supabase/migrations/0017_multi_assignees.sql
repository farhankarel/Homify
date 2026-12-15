-- An activity can be assigned to several members. `assigned_member_ids` is the source of truth;
-- the old single `assigned_member_id` is kept in sync (= first assignee) so older clients keep working.
alter table public.activities add column assigned_member_ids uuid[] not null default '{}';
update public.activities set assigned_member_ids = array[assigned_member_id] where assigned_member_id is not null;

create or replace function public.sync_activity_assignees() returns trigger
language plpgsql set search_path = '' as $$
begin
  -- an old client that only wrote the single column
  if tg_op = 'UPDATE' and new.assigned_member_id is distinct from old.assigned_member_id and new.assigned_member_ids = old.assigned_member_ids then
    new.assigned_member_ids := case when new.assigned_member_id is null then '{}' else array[new.assigned_member_id] end;
  elsif tg_op = 'INSERT' and cardinality(new.assigned_member_ids) = 0 and new.assigned_member_id is not null then
    new.assigned_member_ids := array[new.assigned_member_id];
  end if;
  select coalesce(array_agg(x order by o), '{}') into new.assigned_member_ids
    from (select x, min(o) as o from unnest(new.assigned_member_ids) with ordinality t(x, o) group by x) d;
  if exists (select 1 from unnest(new.assigned_member_ids) x
             where not exists (select 1 from public.household_members m where m.id = x and m.household_id = new.household_id)) then
    raise exception 'assignee is not a member of this household' using errcode = '23503';
  end if;
  new.assigned_member_id := new.assigned_member_ids[1];
  return new;
end $$;
create trigger activities_sync_assignees before insert or update on public.activities
  for each row execute function public.sync_activity_assignees();

-- children/helpers may complete only tasks they are assigned to (any of the assignees); stars go to the completer when assigned, else the first assignee.
create or replace function public.complete_occurrence(occ uuid) returns int
language plpgsql security definer set search_path = '' as $$
declare
  o public.activity_occurrences%rowtype; a public.activities%rowtype;
  me public.household_members%rowtype; cid uuid; stars int;
begin
  select * into o from public.activity_occurrences where id = occ;
  if not found then raise exception 'occurrence not found' using errcode = 'P0002'; end if;
  select * into me from public.household_members where household_id = o.household_id and user_id = auth.uid();
  if not found then raise exception 'not a member' using errcode = '42501'; end if;
  select * into a from public.activities where id = o.activity_id;
  if me.role in ('child', 'helper') and o.assigned_member_id is distinct from me.id and not (me.id = any(a.assigned_member_ids)) then
    raise exception 'activity is not assigned to you' using errcode = '42501';
  end if;
  stars := a.reward_stars;
  insert into public.activity_completions (occurrence_id, household_id, completed_by, stars_awarded)
  values (o.id, o.household_id, me.id, stars) on conflict (occurrence_id) do nothing returning id into cid;
  if cid is null then return 0; end if;
  insert into public.star_transactions (household_id, member_id, completion_id, amount, reason)
  values (o.household_id, coalesce(o.assigned_member_id, case when me.id = any(a.assigned_member_ids) then me.id else a.assigned_member_ids[1] end, me.id), cid, stars, a.title);
  update public.activity_occurrences set status = 'completed' where id = o.id;
  return stars;
end $$;

create or replace function public.uncomplete_occurrence(occ uuid) returns int
language plpgsql security definer set search_path = '' as $$
declare
  o public.activity_occurrences%rowtype; a public.activities%rowtype;
  me public.household_members%rowtype; removed int;
begin
  select * into o from public.activity_occurrences where id = occ;
  if not found then raise exception 'occurrence not found' using errcode = 'P0002'; end if;
  select * into me from public.household_members where household_id = o.household_id and user_id = auth.uid();
  if not found then raise exception 'not a member' using errcode = '42501'; end if;
  select * into a from public.activities where id = o.activity_id;
  if me.role in ('child', 'helper') and o.assigned_member_id is distinct from me.id and not (me.id = any(a.assigned_member_ids)) then
    raise exception 'activity is not assigned to you' using errcode = '42501';
  end if;
  delete from public.activity_completions where occurrence_id = o.id returning stars_awarded into removed;
  update public.activity_occurrences set status = 'pending' where id = o.id;
  return coalesce(removed, 0);
end $$;

-- reminders go to every assignee that has a registered device
create or replace function public.claim_due_reminders(p_secret text, p_window_minutes int default 10)
returns table (o_id uuid, o_title text, o_due timestamptz, o_endpoint text, o_p256dh text, o_auth text)
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare hid uuid;
begin
  if not exists (select 1 from public.reminder_config where secret_hash = encode(sha256(convert_to(coalesce(p_secret, ''), 'UTF8')), 'hex')) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  for hid in select distinct m.household_id from public.push_subscriptions s join public.household_members m on m.user_id = s.user_id loop
    perform public._materialize(hid, (now() at time zone 'Asia/Jakarta')::date, (now() at time zone 'Asia/Jakarta')::date, 'Asia/Jakarta');
  end loop;
  return query
  with due as (
    update public.activity_occurrences o set reminded_at = now()
    from public.activities a
    where a.id = o.activity_id and a.is_active and a.has_time and o.status = 'pending' and o.reminded_at is null
      and o.due_at <= now() and o.due_at > now() - make_interval(mins => p_window_minutes)
      and exists (select 1 from public.household_members m join public.push_subscriptions s on s.user_id = m.user_id
                  where m.id = any(case when o.assigned_member_id is not null then array[o.assigned_member_id] else a.assigned_member_ids end))
    returning o.id as oid, a.title as atitle, o.due_at as odue,
              case when o.assigned_member_id is not null then array[o.assigned_member_id] else a.assigned_member_ids end as mids
  )
  select d.oid, d.atitle, d.odue, s.endpoint, s.p256dh, s.auth
  from due d join public.household_members m on m.id = any(d.mids) join public.push_subscriptions s on s.user_id = m.user_id;
end $$;
revoke execute on function public.complete_occurrence(uuid), public.uncomplete_occurrence(uuid) from public, anon;
grant execute on function public.complete_occurrence(uuid), public.uncomplete_occurrence(uuid) to authenticated;
revoke execute on function public.claim_due_reminders(text, int) from public;
grant execute on function public.claim_due_reminders(text, int) to anon, authenticated;
