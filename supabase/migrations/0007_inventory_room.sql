-- Inventory "Room Tag" (Figma Add New Item). Nullable: items can be untagged.
alter table public.inventory_items add column room_id uuid references public.rooms (id) on delete set null;
create index on public.inventory_items (room_id);

-- the view expanded i.* at creation time, so rebuild it to expose room_id
drop view public.inventory_status;
create view public.inventory_status with (security_invoker = true) as
  select i.*, case when i.quantity <= 0 then 'out' when i.quantity <= i.minimum_stock then 'low' else 'in_stock' end as status
  from public.inventory_items i;
grant select on public.inventory_status to authenticated;
