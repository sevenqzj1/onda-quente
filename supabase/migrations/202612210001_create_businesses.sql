create extension if not exists pgcrypto;

create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete set null,
  name text not null check (char_length(trim(name)) between 2 and 80),
  category text not null,
  category_label text not null,
  address text not null check (char_length(trim(address)) between 5 and 160),
  phone text not null default '',
  description text not null default '',
  lat double precision,
  lng double precision,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  constraint valid_latitude check (lat is null or lat between -90 and 90),
  constraint valid_longitude check (lng is null or lng between -180 and 180),
  constraint paired_coordinates check ((lat is null) = (lng is null))
);

create index if not exists businesses_status_created_idx on public.businesses(status, created_at desc);
create index if not exists businesses_coordinates_idx on public.businesses(lat, lng) where status = 'approved' and lat is not null;

alter table public.businesses enable row level security;
revoke all on public.businesses from anon, authenticated;
grant select, insert on public.businesses to anon, authenticated;

drop policy if exists "Public can view approved businesses" on public.businesses;
create policy "Public can view approved businesses"
  on public.businesses for select to anon, authenticated
  using (status = 'approved');

drop policy if exists "Signed-in users can submit pending businesses" on public.businesses;
create policy "Signed-in users can submit pending businesses"
  on public.businesses for insert to authenticated
  with check (
    status = 'pending'
    and owner_id = (select auth.uid())
  );

-- Permite envio sem conta, mas mantém a empresa invisível até aprovação administrativa.
drop policy if exists "Visitors can submit pending businesses" on public.businesses;
create policy "Visitors can submit pending businesses"
  on public.businesses for insert to anon
  with check (status = 'pending' and owner_id is null);

drop policy if exists "Owners can view their submissions" on public.businesses;
create policy "Owners can view their submissions"
  on public.businesses for select to authenticated
  using (owner_id = (select auth.uid()));
