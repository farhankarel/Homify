-- Undo a completion (uncheck): removes the completion and its star award, and puts the occurrence back to pending.
-- Same permission rule as complete_occurrence: members may do it; children/helpers only for tasks assigned to them.
-- Re-checking later awards the stars again (still one award per occurrence at any time).
create or replace function public.uncomplete_occurrence(occ uuid) returns int
language plpgsql security definer set search_path = '' as $$
declare
  o public.activity_occurrences%rowtype; a public.activities%rowtype;
  me public.household_members%rowtype; removed int;
begin
  select * into o from public.activity_occurrences where id = occ;
  if not found then raise exception 'occurrence not found' using errcode = 'P0002'; end if;
  select * into me from public.household_members where household_id = o.household_id and user_id = auth.uid();
  if not found then raise exception 'not a member' using errcode = '42501'; end if;
  select * into a from public.activities where id = o.activity_id;
  if me.role in ('child', 'helper') and coalesce(o.assigned_member_id, a.assigned_member_id) is distinct from me.id then
    raise exception 'activity is not assigned to you' using errcode = '42501';
  end if;
  delete from public.activity_completions where occurrence_id = o.id returning stars_awarded into removed; -- cascades to star_transactions
  update public.activity_occurrences set status = 'pending' where id = o.id;
  return coalesce(removed, 0);
end $$;
revoke execute on function public.uncomplete_occurrence(uuid) from public, anon;
grant execute on function public.uncomplete_occurrence(uuid) to authenticated;
