-- Library folders: user-created folders; an article lives in at most one folder (folder deleted -> articles become unfiled).
create table public.library_folders (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 40),
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);
create unique index library_folders_name on public.library_folders (household_id, lower(btrim(name)));
alter table public.library_folders enable row level security;
create policy library_folders_select on public.library_folders for select to authenticated using (public.is_member(household_id));
create policy library_folders_insert on public.library_folders for insert to authenticated with check (public.can_manage(household_id));
create policy library_folders_update on public.library_folders for update to authenticated using (public.can_manage(household_id)) with check (public.can_manage(household_id));
create policy library_folders_delete on public.library_folders for delete to authenticated using (public.can_manage(household_id));
grant select, insert, update, delete on public.library_folders to authenticated;

alter table public.contents add column folder_id uuid references public.library_folders (id) on delete set null;
create index on public.contents (folder_id);

-- an article can only be filed in a folder of its own household
create function public.contents_folder_same_household() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.folder_id is not null and not exists (select 1 from public.library_folders f where f.id = new.folder_id and f.household_id = new.household_id) then
    raise exception 'folder belongs to another household';
  end if;
  return new;
end $$;
create trigger contents_folder_same_household before insert or update of folder_id on public.contents
  for each row execute function public.contents_folder_same_household();
