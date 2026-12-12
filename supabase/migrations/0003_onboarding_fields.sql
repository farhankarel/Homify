-- Fields collected by onboarding that had no column yet.
alter table public.households add column household_size int check (household_size between 1 and 20);
alter table public.household_members
  add column birth_date date,
  add column gender text,
  add column school_status text,
  add column school_notes text;
