create table if not exists public.shopping_list_items (
  id bigint generated always as identity primary key,
  name text not null check (char_length(trim(name)) > 0),
  week_start date not null,
  created_at timestamptz not null default timezone('utc', now())
);

alter table public.shopping_list_items enable row level security;

grant usage on schema public to anon;
grant select, insert, delete on public.shopping_list_items to anon;
grant usage, select on all sequences in schema public to anon;

drop policy if exists "shopping_list_select" on public.shopping_list_items;
drop policy if exists "shopping_list_insert" on public.shopping_list_items;
drop policy if exists "shopping_list_delete" on public.shopping_list_items;

create policy "shopping_list_select"
on public.shopping_list_items
for select
to anon
using (true);

create policy "shopping_list_insert"
on public.shopping_list_items
for insert
to anon
with check (true);

create policy "shopping_list_delete"
on public.shopping_list_items
for delete
to anon
using (true);


-- Dos neveras: casa y Pablo (añadido 2026-12-12)
alter table public.inventario
  add column if not exists nevera text not null default 'casa'
  check (nevera in ('casa', 'pablo'));

-- PIN familiar (añadido 2026-12-12): se puede leer y crear, no modificar ni borrar desde la app
create table if not exists public.ajustes (
  clave text primary key,
  valor text not null,
  created_at timestamptz not null default now()
);
alter table public.ajustes enable row level security;
grant select, insert on public.ajustes to anon;
drop policy if exists "ajustes_select" on public.ajustes;
drop policy if exists "ajustes_insert" on public.ajustes;
create policy "ajustes_select" on public.ajustes for select to anon using (true);
create policy "ajustes_insert" on public.ajustes for insert to anon with check (true);

-- Menú semanal (añadido 2026-12-22)
create table if not exists public.menu_semanal (
  week_start date not null,
  dia smallint not null check (dia between 1 and 5),
  comida text not null check (char_length(trim(comida)) > 0),
  updated_at timestamptz not null default now(),
  primary key (week_start, dia)
);
alter table public.menu_semanal enable row level security;
grant select, insert, update, delete on public.menu_semanal to anon;
drop policy if exists "menu_select" on public.menu_semanal;
drop policy if exists "menu_insert" on public.menu_semanal;
drop policy if exists "menu_update" on public.menu_semanal;
drop policy if exists "menu_delete" on public.menu_semanal;
create policy "menu_select" on public.menu_semanal for select to anon using (true);
create policy "menu_insert" on public.menu_semanal for insert to anon with check (true);
create policy "menu_update" on public.menu_semanal for update to anon using (true) with check (true);
create policy "menu_delete" on public.menu_semanal for delete to anon using (true);
