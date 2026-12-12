-- Materialises dated occurrences from each active activity's recurrence rule (idempotent: unique (activity_id, due_at)).
-- Called by the app before it lists a day/week. Day arithmetic is done in p_tz (Indonesia has no DST).
-- assigned_member_id is left null on purpose: the occurrence inherits the activity's assignee until a per-occurrence override exists.
create function public.ensure_occurrences(p_from date, p_to date, p_tz text default 'Asia/Jakarta') returns void
language plpgsql security definer set search_path = '' as $$
declare hid uuid;
begin
  if p_to < p_from or p_to - p_from > 40 then raise exception 'invalid date range' using errcode = '22023'; end if;
  for hid in select household_id from public.household_members where user_id = (select auth.uid()) loop
    insert into public.activity_occurrences (activity_id, household_id, due_at)
    select a.id, a.household_id, ((dd + (a.start_at at time zone p_tz)::time) at time zone p_tz)
    from public.activities a
    cross join lateral (select p_from + i as dd from generate_series(0, p_to - p_from) i) days
    where a.household_id = hid and a.is_active
      and dd >= (a.start_at at time zone p_tz)::date
      and case
        when a.recurrence_rule is null then dd = (a.start_at at time zone p_tz)::date
        when a.recurrence_rule like 'FREQ=DAILY%' then true
        when a.recurrence_rule like 'FREQ=WEEKLY%' then
          case when a.recurrence_rule like '%BYDAY=%'
            then substring(a.recurrence_rule from 'BYDAY=([A-Z,]+)') ~ ('(^|,)' || (array['SU','MO','TU','WE','TH','FR','SA'])[extract(dow from dd)::int + 1] || '(,|$)')
            else extract(dow from dd) = extract(dow from (a.start_at at time zone p_tz)::date) end
        when a.recurrence_rule like 'FREQ=MONTHLY%' then
          extract(day from dd) = least(extract(day from (a.start_at at time zone p_tz)::date), extract(day from (date_trunc('month', dd) + interval '1 month - 1 day')))
        else false end
    on conflict (activity_id, due_at) do nothing;
  end loop;
end $$;
revoke execute on function public.ensure_occurrences(date, date, text) from public, anon;
grant execute on function public.ensure_occurrences(date, date, text) to authenticated;
