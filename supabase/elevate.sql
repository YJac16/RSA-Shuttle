-- RSA Shuttle elevation layer
-- Run AFTER schema.sql (and emails.sql). Safe to re-run.

-- Expired booking status
do $$ begin
  alter type booking_status add value if not exists 'expired';
exception when duplicate_object then null;
end $$;

-- Booking hold + POP + return link + self-serve requests
alter table public.bookings
  add column if not exists expires_at timestamptz,
  add column if not exists pop_note text,
  add column if not exists pop_url text,
  add column if not exists linked_booking_id uuid references public.bookings(id),
  add column if not exists cancel_requested boolean not null default false,
  add column if not exists change_request text,
  add column if not exists payment_method text not null default 'eft';

create index if not exists idx_bookings_expires
  on public.bookings(expires_at)
  where status = 'pending' and payment_status = 'pending';

-- Passenger no-show for driver ops
alter table public.passengers
  add column if not exists no_show boolean not null default false,
  add column if not exists stop_order int;

-- Waitlist
create table if not exists public.waitlist (
  id uuid primary key default gen_random_uuid(),
  trip_date date not null,
  direction direction_type not null,
  name text not null,
  phone text not null,
  email text,
  seats_wanted int not null default 1 check (seats_wanted between 1 and 22),
  status text not null default 'waiting',
  created_at timestamptz not null default now()
);

alter table public.waitlist enable row level security;

drop policy if exists "Public join waitlist" on public.waitlist;
create policy "Public join waitlist"
  on public.waitlist for insert
  with check (true);

drop policy if exists "Admins manage waitlist" on public.waitlist;
create policy "Admins manage waitlist"
  on public.waitlist for all
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin));

-- Analytics events (privacy-light funnel)
create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  event_name text not null,
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.analytics_events enable row level security;

drop policy if exists "Public insert analytics" on public.analytics_events;
create policy "Public insert analytics"
  on public.analytics_events for insert
  with check (true);

drop policy if exists "Admins read analytics" on public.analytics_events;
create policy "Admins read analytics"
  on public.analytics_events for select
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin));

-- Tighten RLS: remove open public reads
drop policy if exists "Public read booking by reference lookup" on public.bookings;
drop policy if exists "Public read passengers" on public.passengers;

-- Hold duration (hours)
create or replace function public.booking_hold_hours()
returns int language sql immutable as $$ select 3 $$;

-- Release expired pending bookings (call on read paths + cron)
create or replace function public.release_expired_bookings()
returns int
language plpgsql
security definer
as $$
declare
  r record;
  n int := 0;
begin
  for r in
    select id, trip_id, passenger_count
    from public.bookings
    where status = 'pending'
      and payment_status = 'pending'
      and expires_at is not null
      and expires_at < now()
    for update skip locked
  loop
    update public.bookings
    set status = 'expired', updated_at = now()
    where id = r.id;

    if r.trip_id is not null then
      update public.trips
      set
        booked_seats = greatest(0, booked_seats - r.passenger_count),
        status = case when status = 'full' then 'scheduled'::trip_status else status end
      where id = r.trip_id;
    end if;
    n := n + 1;
  end loop;
  return n;
end;
$$;

-- Secure lookup: reference + last 4 digits of phone
create or replace function public.lookup_booking_secure(
  p_reference text,
  p_phone_last4 text
)
returns jsonb
language plpgsql
security definer
as $$
declare
  b public.bookings;
  result jsonb;
  digits text;
begin
  perform public.release_expired_bookings();

  if p_reference is null or length(trim(p_reference)) < 5 then
    raise exception 'Invalid reference';
  end if;
  digits := regexp_replace(coalesce(p_phone_last4, ''), '\D', '', 'g');
  if length(digits) < 4 then
    raise exception 'Enter the last 4 digits of the booking phone number';
  end if;
  digits := right(digits, 4);

  select * into b
  from public.bookings
  where upper(booking_reference) = upper(trim(p_reference))
  limit 1;

  if not found then
    return null;
  end if;

  if right(regexp_replace(b.customer_phone, '\D', '', 'g'), 4) <> digits then
    raise exception 'Phone digits do not match this booking';
  end if;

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
    'expires_at', b.expires_at,
    'pop_note', b.pop_note,
    'pop_url', b.pop_url,
    'linked_booking_id', b.linked_booking_id,
    'cancel_requested', b.cancel_requested,
    'change_request', b.change_request,
    'payment_method', b.payment_method,
    'created_at', b.created_at,
    'updated_at', b.updated_at,
    'passengers', coalesce((
      select jsonb_agg(to_jsonb(p2) order by p2.seat_number)
      from public.passengers p2 where p2.booking_id = b.id
    ), '[]'::jsonb)
  ) into result;

  return result;
end;
$$;

-- Mark paid / confirm with optional POP fields
create or replace function public.mark_booking_paid(
  p_booking_id uuid,
  p_pop_note text default null,
  p_pop_url text default null
)
returns void
language plpgsql
security definer
as $$
begin
  if not exists (
    select 1 from public.profiles where id = auth.uid() and is_admin = true
  ) then
    raise exception 'Admin only';
  end if;

  update public.bookings
  set
    status = 'confirmed',
    payment_status = 'paid',
    pop_note = coalesce(p_pop_note, pop_note),
    pop_url = coalesce(p_pop_url, pop_url),
    expires_at = null,
    updated_at = now()
  where id = p_booking_id;
end;
$$;

-- Customer cancel / change request (cut-off Wed 18:00 SAST ≈ UTC+2 → Wed 16:00 UTC simple check done in app; DB stores request)
create or replace function public.request_booking_change(
  p_reference text,
  p_phone_last4 text,
  p_cancel boolean,
  p_change_request text default null
)
returns jsonb
language plpgsql
security definer
as $$
declare
  b jsonb;
  bid uuid;
begin
  b := public.lookup_booking_secure(p_reference, p_phone_last4);
  if b is null then
    raise exception 'Booking not found';
  end if;
  bid := (b->>'id')::uuid;

  if (b->>'status') not in ('pending', 'confirmed') then
    raise exception 'This booking can no longer be changed';
  end if;

  update public.bookings
  set
    cancel_requested = case when p_cancel then true else cancel_requested end,
    change_request = case
      when p_change_request is not null and length(trim(p_change_request)) > 0
      then trim(p_change_request)
      else change_request
    end,
    updated_at = now()
  where id = bid;

  insert into public.email_queue(template, payload)
  select 'admin_change_request', jsonb_build_object(
    'booking_reference', b->>'booking_reference',
    'cancel', p_cancel,
    'change_request', p_change_request,
    'customer', (b->>'customer_name') || ' ' || (b->>'customer_surname')
  )
  where exists (select 1 from information_schema.tables where table_name = 'email_queue');

  return public.lookup_booking_secure(p_reference, p_phone_last4);
end;
$$;

-- Patch create_booking_secure to set expires_at (redefine body via replace — keep signature)
-- Note: full function lives in schema.sql; this overlay sets expires_at after insert via trigger.

create or replace function public.set_booking_hold()
returns trigger
language plpgsql
as $$
begin
  if new.status = 'pending' and new.payment_status = 'pending' and new.expires_at is null then
    new.expires_at := now() + (public.booking_hold_hours() || ' hours')::interval;
  end if;
  return new;
end;
$$;

drop trigger if exists on_booking_set_hold on public.bookings;
create trigger on_booking_set_hold
  before insert on public.bookings
  for each row execute function public.set_booking_hold();

-- Day-before reminder enqueue helper (invoke via cron daily)
create or replace function public.enqueue_trip_reminders()
returns int
language plpgsql
security definer
as $$
declare
  n int := 0;
  r record;
begin
  if not exists (select 1 from information_schema.tables where table_schema='public' and table_name='email_queue') then
    return 0;
  end if;

  for r in
    select b.*
    from public.bookings b
    where b.status = 'confirmed'
      and b.trip_date = (current_date + 1)
  loop
    insert into public.email_queue(template, payload) values
      ('trip_reminder', jsonb_build_object(
        'booking_reference', r.booking_reference,
        'email', r.customer_email,
        'name', r.customer_name,
        'trip_date', r.trip_date,
        'direction', r.direction,
        'passenger_count', r.passenger_count
      ));
    n := n + 1;
  end loop;
  return n;
end;
$$;

grant execute on function public.release_expired_bookings() to anon, authenticated;
grant execute on function public.lookup_booking_secure(text, text) to anon, authenticated;
grant execute on function public.request_booking_change(text, text, boolean, text) to anon, authenticated;
grant execute on function public.mark_booking_paid(uuid, text, text) to authenticated;
grant execute on function public.enqueue_trip_reminders() to authenticated;
