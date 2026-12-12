-- Activity setup (Figma: "Rutinitas rumah Anda", New/Edit Activity)

-- 1) Templates carry a default schedule so onboarding can pre-create a routine per room.
alter table public.activity_templates
  add column recurrence_rule text,          -- RRULE subset: FREQ=DAILY | FREQ=WEEKLY[;BYDAY=..] | FREQ=MONTHLY, null = one-time
  add column default_time time;

update public.activity_templates t set recurrence_rule = v.rule, default_time = v.tm
from (values
  ('Wash dishes','FREQ=DAILY','07:00'::time), ('Clean countertop','FREQ=DAILY','07:00'), ('Clean stove','FREQ=DAILY',null),
  ('Mop kitchen floor','FREQ=WEEKLY;BYDAY=MO,WE,FR',null), ('Clean refrigerator','FREQ=WEEKLY',null), ('Organize kitchen cabinets','FREQ=MONTHLY',null),
  ('Make the bed','FREQ=DAILY','07:00'), ('Organize clothes','FREQ=WEEKLY',null), ('Change bedsheets','FREQ=WEEKLY',null), ('Clean bedroom floor','FREQ=WEEKLY;BYDAY=MO,WE,FR',null),
  ('Clean sink','FREQ=DAILY',null), ('Clean toilet','FREQ=WEEKLY;BYDAY=MO,WE,FR',null), ('Clean shower area','FREQ=WEEKLY',null), ('Refill bathroom supplies','FREQ=MONTHLY',null),
  ('Vacuum living room','FREQ=WEEKLY;BYDAY=MO,WE,FR',null), ('Dust furniture','FREQ=WEEKLY',null), ('Tidy up the living room','FREQ=DAILY',null),
  ('Wash clothes','FREQ=WEEKLY',null), ('Fold and put away laundry','FREQ=WEEKLY',null)
) as v(name, rule, tm) where t.name = v.name;

-- 2) Inventory items related to an activity ("Related Inventory" sheet).
create table public.activity_inventory_items (
  activity_id uuid not null references public.activities (id) on delete cascade,
  inventory_item_id uuid not null references public.inventory_items (id) on delete cascade,
  household_id uuid not null references public.households (id) on delete cascade,
  primary key (activity_id, inventory_item_id)
);
create index on public.activity_inventory_items (household_id);
alter table public.activity_inventory_items enable row level security;
create policy aii_select on public.activity_inventory_items for select to authenticated using (public.is_member(household_id));
-- both sides must belong to the same household as the row (no cross-household links)
create policy aii_insert on public.activity_inventory_items for insert to authenticated with check (
  public.can_manage(household_id)
  and exists (select 1 from public.activities a where a.id = activity_id and a.household_id = activity_inventory_items.household_id)
  and exists (select 1 from public.inventory_items i where i.id = inventory_item_id and i.household_id = activity_inventory_items.household_id));
create policy aii_delete on public.activity_inventory_items for delete to authenticated using (public.can_manage(household_id));
grant select, insert, delete on public.activity_inventory_items to authenticated;
