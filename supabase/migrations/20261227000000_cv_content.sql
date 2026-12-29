alter table public.cvs
  add column content jsonb not null default '{}'::jsonb
  check (pg_catalog.pg_column_size(content) < 8192);