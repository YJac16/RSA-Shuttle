-- Optional: email notifications via Supabase Edge Function + Resend/SendGrid
-- Deploy as supabase/functions/send-booking-email

/*
Example invoke after booking (from a database webhook or Edge Function):

1. Booking confirmation → customer email
2. Admin notification → CONTACT.email
3. Status change emails (confirmed / cancelled)

Configure secrets:
  RESEND_API_KEY
  ADMIN_EMAIL
  FROM_EMAIL=bookings@rsashuttle.co.za
*/

-- Placeholder trigger table for email queue (optional)
create table if not exists public.email_queue (
  id uuid primary key default gen_random_uuid(),
  template text not null,
  payload jsonb not null,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  sent_at timestamptz
);

alter table public.email_queue enable row level security;

create policy "Admins read email queue"
  on public.email_queue for select
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin));

create or replace function public.enqueue_booking_emails()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.email_queue(template, payload) values
    ('booking_confirmation', jsonb_build_object(
      'booking_reference', new.booking_reference,
      'email', new.customer_email,
      'name', new.customer_name,
      'trip_date', new.trip_date,
      'direction', new.direction,
      'total_price', new.total_price,
      'passenger_count', new.passenger_count
    )),
    ('admin_notification', jsonb_build_object(
      'booking_reference', new.booking_reference,
      'customer', new.customer_name || ' ' || new.customer_surname,
      'trip_date', new.trip_date,
      'direction', new.direction,
      'total_price', new.total_price
    ));
  return new;
end;
$$;

drop trigger if exists on_booking_created_email on public.bookings;
create trigger on_booking_created_email
  after insert on public.bookings
  for each row execute function public.enqueue_booking_emails();

create or replace function public.enqueue_status_emails()
returns trigger
language plpgsql
security definer
as $$
begin
  if old.status is distinct from new.status then
    if new.status = 'confirmed' then
      insert into public.email_queue(template, payload) values
        ('booking_confirmed', jsonb_build_object(
          'booking_reference', new.booking_reference,
          'email', new.customer_email,
          'name', new.customer_name
        ));
    elsif new.status = 'cancelled' then
      insert into public.email_queue(template, payload) values
        ('booking_cancelled', jsonb_build_object(
          'booking_reference', new.booking_reference,
          'email', new.customer_email,
          'name', new.customer_name
        ));
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists on_booking_status_email on public.bookings;
create trigger on_booking_status_email
  after update of status on public.bookings
  for each row execute function public.enqueue_status_emails();
