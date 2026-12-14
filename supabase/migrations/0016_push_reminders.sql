-- Push reminders: activities that have BOTH a set time and an assignee notify the assignee when the time comes.
-- No service-role key is used. A scheduler (pg_cron + pg_net, set up outside this file because its command embeds a secret)
-- calls the Next.js route /api/cron/reminders; that route calls claim_due_reminders(secret) with the publishable key.
-- The secret's SHA-256 lives in reminder_config (no grants: unreachable for clients); the plain secret is only in Vercel env + the cron command.

alter table public.activity_occurrences add column if not exists reminded_at timestamptz;

create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);
create index if not exists push_subscriptions_user on public.push_subscriptions (user_id);
alter table public.push_subscriptions enable row level security; -- no policies and no grants: only the functions below touch it

create table if not exists public.reminder_config (secret_hash text primary key);
alter table public.reminder_config enable row level security;

-- Occurrence materialisation, factored out so the reminder job can run it for a household without a signed-in user.
create or replace function public._materialize(hid uuid, p_from date, p_to date, p_tz text) returns void
language plpgsql security definer set search_path = '' as $$
begin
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
end $$;
revoke execute on function public._materialize(uuid, date, date, text) from public, anon, authenticated;

create or replace function public.ensure_occurrences(p_from date, p_to date, p_tz text default 'Asia/Jakarta') returns void
language plpgsql security definer set search_path = '' as $$
declare hid uuid;
begin
  if p_to < p_from or p_to - p_from > 40 then raise exception 'invalid date range' using errcode = '22023'; end if;
  for hid in select household_id from public.household_members where user_id = (select auth.uid()) loop
    perform public._materialize(hid, p_from, p_to, p_tz);
  end loop;
end $$;

-- Signed-in user registers / refreshes this device. Re-assigns the endpoint if another account used the same browser.
create or replace function public.save_push_subscription(p_endpoint text, p_p256dh text, p_auth text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not signed in' using errcode = '42501'; end if;
  insert into public.push_subscriptions (user_id, endpoint, p256dh, auth) values (auth.uid(), p_endpoint, p_p256dh, p_auth)
  on conflict (endpoint) do update set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth;
end $$;
create or replace function public.remove_push_subscription(p_endpoint text) returns void
language sql security definer set search_path = '' as $$
  delete from public.push_subscriptions where endpoint = p_endpoint and user_id = auth.uid();
$$;
revoke execute on function public.save_push_subscription(text, text, text), public.remove_push_subscription(text) from public, anon;
grant execute on function public.save_push_subscription(text, text, text), public.remove_push_subscription(text) to authenticated;

-- Reminder job (secret-gated; callable with the publishable key). Claims occurrences whose time has arrived (within the window),
-- that are still pending, not reminded yet, and have an assignee with a registered device. Each occurrence is claimed once.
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
                  where m.id = coalesce(o.assigned_member_id, a.assigned_member_id))
    returning o.id as oid, a.title as atitle, o.due_at as odue, coalesce(o.assigned_member_id, a.assigned_member_id) as mid
  )
  select d.oid, d.atitle, d.odue, s.endpoint, s.p256dh, s.auth
  from due d join public.household_members m on m.id = d.mid join public.push_subscriptions s on s.user_id = m.user_id;
end $$;

create or replace function public.drop_push_subscription(p_secret text, p_endpoint text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.reminder_config where secret_hash = encode(sha256(convert_to(coalesce(p_secret, ''), 'UTF8')), 'hex')) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  delete from public.push_subscriptions where endpoint = p_endpoint;
end $$;
revoke execute on function public.claim_due_reminders(text, int), public.drop_push_subscription(text, text) from public;
grant execute on function public.claim_due_reminders(text, int), public.drop_push_subscription(text, text) to anon, authenticated;
