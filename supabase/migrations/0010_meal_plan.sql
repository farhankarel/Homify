-- Meal Plan: servings, cooked state, and an explicit "cooked" action that is the ONLY place stock is deducted.
alter table public.contents add column servings int check (servings is null or servings > 0);
alter table public.meals
  add column servings int not null default 2 check (servings > 0),
  add column status text not null default 'planned' check (status in ('planned', 'cooked')),
  add column cooked_at timestamptz;

-- Deducts mapped ingredients from Inventory once, logs each deduction, marks the meal cooked.
-- Only ingredients mapped to an inventory item with a compatible unit (same unit, or either side has none) are deducted;
-- stock never goes below 0. Returns how many items were deducted.
create function public.complete_meal(p_meal_id uuid) returns int
language plpgsql security invoker set search_path = '' as $$
declare m public.meals; r record; used numeric; n int := 0;
begin
  select * into m from public.meals where id = p_meal_id for update;
  if not found then raise exception 'meal not found'; end if;
  if not public.can_manage(m.household_id) then raise exception 'not allowed'; end if;
  if m.status = 'cooked' then return 0; end if;
  for r in
    select mi.quantity as need, mi.unit as ing_unit, i.id as item_id, i.quantity as have, i.unit as item_unit
    from public.meal_ingredients mi join public.inventory_items i on i.id = mi.inventory_item_id
    where mi.meal_id = p_meal_id and mi.quantity is not null and mi.quantity > 0
      and i.household_id = m.household_id
      and (mi.unit is null or i.unit is null or lower(mi.unit) = lower(i.unit))
  loop
    used := least(r.need, r.have);
    if used > 0 then
      update public.inventory_items set quantity = quantity - used, updated_at = now() where id = r.item_id;
      insert into public.inventory_transactions (household_id, inventory_item_id, transaction_type, quantity_change, source, created_by)
        values (m.household_id, r.item_id, 'use', -used, 'meal:' || m.title, (select auth.uid()));
      n := n + 1;
    end if;
  end loop;
  update public.meals set status = 'cooked', cooked_at = now() where id = p_meal_id;
  return n;
end $$;
revoke execute on function public.complete_meal(uuid) from public, anon;
grant execute on function public.complete_meal(uuid) to authenticated;
