-- Homify initial schema (see docs/DATA_MODEL.md). Household isolation is enforced here with RLS.

-- ───────── enums ─────────
create type public.member_role as enum ('owner', 'adult', 'child', 'helper');
create type public.occurrence_status as enum ('pending', 'completed', 'skipped');
create type public.inventory_tx_type as enum ('add', 'use', 'adjust', 'finished', 'purchase');
create type public.grocery_source as enum ('inventory', 'meal', 'manual');
create type public.meal_type as enum ('breakfast', 'lunch', 'dinner', 'snack');

-- ───────── profiles ─────────
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text,
  avatar_url text,
  created_at timestamptz not null default now()
);

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'name', split_part(coalesce(new.email, ''), '@', 1)))
  on conflict (id) do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ───────── households & members ─────────
create table public.households (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 60),
  owner_id uuid not null references public.profiles (id),
  invite_code text not null unique
    default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6)),
  created_at timestamptz not null default now()
);

create table public.household_members (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  user_id uuid references public.profiles (id) on delete set null, -- null: child/helper without a login
  display_name text not null,
  relationship text,
  role public.member_role not null default 'adult',
  avatar_url text,
  created_at timestamptz not null default now(),
  unique (household_id, user_id)
);
create index on public.household_members (user_id);
create index on public.household_members (household_id);
create unique index one_owner_per_household on public.household_members (household_id) where role = 'owner';

-- helper predicates (SECURITY DEFINER so policies don't recurse into household_members RLS)
create function public.is_member(hid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.household_members m where m.household_id = hid and m.user_id = (select auth.uid()))
$$;
create function public.can_manage(hid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.household_members m
    where m.household_id = hid and m.user_id = (select auth.uid()) and m.role in ('owner', 'adult'))
$$;
create function public.is_owner(hid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.household_members m
    where m.household_id = hid and m.user_id = (select auth.uid()) and m.role = 'owner')
$$;

-- creator becomes owner member automatically
create function public.add_owner_member() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.household_members (household_id, user_id, display_name, role)
  values (new.id, new.owner_id, coalesce((select name from public.profiles where id = new.owner_id), 'Owner'), 'owner');
  return new;
end $$;
create trigger on_household_created after insert on public.households
  for each row execute function public.add_owner_member();

-- join by invite code (case-insensitive); returns household id
create function public.join_household(code text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare hid uuid; uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not authenticated' using errcode = '28000'; end if;
  select id into hid from public.households where invite_code = upper(trim(code));
  if hid is null then raise exception 'invalid invite code' using errcode = 'P0002'; end if;
  insert into public.household_members (household_id, user_id, display_name, role)
  values (hid, uid, coalesce((select name from public.profiles where id = uid), 'Member'), 'adult')
  on conflict (household_id, user_id) do nothing;
  return hid;
end $$;

-- ───────── rooms & activities ─────────
create table public.rooms (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  name text not null,
  category text,
  icon text,
  created_at timestamptz not null default now()
);
create index on public.rooms (household_id);

create table public.activity_templates (
  id uuid primary key default gen_random_uuid(),
  room_category text not null,
  name text not null,
  description text,
  default_reward int not null default 3 check (default_reward >= 0)
);

create table public.contents (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  title text not null,
  description text,
  source_url text,
  platform text,
  thumbnail_url text,
  category text,
  cover_image text,
  tags text[] not null default '{}',
  created_by uuid references public.profiles (id),
  created_at timestamptz not null default now()
);
create index on public.contents (household_id);

create table public.activities (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  room_id uuid references public.rooms (id) on delete set null,
  template_id uuid references public.activity_templates (id) on delete set null,
  title text not null,
  description text,
  assigned_member_id uuid references public.household_members (id) on delete set null,
  start_at timestamptz not null,
  recurrence_rule text,               -- RRULE text, null = one-time
  reward_stars int not null default 3 check (reward_stars >= 0),
  is_active boolean not null default true,
  related_content_id uuid references public.contents (id) on delete set null,
  created_at timestamptz not null default now()
);
create index on public.activities (household_id);

create table public.activity_occurrences (
  id uuid primary key default gen_random_uuid(),
  activity_id uuid not null references public.activities (id) on delete cascade,
  household_id uuid not null references public.households (id) on delete cascade,
  due_at timestamptz not null,
  status public.occurrence_status not null default 'pending',
  assigned_member_id uuid references public.household_members (id) on delete set null,
  unique (activity_id, due_at)
);
create index on public.activity_occurrences (household_id, due_at);

create table public.activity_completions (
  id uuid primary key default gen_random_uuid(),
  occurrence_id uuid not null unique references public.activity_occurrences (id) on delete cascade, -- one completion per occurrence
  household_id uuid not null references public.households (id) on delete cascade,
  completed_by uuid not null references public.household_members (id),
  completed_at timestamptz not null default now(),
  stars_awarded int not null default 0
);
create index on public.activity_completions (household_id);

create table public.star_transactions (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  member_id uuid not null references public.household_members (id) on delete cascade,
  completion_id uuid unique references public.activity_completions (id) on delete cascade, -- stars awarded once
  amount int not null,
  reason text,
  created_at timestamptz not null default now()
);
create index on public.star_transactions (household_id, member_id);

create table public.weekly_goals (
  household_id uuid not null references public.households (id) on delete cascade,
  week_start date not null,
  target_stars int not null check (target_stars > 0),
  primary key (household_id, week_start)
);

-- complete an occurrence: atomic + idempotent (the unique constraints make double rewards impossible)
create function public.complete_occurrence(occ uuid) returns int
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
  if me.role in ('child', 'helper') and coalesce(o.assigned_member_id, a.assigned_member_id) is distinct from me.id then
    raise exception 'activity is not assigned to you' using errcode = '42501';
  end if;
  stars := a.reward_stars;
  insert into public.activity_completions (occurrence_id, household_id, completed_by, stars_awarded)
  values (o.id, o.household_id, me.id, stars) on conflict (occurrence_id) do nothing returning id into cid;
  if cid is null then return 0; end if; -- already completed: no second reward
  insert into public.star_transactions (household_id, member_id, completion_id, amount, reason)
  values (o.household_id, coalesce(o.assigned_member_id, a.assigned_member_id, me.id), cid, stars, a.title);
  update public.activity_occurrences set status = 'completed' where id = o.id;
  return stars;
end $$;

-- ───────── inventory & grocery ─────────
create table public.inventory_items (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  name text not null,
  category text,
  quantity numeric not null default 0 check (quantity >= 0),
  unit text,
  minimum_stock numeric not null default 0 check (minimum_stock >= 0),
  location text,
  expiration_date date,
  updated_at timestamptz not null default now()
);
create index on public.inventory_items (household_id);
create view public.inventory_status with (security_invoker = true) as
  select i.*, case when i.quantity <= 0 then 'out' when i.quantity <= i.minimum_stock then 'low' else 'in_stock' end as status
  from public.inventory_items i;

create table public.inventory_transactions (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  inventory_item_id uuid not null references public.inventory_items (id) on delete cascade,
  transaction_type public.inventory_tx_type not null,
  quantity_change numeric not null,
  source text,
  created_by uuid references public.profiles (id),
  created_at timestamptz not null default now()
);
create index on public.inventory_transactions (inventory_item_id);

create table public.grocery_items (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  name text not null,
  quantity numeric not null default 1 check (quantity > 0),
  unit text,
  category text,
  source public.grocery_source not null default 'manual',
  is_purchased boolean not null default false,
  inventory_item_id uuid references public.inventory_items (id) on delete set null,
  created_at timestamptz not null default now()
);
-- no duplicate open grocery entries
create unique index grocery_open_per_inventory_item on public.grocery_items (household_id, inventory_item_id)
  where not is_purchased and inventory_item_id is not null;
create unique index grocery_open_per_name on public.grocery_items (household_id, lower(name))
  where not is_purchased and inventory_item_id is null;

-- ───────── meals & content ─────────
create table public.meals (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  date date not null,
  meal_type public.meal_type not null,
  title text not null,
  content_id uuid references public.contents (id) on delete set null
);
create index on public.meals (household_id, date);
create table public.meal_ingredients (
  id uuid primary key default gen_random_uuid(),
  meal_id uuid not null references public.meals (id) on delete cascade,
  name text not null, quantity numeric, unit text,
  inventory_item_id uuid references public.inventory_items (id) on delete set null
);
create table public.content_steps (
  id uuid primary key default gen_random_uuid(),
  content_id uuid not null references public.contents (id) on delete cascade,
  position int not null, instruction text not null, media_url text,
  unique (content_id, position)
);
create table public.comments (
  id uuid primary key default gen_random_uuid(),
  content_id uuid not null references public.contents (id) on delete cascade,
  user_id uuid not null references public.profiles (id),
  comment text not null,
  created_at timestamptz not null default now()
);

-- ───────── Row Level Security ─────────
alter table public.profiles enable row level security;
alter table public.households enable row level security;
alter table public.household_members enable row level security;
alter table public.rooms enable row level security;
alter table public.activity_templates enable row level security;
alter table public.contents enable row level security;
alter table public.activities enable row level security;
alter table public.activity_occurrences enable row level security;
alter table public.activity_completions enable row level security;
alter table public.star_transactions enable row level security;
alter table public.weekly_goals enable row level security;
alter table public.inventory_items enable row level security;
alter table public.inventory_transactions enable row level security;
alter table public.grocery_items enable row level security;
alter table public.meals enable row level security;
alter table public.meal_ingredients enable row level security;
alter table public.content_steps enable row level security;
alter table public.comments enable row level security;

-- profiles: self, plus people sharing a household
create policy profiles_select on public.profiles for select to authenticated using (
  id = (select auth.uid()) or exists (
    select 1 from public.household_members a join public.household_members b on a.household_id = b.household_id
    where a.user_id = (select auth.uid()) and b.user_id = profiles.id));
create policy profiles_update on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- households
create policy households_select on public.households for select to authenticated using (public.is_member(id) or owner_id = (select auth.uid()));
create policy households_insert on public.households for insert to authenticated with check (owner_id = (select auth.uid()));
create policy households_update on public.households for update to authenticated using (public.is_owner(id)) with check (public.is_owner(id));
create policy households_delete on public.households for delete to authenticated using (public.is_owner(id));

-- members: everyone in the household reads; owner/adults add/edit non-owner rows; leaving = delete own row
create policy members_select on public.household_members for select to authenticated using (public.is_member(household_id));
create policy members_insert on public.household_members for insert to authenticated with check (public.can_manage(household_id) and role <> 'owner');
create policy members_update on public.household_members for update to authenticated using (public.can_manage(household_id) and role <> 'owner') with check (public.can_manage(household_id) and role <> 'owner');
create policy members_delete on public.household_members for delete to authenticated using ((public.can_manage(household_id) or user_id = (select auth.uid())) and role <> 'owner');

-- templates: readable by any signed-in user, not writable by clients
create policy templates_select on public.activity_templates for select to authenticated using (true);

-- shared household data: members read, owner/adults write
do $$
declare t text;
begin
  foreach t in array array['rooms','contents','activities','activity_occurrences','weekly_goals','inventory_items','inventory_transactions','grocery_items','meals'] loop
    execute format('create policy %I on public.%I for select to authenticated using (public.is_member(household_id))', t || '_select', t);
    execute format('create policy %I on public.%I for insert to authenticated with check (public.can_manage(household_id))', t || '_insert', t);
    execute format('create policy %I on public.%I for update to authenticated using (public.can_manage(household_id)) with check (public.can_manage(household_id))', t || '_update', t);
    execute format('create policy %I on public.%I for delete to authenticated using (public.can_manage(household_id))', t || '_delete', t);
  end loop;
end $$;

-- completions & star ledger: read-only for clients (written only by complete_occurrence)
create policy completions_select on public.activity_completions for select to authenticated using (public.is_member(household_id));
create policy stars_select on public.star_transactions for select to authenticated using (public.is_member(household_id));

-- child tables inherit access from their parent
create policy meal_ingredients_all on public.meal_ingredients for all to authenticated
  using (exists (select 1 from public.meals m where m.id = meal_id and public.can_manage(m.household_id)))
  with check (exists (select 1 from public.meals m where m.id = meal_id and public.can_manage(m.household_id)));
create policy meal_ingredients_select on public.meal_ingredients for select to authenticated
  using (exists (select 1 from public.meals m where m.id = meal_id and public.is_member(m.household_id)));
create policy steps_select on public.content_steps for select to authenticated using (exists (select 1 from public.contents c where c.id = content_id and public.is_member(c.household_id)));
create policy steps_write on public.content_steps for all to authenticated
  using (exists (select 1 from public.contents c where c.id = content_id and public.can_manage(c.household_id)))
  with check (exists (select 1 from public.contents c where c.id = content_id and public.can_manage(c.household_id)));
create policy comments_select on public.comments for select to authenticated using (exists (select 1 from public.contents c where c.id = content_id and public.is_member(c.household_id)));
create policy comments_insert on public.comments for insert to authenticated
  with check (user_id = (select auth.uid()) and exists (select 1 from public.contents c where c.id = content_id and public.is_member(c.household_id)));
create policy comments_delete on public.comments for delete to authenticated using (user_id = (select auth.uid()));

-- lock down function execution: only signed-in users may call the RPCs
revoke execute on function public.join_household(text), public.complete_occurrence(uuid) from public, anon;
grant execute on function public.join_household(text), public.complete_occurrence(uuid) to authenticated;
revoke execute on function public.is_member(uuid), public.can_manage(uuid), public.is_owner(uuid) from public, anon;
grant execute on function public.is_member(uuid), public.can_manage(uuid), public.is_owner(uuid) to authenticated;

-- ───────── seed: activity templates (PRD §6.2) ─────────
insert into public.activity_templates (room_category, name, description) values
  ('Kitchen', 'Clean countertop', null), ('Kitchen', 'Clean stove', null), ('Kitchen', 'Mop kitchen floor', null),
  ('Kitchen', 'Wash dishes', null), ('Kitchen', 'Clean refrigerator', null), ('Kitchen', 'Organize kitchen cabinets', null),
  ('Bedroom', 'Make the bed', null), ('Bedroom', 'Organize clothes', null), ('Bedroom', 'Change bedsheets', null), ('Bedroom', 'Clean bedroom floor', null),
  ('Bathroom', 'Clean sink', null), ('Bathroom', 'Clean toilet', null), ('Bathroom', 'Clean shower area', null), ('Bathroom', 'Refill bathroom supplies', null),
  ('Living Room', 'Vacuum living room', null), ('Living Room', 'Dust furniture', null), ('Living Room', 'Tidy up the living room', null),
  ('Laundry Room', 'Wash clothes', null), ('Laundry Room', 'Fold and put away laundry', null);
