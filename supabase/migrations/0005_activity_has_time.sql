-- Some routines have no specific time (Figma list shows a time chip only on some rows).
alter table public.activities add column has_time boolean not null default true;
