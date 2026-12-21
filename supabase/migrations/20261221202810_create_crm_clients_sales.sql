create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 2 and 120),
  phone text not null default '',
  email text not null default '',
  address text not null check (char_length(trim(address)) between 4 and 200),
  lat double precision,
  lng double precision,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint clients_coordinates_pair check ((lat is null and lng is null) or (lat is not null and lng is not null)),
  constraint clients_lat_range check (lat is null or lat between -90 and 90),
  constraint clients_lng_range check (lng is null or lng between -180 and 180),
  constraint clients_id_owner_unique unique (id, owner_id)
);

create table if not exists public.sales (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  client_id uuid not null,
  amount numeric(12,2) not null check (amount > 0),
  sale_date date not null default current_date,
  status text not null default 'completed' check (status in ('pending', 'completed', 'cancelled')),
  description text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint sales_client_owner_fkey foreign key (client_id, owner_id)
    references public.clients(id, owner_id) on delete cascade
);

create index if not exists clients_owner_created_idx on public.clients (owner_id, created_at desc);
create index if not exists clients_owner_name_idx on public.clients (owner_id, name);
create index if not exists sales_owner_date_idx on public.sales (owner_id, sale_date desc);
create index if not exists sales_owner_status_date_idx on public.sales (owner_id, status, sale_date desc);
create index if not exists sales_client_idx on public.sales (client_id);

alter table public.clients enable row level security;
alter table public.sales enable row level security;

revoke all on table public.clients from anon;
revoke all on table public.sales from anon;
grant select, insert, update, delete on table public.clients to authenticated;
grant select, insert, update, delete on table public.sales to authenticated;
grant all on table public.clients to service_role;
grant all on table public.sales to service_role;

drop policy if exists "clients_select_own" on public.clients;
drop policy if exists "clients_insert_own" on public.clients;
drop policy if exists "clients_update_own" on public.clients;
drop policy if exists "clients_delete_own" on public.clients;
create policy "clients_select_own" on public.clients for select to authenticated using ((select auth.uid()) = owner_id);
create policy "clients_insert_own" on public.clients for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy "clients_update_own" on public.clients for update to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "clients_delete_own" on public.clients for delete to authenticated using ((select auth.uid()) = owner_id);

drop policy if exists "sales_select_own" on public.sales;
drop policy if exists "sales_insert_own" on public.sales;
drop policy if exists "sales_update_own" on public.sales;
drop policy if exists "sales_delete_own" on public.sales;
create policy "sales_select_own" on public.sales for select to authenticated using ((select auth.uid()) = owner_id);
create policy "sales_insert_own" on public.sales for insert to authenticated with check (
  (select auth.uid()) = owner_id
  and exists (select 1 from public.clients c where c.id = client_id and c.owner_id = (select auth.uid()))
);
create policy "sales_update_own" on public.sales for update to authenticated using ((select auth.uid()) = owner_id) with check (
  (select auth.uid()) = owner_id
  and exists (select 1 from public.clients c where c.id = client_id and c.owner_id = (select auth.uid()))
);
create policy "sales_delete_own" on public.sales for delete to authenticated using ((select auth.uid()) = owner_id);
