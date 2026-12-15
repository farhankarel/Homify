-- Public bucket for Library cover images (a copy of the link's thumbnail, or an upload from the user).
-- Path: <household_id>/<file>. Anyone with the URL can read it (it is only an image); only owner/adults of that household can write.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('library-covers', 'library-covers', true, 4194304, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do update set public = true, file_size_limit = 4194304, allowed_mime_types = excluded.allowed_mime_types;

create or replace function public.library_cover_manager(p_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select case when (storage.foldername(p_name))[1] ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
              then public.can_manage(((storage.foldername(p_name))[1])::uuid) else false end
$$;
revoke execute on function public.library_cover_manager(text) from public, anon;
grant execute on function public.library_cover_manager(text) to authenticated;

create policy library_covers_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'library-covers' and public.library_cover_manager(name));
create policy library_covers_update on storage.objects for update to authenticated
  using (bucket_id = 'library-covers' and public.library_cover_manager(name))
  with check (bucket_id = 'library-covers' and public.library_cover_manager(name));
create policy library_covers_delete on storage.objects for delete to authenticated
  using (bucket_id = 'library-covers' and public.library_cover_manager(name));
