-- Family settings: edit own name, delete account. (Deleting a family is a plain DELETE on households, allowed by RLS to the owner.)

-- Rows that merely remember who created something must not block deleting that person; their comments go with them.
alter table public.contents drop constraint contents_created_by_fkey, add constraint contents_created_by_fkey foreign key (created_by) references public.profiles (id) on delete set null;
alter table public.inventory_transactions drop constraint inventory_transactions_created_by_fkey, add constraint inventory_transactions_created_by_fkey foreign key (created_by) references public.profiles (id) on delete set null;
alter table public.comments drop constraint comments_user_id_fkey, add constraint comments_user_id_fkey foreign key (user_id) references public.profiles (id) on delete cascade;

-- The signed-in user renames themselves everywhere (profile + every family membership). Needed because RLS stops the
-- family owner from updating their own owner row.
create function public.update_my_name(p_name text) returns void
language plpgsql security definer set search_path = '' as $$
declare n text := btrim(p_name);
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if char_length(n) not between 1 and 40 then raise exception 'invalid name'; end if;
  update public.profiles set name = n where id = auth.uid();
  update public.household_members set display_name = n where user_id = auth.uid();
end $$;
revoke execute on function public.update_my_name(text) from public, anon;
grant execute on function public.update_my_name(text) to authenticated;

-- Deletes the signed-in user's account. An owner whose family still has other signed-in members must delete the family
-- (or be left alone) first: we never silently delete other people's data. A family with only the owner (and children
-- without a login) is deleted together with the account.
create function public.delete_my_account() returns void
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); h record;
begin
  if uid is null then raise exception 'not signed in'; end if;
  for h in select id from public.households where owner_id = uid loop
    if exists (select 1 from public.household_members where household_id = h.id and user_id is not null and user_id <> uid) then
      raise exception 'owner_has_members';
    end if;
  end loop;
  delete from public.households where owner_id = uid;
  delete from public.household_members where user_id = uid;
  delete from auth.users where id = uid;
end $$;
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
