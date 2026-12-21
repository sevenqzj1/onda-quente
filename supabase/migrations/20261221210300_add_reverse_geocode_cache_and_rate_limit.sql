create table if not exists public.geocode_cache (
  lat_key integer not null,
  lng_key integer not null,
  address text not null,
  address_details jsonb not null default '{}'::jsonb,
  fetched_at timestamptz not null default now(),
  primary key (lat_key, lng_key)
);

create table if not exists public.geocode_request_state (
  id smallint primary key check (id = 1),
  next_allowed_at timestamptz not null
);

insert into public.geocode_request_state (id, next_allowed_at)
values (1, clock_timestamp())
on conflict (id) do nothing;

alter table public.geocode_cache enable row level security;
alter table public.geocode_request_state enable row level security;

revoke all on table public.geocode_cache from anon, authenticated;
revoke all on table public.geocode_request_state from anon, authenticated;
grant all on table public.geocode_cache to service_role;
grant all on table public.geocode_request_state to service_role;

create or replace function public.reserve_geocode_slot()
returns timestamptz
language sql
security definer
set search_path = public, pg_temp
as $$
  insert into public.geocode_request_state (id, next_allowed_at)
  values (1, clock_timestamp())
  on conflict (id) do update
    set next_allowed_at = greatest(
      public.geocode_request_state.next_allowed_at,
      clock_timestamp()
    ) + interval '1100 milliseconds'
  returning next_allowed_at - interval '1100 milliseconds';
$$;

revoke all on function public.reserve_geocode_slot() from public, anon, authenticated;
grant execute on function public.reserve_geocode_slot() to service_role;
