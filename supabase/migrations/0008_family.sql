-- Removing a member must not be blocked (or erase history) because they completed activities.
alter table public.activity_completions alter column completed_by drop not null;
alter table public.activity_completions drop constraint activity_completions_completed_by_fkey;
alter table public.activity_completions add constraint activity_completions_completed_by_fkey
  foreign key (completed_by) references public.household_members (id) on delete set null;

-- Owner-only: issue a fresh invite code (old code stops working immediately).
create function public.regenerate_invite_code(hid uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare new_code text; tries int := 0;
begin
  if not public.is_owner(hid) then raise exception 'only the owner can regenerate the invite code' using errcode = '42501'; end if;
  loop
    new_code := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));
    begin
      update public.households set invite_code = new_code where id = hid;
      return new_code;
    exception when unique_violation then
      tries := tries + 1;
      if tries > 5 then raise; end if;
    end;
  end loop;
end $$;
revoke execute on function public.regenerate_invite_code(uuid) from public, anon;
grant execute on function public.regenerate_invite_code(uuid) to authenticated;
