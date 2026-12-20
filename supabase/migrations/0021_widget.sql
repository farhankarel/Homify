-- iOS widget (Scriptable): a personal read-only token. The plain token is shown once; only its SHA-256 is stored (no grants on the table).
-- widget_summary(token) is callable without a session and returns today's activities + weekly stars of the token owner's household.
create table public.widget_tokens (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  token_hash text not null unique,
  created_at timestamptz not null default now()
);
alter table public.widget_tokens enable row level security; -- no policies, no grants: only the functions below touch it

create function public.create_widget_token() returns text
language plpgsql security definer set search_path = '' as $$
declare tok text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
begin
  if (select auth.uid()) is null then raise exception 'not signed in' using errcode = '42501'; end if;
  insert into public.widget_tokens (user_id, token_hash) values ((select auth.uid()), encode(sha256(convert_to(tok, 'UTF8')), 'hex'))
  on conflict (user_id) do update set token_hash = excluded.token_hash, created_at = now();
  return tok;
end $$;
revoke execute on function public.create_widget_token() from public, anon;
grant execute on function public.create_widget_token() to authenticated;

create function public.revoke_widget_token() returns void
language sql security definer set search_path = '' as $$
  delete from public.widget_tokens where user_id = (select auth.uid());
$$;
revoke execute on function public.revoke_widget_token() from public, anon;
grant execute on function public.revoke_widget_token() to authenticated;

create function public.widget_summary(p_token text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid; hid uuid; mid uuid; hname text; mname text;
  tz constant text := 'Asia/Jakarta';
  today date := (now() at time zone 'Asia/Jakarta')::date;
  wk date; stars int; goal int; tasks jsonb;
begin
  select user_id into uid from public.widget_tokens where token_hash = encode(sha256(convert_to(coalesce(p_token, ''), 'UTF8')), 'hex');
  if uid is null then raise exception 'forbidden' using errcode = '42501'; end if;
  select m.household_id, m.id, m.display_name, h.name into hid, mid, mname, hname
    from public.household_members m join public.households h on h.id = m.household_id where m.user_id = uid order by m.created_at limit 1;
  if hid is null then raise exception 'forbidden' using errcode = '42501'; end if;
  perform public._materialize(hid, today, today, tz);
  wk := today - ((extract(isodow from today)::int) - 1);
  select coalesce(sum(amount), 0) into stars from public.star_transactions
    where household_id = hid and created_at >= (wk::timestamp at time zone tz) and created_at < ((wk + 7)::timestamp at time zone tz);
  select coalesce((select target_stars from public.weekly_goals where household_id = hid and week_start = wk), 50) into goal;
  select coalesce(jsonb_agg(t order by t.due), '[]'::jsonb) into tasks from (
    select o.due_at as due, a.title, a.reward_stars as stars, (o.status = 'completed') as done,
      case when a.has_time then to_char(o.due_at at time zone tz, 'HH24:MI') end as time,
      (select r.name from public.rooms r where r.id = a.room_id) as room,
      coalesce((select jsonb_agg(left(m2.display_name, 1)) from public.household_members m2 where m2.id = any (coalesce(a.assigned_member_ids, '{}'))), '[]'::jsonb) as who,
      (mid = any (coalesce(a.assigned_member_ids, '{}'))) as mine
    from public.activity_occurrences o join public.activities a on a.id = o.activity_id
    where o.household_id = hid and a.is_active and o.due_at >= (today::timestamp at time zone tz) and o.due_at < ((today + 1)::timestamp at time zone tz)
    limit 40) t;
  return jsonb_build_object('household', hname, 'member', mname, 'date', today, 'stars', stars, 'goal', goal,
    'done', (select count(*) from jsonb_array_elements(tasks) x where (x->>'done')::bool),
    'total', jsonb_array_length(tasks), 'tasks', tasks);
end $$;
revoke execute on function public.widget_summary(text) from public;
grant execute on function public.widget_summary(text) to anon, authenticated;
