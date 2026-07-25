# RSA Shuttle

Premium booking platform for a single **Toyota Coaster (22-seater)** shuttle between **Cape Town** and the **Eastern Cape**, with corridor pickups and near-home drop-offs.

**Stack:** React · Vite · TypeScript · Tailwind CSS · Supabase · Vercel

See **[ROADMAP.md](ROADMAP.md)** for the phased path to fully live customers.

## Features (Phase 1)

- Mobile-first public site (hero, schedule, pricing R1000/person, FAQ)
- English / isiXhosa / Afrikaans language switcher
- 6-step booking flow with **progress saved on refresh**
- Corridor towns + **near-home address** fields both directions
- Friday CT→EC / Sunday EC→CT; capacity lock at 22 seats
- Booking references: `RSA-YYYYMMDD-001`
- EFT + WhatsApp proof-of-payment flow (Yoco reserved for later)
- Find booking by reference · Terms page
- Admin dashboard: stats, bookings, trips, manifests, CSV, print
- Demo mode works without Supabase (persisted locally)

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

## Fill in before go-live

Edit [`src/lib/constants.ts`](src/lib/constants.ts):

- Business name, logo (`LOGO_URL`), phone, WhatsApp, email
- Bank details for EFT

Environment (`.env` and Vercel):

```env
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

## Supabase setup

1. Create a project at [supabase.com](https://supabase.com)
2. Run `supabase/schema.sql` in the SQL Editor
3. Optionally run `supabase/emails.sql` for the email queue
4. Create an Auth user, then promote to admin:

```sql
update public.profiles set is_admin = true where email = 'you@example.com';
```

5. (Optional) Deploy the edge function:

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
| `/confirmation/:reference` | Confirmation + EFT instructions |
| `/lookup` | Find booking by reference |
| `/terms` | Booking terms |
| `/admin` | Dashboard (auth) |
| `/admin/bookings` | Manage bookings |
| `/admin/trips` | Trip management |
| `/admin/trips/:id` | Passenger manifest |

## Payment

**Now:** EFT with booking reference + WhatsApp proof. Bookings stay `pending` until admin confirms.

**Later (Phase 3):** Yoco card checkout.
