-- RSA Shuttle — Supabase schema
-- Run this in the Supabase SQL Editor

create extension if not exists "pgcrypto";

-- Enums
do $$ begin
  create type direction_type as enum ('ct_to_ec', 'ec_to_ct');
exception when duplicate_object then null; end $$;

do $$ begin
  create type booking_status as enum ('pending', 'confirmed', 'cancelled', 'completed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type payment_status as enum ('pending', 'paid', 'refunded', 'failed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type trip_status as enum ('scheduled', 'full', 'departed', 'cancelled');
exception when duplicate_object then null; end $$;

-- Profiles (admin flag)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

-- Trips
create table if not exists public.trips (
  id uuid primary key default gen_random_uuid(),
  trip_date date not null,
  direction direction_type not null,
  capacity int not null default 22 check (capacity = 22),
  booked_seats int not null default 0 check (booked_seats >= 0),
  status trip_status not null default 'scheduled',
  created_at timestamptz not null default now(),
  unique (trip_date, direction),
  check (booked_seats <= capacity)
);

-- Bookings
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_reference text not null unique,
  trip_id uuid references public.trips(id),
  trip_date date not null,
  direction direction_type not null,
  passenger_count int not null check (passenger_count between 1 and 22),
  price_per_person int not null default 1000,
  total_price int not null,
  status booking_status not null default 'pending',
  payment_status payment_status not null default 'pending',
  customer_name text not null,
  customer_surname text not null,
  customer_email text not null,
  customer_phone text not null,
  terms_accepted boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Passengers
create table if not exists public.passengers (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  name text not null,
  surname text not null,
  phone text not null,
  email text not null,
  id_number text not null,
  emergency_contact_name text not null,
  emergency_contact_phone text not null,
  pickup text not null,
  dropoff text not null,
  pickup_address text not null default '',
  dropoff_address text not null default '',
  notes text,
  seat_number int not null check (seat_number between 1 and 22),
  created_at timestamptz not null default now()
);

-- Safe upgrades when re-running on an existing project
alter table public.passengers add column if not exists pickup_address text not null default '';
alter table public.passengers add column if not exists dropoff_address text not null default '';

create index if not exists idx_bookings_trip_date on public.bookings(trip_date);
create index if not exists idx_bookings_status on public.bookings(status);
create index if not exists idx_bookings_reference on public.bookings(booking_reference);
create index if not exists idx_passengers_booking on public.passengers(booking_id);
create index if not exists idx_trips_date on public.trips(trip_date);

-- Booking reference sequence helper
create table if not exists public.booking_counters (
  trip_date date primary key,
  counter int not null default 0
);

create or replace function public.next_booking_reference(p_date date)
returns text
language plpgsql
as $$
declare
  n int;
begin
  insert into public.booking_counters(trip_date, counter)
  values (p_date, 1)
  on conflict (trip_date)
  do update set counter = booking_counters.counter + 1
  returning counter into n;

  return 'RSA-' || to_char(p_date, 'YYYYMMDD') || '-' || lpad(n::text, 3, '0');
end;
$$;

-- Get or create trip
create or replace function public.get_or_create_trip(p_trip_date date, p_direction direction_type)
returns public.trips
language plpgsql
security definer
as $$
declare
  t public.trips;
  dow int;
begin
  -- Validate Friday (5) for ct_to_ec, Sunday (0) for ec_to_ct
  dow := extract(dow from p_trip_date);
  if p_direction = 'ct_to_ec' and dow <> 5 then
    raise exception 'Cape Town → Eastern Cape trips only run on Fridays';
  end if;
  if p_direction = 'ec_to_ct' and dow <> 0 then
    raise exception 'Eastern Cape → Cape Town trips only run on Sundays';
  end if;
  if p_trip_date < current_date then
    raise exception 'Cannot book past dates';
  end if;

  insert into public.trips(trip_date, direction)
  values (p_trip_date, p_direction)
  on conflict (trip_date, direction) do nothing;

  select * into t from public.trips
  where trip_date = p_trip_date and direction = p_direction;

  return t;
end;
$$;

-- Secure booking creation (prevents overbooking)
create or replace function public.create_booking_secure(
  p_trip_date date,
  p_direction direction_type,
  p_passenger_count int,
  p_customer jsonb,
  p_passengers jsonb
)
returns jsonb
language plpgsql
security definer
as $$
declare
  t public.trips;
  remaining int;
  start_seat int;
  booking_id uuid;
  ref text;
  i int;
  p jsonb;
  result jsonb;
begin
  if p_passenger_count < 1 or p_passenger_count > 22 then
    raise exception 'Invalid passenger count';
  end if;
  if jsonb_array_length(p_passengers) <> p_passenger_count then
    raise exception 'Passenger details count mismatch';
  end if;
  if coalesce((p_customer->>'terms_accepted')::boolean, false) is not true then
    raise exception 'Terms must be accepted';
  end if;

  -- Lock trip row
  t := public.get_or_create_trip(p_trip_date, p_direction);

  select * into t from public.trips where id = t.id for update;

  remaining := t.capacity - t.booked_seats;
  if remaining <= 0 then
    raise exception 'Fully Booked';
  end if;
  if p_passenger_count > remaining then
    raise exception 'Only % seats remaining', remaining;
  end if;

  start_seat := t.booked_seats + 1;
  ref := public.next_booking_reference(p_trip_date);
  booking_id := gen_random_uuid();

  insert into public.bookings (
    id, booking_reference, trip_id, trip_date, direction,
    passenger_count, price_per_person, total_price,
    customer_name, customer_surname, customer_email, customer_phone,
    terms_accepted, status, payment_status
  ) values (
    booking_id, ref, t.id, p_trip_date, p_direction,
    p_passenger_count, 1000, p_passenger_count * 1000,
    p_customer->>'name', p_customer->>'surname',
    p_customer->>'email', p_customer->>'phone',
    true, 'pending', 'pending'
  );

  for i in 0 .. p_passenger_count - 1 loop
    p := p_passengers->i;
    insert into public.passengers (
      booking_id, name, surname, phone, email, id_number,
      emergency_contact_name, emergency_contact_phone,
      pickup, dropoff, pickup_address, dropoff_address, notes, seat_number
    ) values (
      booking_id,
      p->>'name', p->>'surname', p->>'phone', p->>'email', p->>'id_number',
      p->>'emergency_contact_name', p->>'emergency_contact_phone',
      p->>'pickup', p->>'dropoff',
      coalesce(p->>'pickup_address', ''),
      coalesce(p->>'dropoff_address', ''),
      p->>'notes',
      start_seat + i
    );
  end loop;

  update public.trips
  set
    booked_seats = booked_seats + p_passenger_count,
    status = case when booked_seats + p_passenger_count >= capacity then 'full'::trip_status else status end
  where id = t.id;

  select jsonb_build_object(
    'id', b.id,
    'booking_reference', b.booking_reference,
    'trip_id', b.trip_id,
    'trip_date', b.trip_date,
    'direction', b.direction,
    'passenger_count', b.passenger_count,
    'price_per_person', b.price_per_person,
    'total_price', b.total_price,
    'status', b.status,
    'payment_status', b.payment_status,
    'customer_name', b.customer_name,
    'customer_surname', b.customer_surname,
    'customer_email', b.customer_email,
    'customer_phone', b.customer_phone,
    'terms_accepted', b.terms_accepted,
    'created_at', b.created_at,
    'updated_at', b.updated_at,
    'passengers', coalesce((
      select jsonb_agg(to_jsonb(p2) order by p2.seat_number)
      from public.passengers p2 where p2.booking_id = b.id
    ), '[]'::jsonb)
  ) into result
  from public.bookings b where b.id = booking_id;

  return result;
end;
$$;

-- Update booking status + restore seats on cancel
create or replace function public.update_booking_status(
  p_booking_id uuid,
  p_status booking_status
)
returns void
language plpgsql
security definer
as $$
declare
  b public.bookings;
  prev booking_status;
begin
  if not exists (
    select 1 from public.profiles
    where id = auth.uid() and is_admin = true
  ) then
    raise exception 'Admin only';
  end if;

  select * into b from public.bookings where id = p_booking_id for update;
  if not found then raise exception 'Booking not found'; end if;

  prev := b.status;
  update public.bookings
  set status = p_status, updated_at = now()
  where id = p_booking_id;

  if p_status = 'cancelled' and prev <> 'cancelled' and b.trip_id is not null then
    update public.trips
    set
      booked_seats = greatest(0, booked_seats - b.passenger_count),
      status = case
        when status = 'full' then 'scheduled'::trip_status
        else status
      end
    where id = b.trip_id;
  end if;
end;
$$;

-- Dashboard stats
create or replace function public.get_dashboard_stats()
returns jsonb
language plpgsql
security definer
as $$
declare
  result jsonb;
begin
  if not exists (
    select 1 from public.profiles where id = auth.uid() and is_admin = true
  ) then
    raise exception 'Admin only';
  end if;

  select jsonb_build_object(
    'bookingsToday', (
      select count(*) from public.bookings
      where created_at::date = current_date and status <> 'cancelled'
    ),
    'upcomingTrips', (
      select count(*) from public.trips
      where trip_date >= current_date and status <> 'cancelled'
    ),
    'seatsSold', (
      select coalesce(sum(passenger_count), 0) from public.bookings
      where status <> 'cancelled'
    ),
    'revenue', (
      select coalesce(sum(total_price), 0) from public.bookings
      where status in ('confirmed', 'completed') or payment_status = 'paid'
    ),
    'totalPassengers', (select count(*) from public.passengers)
  ) into result;

  return result;
end;
$$;

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.profiles (id, email, is_admin)
  values (new.id, new.email, false);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- RLS
alter table public.profiles enable row level security;
alter table public.trips enable row level security;
alter table public.bookings enable row level security;
alter table public.passengers enable row level security;
alter table public.booking_counters enable row level security;

-- Profiles
create policy "Users read own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Admins read all profiles"
  on public.profiles for select
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin));

-- Trips: public read
create policy "Public read trips"
  on public.trips for select
  using (true);

create policy "Admins manage trips"
  on public.trips for all
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin));

-- Bookings: public can insert via RPC only; read own by reference is via anon carefully
-- Allow public insert is disabled — use create_booking_secure RPC
create policy "Admins read bookings"
  on public.bookings for select
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin));

-- Public must use lookup_booking_secure(reference, phone_last4) — see elevate.sql
create policy "Admins update bookings"
  on public.bookings for update
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin));

-- Passengers
create policy "Admins manage passengers"
  on public.passengers for all
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin));

-- No open public passenger reads (POPIA). Use secure lookup RPC.

-- After schema.sql, also run elevate.sql for holds, waitlist, mark-paid, secure lookup.

-- Grant execute on RPCs
grant execute on function public.get_or_create_trip(date, direction_type) to anon, authenticated;
grant execute on function public.create_booking_secure(date, direction_type, int, jsonb, jsonb) to anon, authenticated;
grant execute on function public.update_booking_status(uuid, booking_status) to authenticated;
grant execute on function public.get_dashboard_stats() to authenticated;
grant execute on function public.next_booking_reference(date) to anon, authenticated;

-- After creating your admin user in Auth, promote them:
-- update public.profiles set is_admin = true where email = 'you@example.com';
