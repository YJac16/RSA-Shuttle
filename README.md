# RSA Shuttle

Premium booking platform for a single **Toyota Coaster (22-seater)** shuttle between **Cape Town** and the **Eastern Cape**.

**Stack:** React · Vite · TypeScript · Tailwind CSS · Shadcn-style UI · Supabase · Vercel

## Features

- Mobile-first public site with hero, schedule, pricing (R1000/person), FAQ
- 6-step booking flow (direction → date → passengers → details → summary → checkout)
- Friday CT→EC / Sunday EC→CT only; capacity lock at 22 seats
- Booking references: `RSA-YYYYMMDD-001`
- Admin dashboard: stats, bookings, trips, passenger manifests, CSV export, print
- Demo mode works without Supabase (in-memory store)
- Production mode with Supabase Auth, RLS, and secure RPCs against overbooking

## Quick start

```bash
npm install
npm run dev
```

Open http://localhost:5173

### Demo admin (no Supabase)

- URL: `/admin/login`
- Email: `admin@rsashuttle.co.za`
- Password: `admin123`

## Supabase setup

1. Create a project at [supabase.com](https://supabase.com)
2. Run `supabase/schema.sql` in the SQL Editor
3. Optionally run `supabase/emails.sql` for the email queue
4. Copy `.env.example` → `.env` and fill:

```env
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

5. Create an Auth user, then promote to admin:

```sql
update public.profiles set is_admin = true where email = 'you@example.com';
```

6. (Optional) Deploy the edge function:

```bash
supabase functions deploy send-booking-email
supabase secrets set RESEND_API_KEY=... FROM_EMAIL=... ADMIN_EMAIL=...
```

## Deploy on Vercel

1. Push to GitHub
2. Import the repo in Vercel
3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
4. Deploy — `vercel.json` handles SPA rewrites

## Routes

| Path | Description |
|------|-------------|
| `/` | Homepage |
| `/book` | Booking wizard |
| `/confirmation/:reference` | Confirmation |
| `/admin` | Dashboard (auth) |
| `/admin/bookings` | Manage bookings |
| `/admin/trips` | Trip management |
| `/admin/trips/:id` | Passenger manifest |

## Payment

Checkout includes a **payment placeholder** for future PayFast, Yoco, or Ozow integration. Bookings are created as `pending` until payment is confirmed.

## Brand

Warm earth tones with green, gold, black & white accents — South African premium travel feel.
