-- Explicit table privileges. RLS decides *which rows*; these decide *which operations* are possible at all.
-- anon gets nothing: every Homify table requires a signed-in user.
revoke all on all tables in schema public from anon, authenticated;

grant select, insert, update, delete on
  public.households, public.household_members, public.rooms, public.contents, public.activities,
  public.activity_occurrences, public.weekly_goals, public.inventory_items, public.inventory_transactions,
  public.grocery_items, public.meals, public.meal_ingredients, public.content_steps
  to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, delete on public.comments to authenticated;
-- read-only for clients; writes happen only through SECURITY DEFINER functions (complete_occurrence, join_household)
grant select on public.activity_templates, public.activity_completions, public.star_transactions, public.inventory_status to authenticated;

grant usage on schema public to authenticated;

-- future tables created by migrations must be granted explicitly (no implicit access)
alter default privileges in schema public revoke all on tables from anon, authenticated;
