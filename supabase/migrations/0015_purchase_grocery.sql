-- Marks a grocery item as purchased and (optionally) adds the confirmed received quantity to Inventory, atomically.
-- Inventory target: the linked inventory item, else an item with the same name (case-insensitive), else a new item (location Pantry).
-- Only owner/adults (can_manage). Returns the inventory item id that was updated, or null when inventory was not touched.
create or replace function public.purchase_grocery_item(p_id uuid, p_quantity numeric, p_update_inventory boolean) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  g public.grocery_items%rowtype; inv uuid;
begin
  select * into g from public.grocery_items where id = p_id for update;
  if not found then raise exception 'grocery item not found' using errcode = 'P0002'; end if;
  if not public.can_manage(g.household_id) then raise exception 'not allowed' using errcode = '42501'; end if;
  if g.is_purchased then return null; end if; -- already purchased: never add stock twice
  if p_quantity is null or p_quantity <= 0 then raise exception 'quantity must be positive' using errcode = '22023'; end if;
  update public.grocery_items set is_purchased = true, quantity = p_quantity where id = g.id;
  if not p_update_inventory then return null; end if;
  inv := g.inventory_item_id;
  if inv is null then
    select id into inv from public.inventory_items where household_id = g.household_id and lower(name) = lower(g.name) order by updated_at desc limit 1;
  end if;
  if inv is null then
    insert into public.inventory_items (household_id, name, unit, quantity, location, category)
    values (g.household_id, g.name, g.unit, p_quantity, 'Pantry', g.category) returning id into inv;
  else
    update public.inventory_items set quantity = quantity + p_quantity, updated_at = now() where id = inv;
  end if;
  insert into public.inventory_transactions (household_id, inventory_item_id, transaction_type, quantity_change, source, created_by)
  values (g.household_id, inv, 'purchase', p_quantity, 'grocery', auth.uid());
  return inv;
end $$;
revoke execute on function public.purchase_grocery_item(uuid, numeric, boolean) from public, anon;
grant execute on function public.purchase_grocery_item(uuid, numeric, boolean) to authenticated;
