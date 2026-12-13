-- Library: structured ingredients per saved item (steps already live in content_steps).
create table public.content_ingredients (
  id uuid primary key default gen_random_uuid(),
  content_id uuid not null references public.contents (id) on delete cascade,
  position int not null,
  text text not null,              -- the line as the user typed it
  name text not null,              -- parsed name (best effort)
  quantity numeric,                -- parsed amount, null when not given
  unit text,
  unique (content_id, position)
);
alter table public.content_ingredients enable row level security;
create policy content_ingredients_select on public.content_ingredients for select to authenticated
  using (exists (select 1 from public.contents c where c.id = content_id and public.is_member(c.household_id)));
create policy content_ingredients_write on public.content_ingredients for all to authenticated
  using (exists (select 1 from public.contents c where c.id = content_id and public.can_manage(c.household_id)))
  with check (exists (select 1 from public.contents c where c.id = content_id and public.can_manage(c.household_id)));
grant select, insert, update, delete on public.content_ingredients to authenticated;
